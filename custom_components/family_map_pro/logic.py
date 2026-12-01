"""Pure geographic calculations. Proximity is not a hazard assessment."""
import math

def coordinates(lat, lon):
    try:
        if isinstance(lat, bool) or isinstance(lon, bool):
            return None
        lat, lon = float(lat), float(lon)
        if math.isfinite(lat) and math.isfinite(lon) and -90 <= lat <= 90 and -180 <= lon <= 180:
            return lat, lon
    except (TypeError, ValueError):
        pass
    return None

def distance_km(a, b):
    x, y = map(math.radians, a)
    u, v = map(math.radians, b)
    h = math.sin((u-x)/2)**2 + math.cos(x)*math.cos(u)*math.sin((v-y)/2)**2
    return 6371.0088 * 2 * math.asin(math.sqrt(min(1, max(0, h))))

def parse_usgs(payload):
    if not isinstance(payload, dict) or not isinstance(payload.get('features'), list):
        raise ValueError('Invalid USGS feed')
    result = []
    for feature in payload['features']:
        if not isinstance(feature, dict):
            continue
        p = feature.get('properties') or {}
        g = feature.get('geometry') or {}
        if not isinstance(p, dict) or not isinstance(g, dict):
            continue
        c = g.get('coordinates')
        if g.get('type') != 'Point' or not isinstance(c, list) or len(c) < 2 or not feature.get('id'):
            continue
        point = coordinates(c[1], c[0])
        if point is None or p.get('type') != 'earthquake':
            continue
        result.append({'id': 'usgs:'+str(feature['id']), 'title': str(p.get('title') or 'Earthquake'), 'source':'USGS', 'category':'earthquake', 'latitude':point[0], 'longitude':point[1], 'magnitude':p.get('mag'), 'reported_at':p.get('time'), 'url': 'https://earthquake.usgs.gov/earthquakes/eventpage/'+str(feature['id'])})
    return result

def nearby(point, incidents, radius, quake_radius, disaster_radius=100, now=None):
    result = []
    now = now or datetime.now(timezone.utc)
    for item in incidents:
        end = timestamp(item.get('expires'))
        if end and end <= now: continue
        if item.get('source') == 'KNMI':
            if in_warning(point,item['geometry']):
                onset=timestamp(item.get('onset'))
                result.append({**item,'distance_km':0,'upcoming':bool(onset and onset>now),'inside_area':True})
            continue
        pos = coordinates(item.get('latitude'), item.get('longitude'))
        if not pos: continue
        d = distance_km(point, pos)
        if d <= (quake_radius if item.get('category') == 'earthquake' else disaster_radius if item.get('source') == 'GDACS' else radius):
            result.append({**item, 'distance_km':round(d, 2)})
    return sorted(result, key=lambda a:a['distance_km'])

def parse_gdacs(payload):
    """Recent public disaster report points, not affected-area polygons."""
    if not isinstance(payload, dict) or not isinstance(payload.get('features'), list):
        raise ValueError('Invalid GDACS feed')
    result = []
    kinds = {'TC': 'weather', 'FL': 'flood', 'VO': 'volcano', 'WF': 'fire'}
    seen = set()
    for feature in payload['features']:
        if not isinstance(feature, dict):
            continue
        p, g = feature.get('properties') or {}, feature.get('geometry') or {}
        if not isinstance(p, dict) or not isinstance(g, dict):
            continue
        kind = str(p.get('eventtype', '')).upper()
        level = str(p.get('alertlevel', '')).lower()
        eid = str(p.get('eventid') or '')
        coords = g.get('coordinates')
        if kind not in kinds or level not in ('orange', 'red') or not eid.isdigit():
            continue
        if str(p.get('iscurrent', 'true')).lower() == 'false' or g.get('type') != 'Point' or not isinstance(coords, list) or len(coords) < 2:
            continue
        pos = coordinates(coords[1], coords[0])
        key = 'gdacs:' + kind + ':' + eid
        if pos is None or key in seen:
            continue
        seen.add(key)
        result.append({'id': key, 'title': str(p.get('name') or p.get('eventname') or p.get('description') or kinds[kind])[:300], 'source': 'GDACS', 'category': kinds[kind], 'latitude': pos[0], 'longitude': pos[1], 'severity': level, 'reported_at': p.get('datemodified') or p.get('todate'), 'url': 'https://www.gdacs.org/report.aspx?eventtype=' + kind + '&eventid=' + eid})
    return result

