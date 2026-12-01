"""Explicit opt-in to members and sources."""
import voluptuous as vol
from homeassistant import config_entries
from homeassistant.helpers import selector
from .const import DOMAIN

def schema(hass, current=None):
    current = current or {}
    sources = sorted({str(s.attributes['source']) for s in hass.states.async_all('geo_location') if s.attributes.get('source')} | set(current.get('sources', [])))
    services = sorted('notify.'+s for s in hass.services.async_services().get('notify', {}) if s.startswith('mobile_app_'))
    fields = {
        vol.Required('people', default=current.get('people', [])): selector.EntitySelector(selector.EntitySelectorConfig(domain='person', multiple=True)),
        vol.Required('consent', default=False): bool,
        vol.Required('usgs', default=current.get('usgs', True)): bool,
        vol.Required('gdacs', default=current.get('gdacs', True)): bool,
        vol.Required('ndw', default=current.get('ndw', False)): bool,
        vol.Required('knmi', default=current.get('knmi', False)): bool,
        vol.Optional('knmi_api_key', default=current.get('knmi_api_key','')): selector.TextSelector(selector.TextSelectorConfig(type=selector.TextSelectorType.PASSWORD)),
        vol.Required('disaster_radius_km', default=current.get('disaster_radius_km',100)): vol.All(vol.Coerce(float),vol.Range(min=1,max=500)),
        vol.Optional('sources', default=current.get('sources', [])): selector.SelectSelector(selector.SelectSelectorConfig(options=sources, multiple=True, custom_value=True)),
        vol.Required('display_radius_km', default=current.get('display_radius_km',50)): vol.All(vol.Coerce(float),vol.Range(min=1,max=100)),
        vol.Required('radius_km', default=current.get('radius_km', 5)): vol.All(vol.Coerce(float), vol.Range(min=0.1,max=100)),
        vol.Required('quake_radius_km', default=current.get('quake_radius_km',100)): vol.All(vol.Coerce(float),vol.Range(min=1,max=500)),
        vol.Required('stale_minutes', default=current.get('stale_minutes',30)): vol.All(vol.Coerce(int),vol.Range(min=5,max=1440)),
        vol.Optional('notify_service', default=current.get('notify_service','')): selector.SelectSelector(selector.SelectSelectorConfig(options=[{'label':'Disabled','value':''}]+[{'label':s,'value':s} for s in services])),
    }
    return vol.Schema(fields)

class FamilyMapConfigFlow(config_entries.ConfigFlow, domain=DOMAIN):
    VERSION = 1
    async def async_step_user(self, user_input=None):
        await self.async_set_unique_id(DOMAIN)
        self._abort_if_unique_id_configured()
        errors = {}
        if user_input is not None:
            if not user_input['consent']: errors['consent']='consent_required'
            if not user_input['people']: errors['people']='people_required'
            if not errors:
                return self.async_create_entry(title='Family Map Pro', data=user_input)
        return self.async_show_form(step_id='user', data_schema=schema(self.hass,user_input), errors=errors)
    @staticmethod
    def async_get_options_flow(config_entry):
        return FamilyOptions()

class FamilyOptions(config_entries.OptionsFlow):
    async def async_step_init(self,user_input=None):
        errors={}
        if user_input is not None:
            if not user_input['consent']: errors['consent']='consent_required'
            if not user_input['people']: errors['people']='people_required'
            if not errors: return self.async_create_entry(title='',data=user_input)
        return self.async_show_form(step_id='init',data_schema=schema(self.hass,{**self.config_entry.data,**self.config_entry.options,**(user_input or {})}),errors=errors)
