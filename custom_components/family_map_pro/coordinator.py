from datetime import timedelta
import asyncio
import logging
from urllib.parse import quote, urlsplit
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator
from homeassistant.helpers.event import async_track_state_change_event, async_track_time_interval
from homeassistant.util import dt as dt_util
from .const import DOMAIN, USGS
from .logic import coordinates, parse_usgs, parse_gdacs, nearby, parse_ndw, parse_knmi, normalize_geo_report

_LOGGER=logging.getLogger(__name__)

def _provider_error(stage, err):
    """Expose safe diagnostics only: never URLs, response bodies or credentials."""
    status=getattr(err,'status',None)
    if isinstance(status,int) and 100<=status<=599:
        return f'{stage}: HTTP {status}'
    return f'{stage}: {type(err).__name__}'


class FamilyCoordinator(DataUpdateCoordinator):
    def __init__(self,hass,entry):
        super().__init__(hass,_LOGGER,name=DOMAIN,config_entry=entry)
        self.settings={**entry.data,**entry.options}
        self.people=tuple(self.settings['people'])
        self.feed=[]; self.feed_ok=None; self.feed_at=None; self.feed_error=False
        self.gdacs_feed=[]; self.gdacs_ok=None; self.gdacs_at=None; self.gdacs_error=None
        self.ndw_feed=[]; self.ndw_at=None; self.ndw_ok=False
        self.knmi_feed=[]; self.knmi_at=None; self.knmi_attempt=None; self.knmi_error=None; self.knmi_ok=False; self.knmi_file=''; self.knmi_payload=None
        self._unsubs=[]; self._seen={}; self._initialized=set(); self._queue=None
    async def _fetch_usgs(self):
        try:
            async with asyncio.timeout(12):
                async with async_get_clientsession(self.hass).get(USGS) as response:
                    response.raise_for_status()
                    self.feed=parse_usgs(await response.json(content_type=None))
            self.feed_ok=True; self.feed_at=dt_util.utcnow()
        except Exception as err:
            self.feed_ok=False
            _LOGGER.debug('USGS feed unavailable: %s',type(err).__name__)
    async def _fetch_gdacs(self):
        now=dt_util.utcnow()
        params={'eventlist':'TC,FL,VO,WF','alertlevel':'Orange;Red','fromDate':(now-timedelta(days=4)).date().isoformat(),'toDate':(now+timedelta(days=1)).date().isoformat()}
        session=async_get_clientsession(self.hass)
        base='https://www.gdacs.org/gdacsapi/api/events/geteventlist/'
        errors=[]
        # The recent-events endpoint provides a bounded fallback when SEARCH fails.
        for endpoint,query in [('SEARCH',params),('EVENTS4APP',{})]:
            stage='GDACS '+endpoint
            try:
                async with asyncio.timeout(12):
                    async with session.get(base+endpoint,params=query) as response:
                        response.raise_for_status()
                        stage+=' JSON'
                        payload=await response.json(content_type=None)
                stage+=' validation'
                feed=await self.hass.async_add_executor_job(parse_gdacs,payload)
                self.gdacs_feed=feed; self.gdacs_ok=True; self.gdacs_at=dt_util.utcnow(); self.gdacs_error=None
                return
            except Exception as err:
                errors.append(_provider_error(stage,err))
        self.gdacs_ok=False; self.gdacs_error=' / '.join(errors)
        _LOGGER.warning('GDACS unavailable: %s',self.gdacs_error)
    async def _fetch_ndw(self):
        try:
            async with asyncio.timeout(15):
                async with async_get_clientsession(self.hass).get('https://opendata.ndw.nu/actueel_beeld.xml.gz') as response:
                    response.raise_for_status()
                    raw=await response.content.read(24*1024*1024+1)
                    # Stream to completion rather than treating a short read as EOF.
                    while not response.content.at_eof() and len(raw)<=24*1024*1024:
                        raw+=await response.content.read(65536)
            self.ndw_feed=await self.hass.async_add_executor_job(parse_ndw,raw,dt_util.utcnow())
            self.ndw_at=dt_util.utcnow(); self.ndw_ok=True
        except Exception as err:
            self.ndw_ok=False
            _LOGGER.debug('NDW feed unavailable: %s',type(err).__name__)

    async def _fetch_knmi(self):
        key=str(self.settings.get('knmi_api_key') or '').strip()
        if not key:
            self.knmi_ok=False; self.knmi_error='API key required'
            return
        now=dt_util.utcnow()
        # Throttle attempts separately from the last successful retrieval.
        if self.knmi_attempt and (now-self.knmi_attempt).total_seconds()<900: return
        self.knmi_attempt=now
        stage='KNMI catalogue'
        try:
            url='https://api.dataplatform.knmi.nl/open-data/v1/datasets/KNMI-public-weather-warnings/versions/1.0/files'
            session=async_get_clientsession(self.hass); headers={'Authorization':key}
            async with asyncio.timeout(30):
                # On initial load, get the newest files, not a cursor at the start of the dataset.
                async with session.get(url,headers=headers,params={'sorting':'desc','orderBy':'filename','maxKeys':50}) as r:
                    r.raise_for_status(); listing=await r.json()
                stage='KNMI snapshot selection'
                names=sorted({f['filename'] for f in listing.get('files',[]) if isinstance(f,dict) and isinstance(f.get('filename'),str) and f['filename'].startswith('public_warnings_') and f['filename'].endswith('.json')},reverse=True)
                if not names:
                    self.knmi_ok=False; self.knmi_error='KNMI: no JSON snapshots in catalogue'
                    _LOGGER.warning('%s',self.knmi_error)
                    return
                for name in names[:4]:
                    if name==self.knmi_file and self.knmi_payload is not None:
                        data=self.knmi_payload
                    else:
                        stage='KNMI file URL'
                        async with session.get(url+'/'+quote(name,safe='')+'/url',headers=headers) as r:
                            r.raise_for_status(); link=(await r.json())['temporaryDownloadUrl']
                        if not isinstance(link,str) or urlsplit(link).scheme!='https': raise ValueError('Invalid download URL')
                        stage='KNMI download'
                        # Never forward API credentials to the signed download URL.
                        async with session.get(link) as r:
                            r.raise_for_status(); data=await r.json(content_type=None)
                    stage='KNMI snapshot validation'
                    if isinstance(data,dict) and (data.get('metadata') or {}).get('publication_type')=='test': continue
                    feed=await self.hass.async_add_executor_job(parse_knmi,data,now)
                    self.knmi_feed=feed; self.knmi_file=name; self.knmi_payload=data; self.knmi_ok=True
                    self.knmi_at=dt_util.utcnow(); self.knmi_error=None
                    return
                self.knmi_ok=False; self.knmi_error='KNMI: no operational snapshot among newest JSON files'
                _LOGGER.warning('%s',self.knmi_error)
        except Exception as err:
            self.knmi_ok=False; self.knmi_error=_provider_error(stage,err)
            _LOGGER.warning('KNMI unavailable: %s',self.knmi_error)

    async def _async_update_data(self):
        tasks=[]
        if self.settings.get('usgs'): tasks.append(self._fetch_usgs())
        if self.settings.get('gdacs',True): tasks.append(self._fetch_gdacs())
        if self.settings.get('ndw',False): tasks.append(self._fetch_ndw())
        if self.settings.get('knmi',False): tasks.append(self._fetch_knmi())
        if tasks: await asyncio.gather(*tasks)
        return self.snapshot()
    def snapshot(self):
        now=dt_util.utcnow()
        sources=set(self.settings.get('sources',[]))
        usable_feed=self.feed_at is not None and (now-self.feed_at).total_seconds()<900
        usable_gdacs=self.settings.get('gdacs',True) and self.gdacs_at is not None and (now-self.gdacs_at).total_seconds()<900
        incidents=list(self.feed) if usable_feed and self.settings.get('usgs') else []
        if usable_gdacs: incidents.extend(self.gdacs_feed)
        usable_ndw=self.settings.get('ndw',False) and self.ndw_ok and self.ndw_at is not None and (now-self.ndw_at).total_seconds()<900
        usable_knmi=self.settings.get('knmi',False) and self.knmi_ok and self.knmi_at is not None and (now-self.knmi_at).total_seconds()<1800
        if usable_ndw: incidents.extend(self.ndw_feed)
        if usable_knmi: incidents.extend(self.knmi_feed)
        present_sources=set()
        source_counts={name:{'received':0,'located':0} for name in sources}
        seen_reports=set()
        for state in self.hass.states.async_all('geo_location'):
            source=state.attributes.get('source')
            if source not in sources: continue
            source_counts[source]['received']+=1
            report=normalize_geo_report(state.entity_id,state.state,state.attributes)
            if report is None: continue
            present_sources.add(source)
            if report['id'] in seen_reports: continue
            seen_reports.add(report['id'])
            source_counts[source]['located']+=1
            incidents.append(report)
        coverage='partial' if (self.settings.get('ndw',False) and not usable_ndw) or (self.settings.get('knmi',False) and not usable_knmi) or (self.settings.get('usgs') and not self.feed_ok) or (self.settings.get('gdacs',True) and not self.gdacs_ok) else 'limited' if sources or self.settings.get('usgs') or self.settings.get('gdacs',True) or self.settings.get('ndw',False) or self.settings.get('knmi',False) else 'disabled'
        result={}
        for person in self.people:
            state=self.hass.states.get(person)
            attrs=state.attributes if state else {}
            tracker=self.hass.states.get(attrs.get('source','')) if attrs.get('source') else None
            pos=coordinates(attrs.get('latitude'),attrs.get('longitude'))
            updated=(tracker or state).last_updated if state else None
            age=(now-updated).total_seconds()/60 if updated else None
            # State timestamps are not proof of a new GPS fix.
            stale=not state or (tracker is not None and tracker.attributes.get("source_type") not in (None,"gps")) or state.state in ('unknown','unavailable') or pos is None or age is None or age>self.settings['stale_minutes']
            found=nearby(pos,incidents,self.settings['radius_km'],self.settings['quake_radius_km'],self.settings.get('disaster_radius_km',100),now) if pos is not None else []
            display_radius=max(self.settings['radius_km'],self.settings.get('display_radius_km',50))
            map_found=nearby(pos,incidents,display_radius,self.settings['quake_radius_km'],self.settings.get('disaster_radius_km',100),now) if pos is not None else []
            alert_ids={a['id'] for a in found}
            map_reports=[{**a,'within_alert_radius':a['id'] in alert_ids} for a in map_found[:100]]
            status='location_unavailable' if stale else 'coverage_unavailable' if coverage=='disabled' or (not (usable_feed and self.settings.get('usgs')) and not usable_gdacs and not usable_ndw and not usable_knmi and not present_sources) else 'nearby_reports' if found else 'no_reports'
            result[person]={'status':status,'coverage':coverage,'alerts':found[:30],'map_reports':map_reports,'map_report_count':len(map_found),'display_radius_km':display_radius,'source_counts':source_counts,'available_report_count':len(incidents),'count':len(found) if status in ('nearby_reports','no_reports') else None,'location_updated':updated.isoformat() if updated else None,'location_age_minutes':round(age,1) if age is not None else None,'usgs_last_success':self.feed_at.isoformat() if self.feed_at else None,'usgs_status':'disabled' if not self.settings.get('usgs') else 'ok' if self.feed_ok else 'unavailable','gdacs_status':'disabled' if not self.settings.get('gdacs',True) else 'ok' if self.gdacs_ok else 'unavailable','gdacs_last_success':self.gdacs_at.isoformat() if self.gdacs_at else None,'ndw_status':'disabled' if not self.settings.get('ndw',False) else 'ok' if usable_ndw else 'unavailable','knmi_status':'disabled' if not self.settings.get('knmi',False) else 'needs_key' if not self.settings.get('knmi_api_key') else 'ok' if usable_knmi else 'unavailable','provider_errors':{k:v for k,v in {'GDACS':self.gdacs_error,'KNMI':self.knmi_error}.items() if v},'provider_report_counts':{'USGS':len(self.feed) if usable_feed else 0,'GDACS':len(self.gdacs_feed) if usable_gdacs else 0,'NDW':len(self.ndw_feed) if usable_ndw else 0,'KNMI':len(self.knmi_feed) if usable_knmi else 0},'configured_sources':sorted(sources),'sources_with_entities':sorted(present_sources)}
        return result
    def start(self):
        # Listen only to explicitly selected people and configured geolocation sources.
        self._unsubs.append(async_track_state_change_event(self.hass,self.people,self._changed))
        self._unsubs.append(self.hass.bus.async_listen('state_changed',self._geo_changed))
        self._unsubs.append(async_track_time_interval(self.hass,self._tick,timedelta(minutes=1)))
        self._unsubs.append(async_track_time_interval(self.hass,self._poll,timedelta(minutes=5)))
        self._unsubs.append(self.async_add_listener(self._notify))
        self._notify()
    def stop(self):
        for unsub in self._unsubs: unsub()
        self._unsubs.clear()
    async def _changed(self,event):
        self.async_set_updated_data(self.snapshot())
    async def _geo_changed(self,event):
        if not event.data.get('entity_id','').startswith('geo_location.'): return
        source=set(self.settings.get('sources',[]))
        if any(s and s.attributes.get('source') in source for s in (event.data.get('new_state'),event.data.get('old_state'))):
            self.async_set_updated_data(self.snapshot())
    async def _poll(self,now):
        await self.async_refresh()
    async def _tick(self,now):
        self.async_set_updated_data(self.snapshot())
    def _notify(self):
        for person,data in (self.data or {}).items():
            if data['status'] not in ('nearby_reports','no_reports'): continue
            ids={a['id'] for a in data['alerts'] if not a.get('upcoming')}
            if person not in self._initialized:
                self._initialized.add(person); self._seen[person]=ids; continue
            new=ids-self._seen.get(person,set())
            self._seen[person]=self._seen.get(person,set()) | ids
            for alert in data['alerts']:
                if alert['id'] not in new or alert.get('upcoming'): continue
                self.hass.bus.async_fire(DOMAIN+'_nearby_report',{'person':person,'incident':alert})
                service=self.settings.get('notify_service','')
                if service.startswith('notify.mobile_app_') and self.hass.services.has_service('notify',service.split('.',1)[1]):
                    self.hass.async_create_task(self.hass.services.async_call('notify',service.split('.',1)[1],{'title':'Family Map Pro — nearby report','message':f"{person}: {alert['title']} ({alert['distance_km']} km from last reported location). Check official sources."}))