# Dutch official public feeds, decoded without Home Assistant dependencies.
from datetime import datetime, timezone
from xml.etree import ElementTree as ET
import gzip
import io

def timestamp(value):
    try:
        dt = datetime.fromisoformat(str(value).replace('Z', '+00:00'))
        return dt if dt.tzinfo is not None else None
    except (ValueError, TypeError):
        return None

def _tag(node):
    return node.tag.rsplit('}', 1)[-1]

def _text(node, name):
    return next((e.text.strip() for e in node.iter() if _tag(e) == name and e.text and e.text.strip()), '')

def parse_ndw(raw, now):
    """DATEX II v3 current traffic records with an explicit WGS84 point."""
    if raw[:2] == b'\x1f\x8b':
        with gzip.GzipFile(fileobj=io.BytesIO(raw)) as stream:
            raw = stream.read(24 * 1024 * 1024 + 1)
    if len(raw) > 24 * 1024 * 1024 or b'<!DOCTYPE' in raw.upper():
        raise ValueError('NDW payload too large or invalid')
    root = ET.fromstring(raw)
    if not any(_tag(e) in ('payload', 'payloadPublication', 'situationPublication') for e in root.iter()):
        raise ValueError('Not a DATEX publication')
    kinds = {'Accident':'Traffic accident', 'VehicleObstruction':'Vehicle obstruction',
             'GeneralObstruction':'Road obstruction', 'AnimalPresenceObstruction':'Animals on road',
             'EnvironmentalObstruction':'Environmental road hazard', 'AbnormalTraffic':'Abnormal traffic',
             'RoadOrCarriagewayOrLaneManagement':'Road or lane restriction'}
    result = {}
    for record in root.iter():
        if _tag(record) != 'situationRecord':
            continue
        kind = record.attrib.get('{http://www.w3.org/2001/XMLSchema-instance}type', '').split(':')[-1]
        rid = record.attrib.get('id')
        validity = _text(record, 'validityStatus')
        start = timestamp(_text(record, 'overallStartTime'))
        end = timestamp(_text(record, 'overallEndTime'))
        # Time-defined schedules may contain gaps. Do not mark an unverified period active.
        if not rid or kind not in kinds or validity != 'active' or (start and start > now) or (end and end <= now):
            continue
        pos = None
        for tag in ('coordinatesForDisplay', 'locationForDisplay', 'pointCoordinates'):
            for elem in record.iter():
                if _tag(elem) == tag:
                    pos = coordinates(_text(elem, 'latitude'), _text(elem, 'longitude'))
                    if pos is not None: break
            if pos is not None: break
        if pos is None: continue
        road = _text(record, 'roadNumber')
        detail = _text(record, 'accidentType') or _text(record, 'vehicleObstructionType') or _text(record, 'roadOrCarriagewayOrLaneManagementType')
        title = kinds[kind] + (' · '+road if road else '') + (' · '+detail if detail else '')
        result[rid] = {'id':'ndw:'+rid, 'title':title[:250], 'source':'NDW', 'category':'traffic',
                       'latitude':pos[0], 'longitude':pos[1], 'reported_at':_text(record,'situationRecordVersionTime') or None,
                       'expires':end.isoformat() if end else None, 'url':'https://www.ndw.nu/'}
    return list(result.values())

def valid_geometry(area):
    if not isinstance(area, dict): return None
    kind, raw = area.get('type'), area.get('coordinates')
    if kind not in ('Polygon','MultiPolygon') or not isinstance(raw,list): return None
    polys = [raw] if kind == 'Polygon' else raw
    clean = []
    size = 0
    for polygon in polys:
        if not isinstance(polygon,list) or not polygon: return None
        rings = []
        for ring in polygon:
            if not isinstance(ring,list) or len(ring)<4: return None
            size += len(ring)
            if size > 20000: return None
            r = []
            for p in ring:
                if not isinstance(p,list) or len(p)!=2: return None
                pos = coordinates(p[1],p[0])
                if pos is None: return None
                r.append([pos[1],pos[0]])
            if r[0]!=r[-1]: return None
            rings.append(r)
        clean.append(rings)
    if not clean: return None
    return {'type':kind,'coordinates':clean[0] if kind=='Polygon' else clean}

