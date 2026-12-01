"""Family Map Pro integration and bundled dashboard card."""
import logging
from pathlib import Path
from homeassistant.components.http import StaticPathConfig
from homeassistant.components.lovelace import LOVELACE_DATA
from homeassistant.const import Platform
from .const import DOMAIN, VERSION
from .coordinator import FamilyCoordinator

_LOGGER = logging.getLogger(__name__)
CARD_PATH = "/family_map_pro/static/family-map-pro.js"
CARD_URL = f"{CARD_PATH}?v={VERSION}"

async def async_register_card(hass):
    """Serve the bundled script and register it as a dashboard module."""
    if not hass.data.get(DOMAIN + "_static"):
        await hass.http.async_register_static_paths([
            StaticPathConfig("/family_map_pro/static", str(Path(__file__).parent / "frontend"), False)
        ])
        hass.data[DOMAIN + "_static"] = True
    lovelace = hass.data.get(LOVELACE_DATA)
    if lovelace is None:
        _LOGGER.warning("Dashboard subsystem not available; cannot register %s", CARD_URL)
        return
    resources = getattr(lovelace, "resources", None)
    if resources is None and isinstance(lovelace, dict):
        resources = lovelace.get("resources")
    if resources is None:
        _LOGGER.warning("Dashboard resources unavailable; add %s as a JavaScript module", CARD_URL)
        return
    if not hasattr(resources, "async_create_item"):
        if not any(item.get("url", "").split("?")[0] == CARD_PATH for item in resources.async_items()):
            _LOGGER.warning("YAML-managed dashboard resources are read-only; add %s as a module", CARD_URL)
        return
    try:
        # ResourceStorageCollection is lazy-loaded; its info method ensures
        # storage is loaded before checking for an existing resource.
        await resources.async_get_info()
        matches = [item for item in resources.async_items()
                   if item.get("url", "").split("?")[0] == CARD_PATH]
        if matches:
            item = matches[0]
            if item.get("url") != CARD_URL or item.get("type") != "module":
                await resources.async_update_item(item["id"], {"url": CARD_URL, "res_type": "module"})
            for duplicate in matches[1:]:
                await resources.async_delete_item(duplicate["id"])
        else:
            await resources.async_create_item({"url": CARD_URL, "res_type": "module"})
        _LOGGER.info("Family Map Pro dashboard resource registered: %s", CARD_URL)
    except Exception:
        _LOGGER.exception("Automatic dashboard resource registration failed; add %s as a JavaScript module", CARD_URL)

async def async_setup(hass, config):
    await async_register_card(hass)
    return True

async def async_setup_entry(hass, entry):
    await async_register_card(hass)
    coordinator = FamilyCoordinator(hass, entry)
    entry.runtime_data = coordinator
    await coordinator.async_refresh()
    await hass.config_entries.async_forward_entry_setups(entry, [Platform.SENSOR])
    coordinator.start()
    entry.async_on_unload(entry.add_update_listener(_reload))
    entry.async_on_unload(coordinator.stop)
    return True

async def _reload(hass, entry):
    await hass.config_entries.async_reload(entry.entry_id)

async def async_unload_entry(hass, entry):
    return await hass.config_entries.async_unload_platforms(entry, [Platform.SENSOR])

async def async_remove_entry(hass, entry):
    """Remove only this integration's dashboard resource."""
    lovelace = hass.data.get(LOVELACE_DATA)
    resources = getattr(lovelace, "resources", None)
    if resources is None and isinstance(lovelace, dict):
        resources = lovelace.get("resources")
    if resources is None or not hasattr(resources, "async_delete_item"):
        return
    try:
        await resources.async_get_info()
        for item in list(resources.async_items()):
            if item.get("url", "").split("?")[0] == CARD_PATH:
                await resources.async_delete_item(item["id"])
    except Exception:
        _LOGGER.exception("Could not remove Family Map Pro dashboard resource")
