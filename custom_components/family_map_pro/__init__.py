"""Family Map Pro integration and bundled dashboard card."""
from pathlib import Path
from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.const import Platform
from .const import DOMAIN, VERSION
from .coordinator import FamilyCoordinator

async def async_setup(hass, config):
    return True

async def async_setup_entry(hass, entry):
    if not hass.data.get(DOMAIN+'_frontend'):
        await hass.http.async_register_static_paths([StaticPathConfig('/family_map_pro/static',str(Path(__file__).parent/'frontend'),False)])
        add_extra_js_url(hass, '/family_map_pro/static/family-map-pro.js?v='+VERSION)
        hass.data[DOMAIN+'_frontend']=True
    coordinator=FamilyCoordinator(hass,entry)
    entry.runtime_data=coordinator
    # An unreachable public feed must not prevent use of the map.
    await coordinator.async_refresh()
    await hass.config_entries.async_forward_entry_setups(entry,[Platform.SENSOR])
    coordinator.start()
    entry.async_on_unload(entry.add_update_listener(_reload))
    entry.async_on_unload(coordinator.stop)
    return True

async def _reload(hass,entry):
    await hass.config_entries.async_reload(entry.entry_id)

async def async_unload_entry(hass,entry):
    return await hass.config_entries.async_unload_platforms(entry,[Platform.SENSOR])