def _inside_ring(point, ring):
    y,x = point
    inside = False
    for a,b in zip(ring,ring[1:]):
        ax,ay = a; bx,by = b
        cross = (x-ax)*(by-ay)-(y-ay)*(bx-ax)
        if abs(cross)<1e-10 and min(ax,bx)<=x<=max(ax,bx) and min(ay,by)<=y<=max(ay,by):
            return True
        if (ay>y)!=(by>y) and x < (bx-ax)*(y-ay)/(by-ay)+ax: inside=not inside
    return inside

def in_warning(point, geometry):
    polys = [geometry['coordinates']] if geometry['type']=='Polygon' else geometry['coordinates']
    return any(_inside_ring(point,p[0]) and not any(_inside_ring(point,h) for h in p[1:]) for p in polys)

def parse_knmi(payload, now):
    """Complete operational snapshot. Ignore test, cancelled and expired parts."""
    if not isinstance(payload,dict) or not isinstance(payload.get('warnings'),list):
        raise ValueError('Invalid KNMI snapshot')
    meta=payload.get('metadata') or {}
    generated=timestamp(meta.get('generated_at'))
    if meta.get('publication_type') not in ('manual','heartbeat') or not generated or (now-generated).total_seconds()>108000 or (generated-now).total_seconds()>300:
        raise ValueError('Non-operational or stale KNMI snapshot')
    warnings=payload['warnings']
    if payload.get('num_warning_sets')!=len(warnings) or payload.get('num_warnings')!=sum(len(w.get('parts',[])) for w in warnings):
        raise ValueError('Incomplete KNMI snapshot')
    result=[]
    for w in warnings:
        if str(w.get('operational_status')).lower()!='actual' or w.get('warning_type')!='warning' or str(w.get('status')).lower()!='active': continue
        for p in w.get('parts',[]):
            if str(p.get('status')).lower()!='active' or p.get('color') not in ('yellow','orange','red'): continue
            start,end=timestamp(p.get('onset')),timestamp(p.get('expires'))
            geometry=valid_geometry(p.get('area'))
            if not start or not end or end<=now or start>=end or not geometry or not p.get('part_uuid'): continue
            desc=p.get('area description') or {}
            desc=desc.get('en') or desc.get('nl') or '' if isinstance(desc,dict) else str(desc)
            result.append({'id':'knmi:'+str(p['part_uuid']), 'title':'KNMI '+p['color']+' · '+str(w.get('phenomenon') or 'Weather warning')+(' · '+desc if desc else ''),
                           'source':'KNMI','category':'weather','severity':p['color'],'geometry':geometry,'onset':start.isoformat(),
                           'expires':end.isoformat(),'reported_at':p.get('version_dt'),'url':'https://www.knmi.nl/nederland-nu/weer/waarschuwingen'})
    return result

def normalize_geo_report(entity_id, state, attrs):
    """Use report coordinates, not upstream distance from the HA home zone."""
    source=attrs.get('source')
    if not isinstance(source,str) or not source or state=='unavailable':
        return None
    if state=='unknown' and source.lower()!='112hier':
        return None
    pos=coordinates(attrs.get('latitude'),attrs.get('longitude'))
    if pos is None:
        return None
    kind=str(attrs.get('dienst') or attrs.get('discipline') or attrs.get('service') or '').lower()
    category={'brandweer':'fire','fire':'fire','ambulance':'ambulance','politie':'police','police':'police','knrm':'rescue','traffic':'traffic','verkeer':'traffic'}.get(kind,'incident')
    report_id=attrs.get('id')
    rid='112hier:'+str(report_id) if source.lower()=='112hier' and report_id is not None else entity_id
    return {'id':rid,'entity_id':entity_id,'source':source,'category':category,
            'title':str(attrs.get('friendly_name') or attrs.get('bericht') or entity_id)[:250],
            'latitude':pos[0],'longitude':pos[1],'reported_at':attrs.get('ontvangen'),
            'urgency':attrs.get('urgentie'),'precision':attrs.get('nauwkeurigheid'),
            'url':attrs.get('url')}
