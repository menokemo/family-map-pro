from homeassistant.components.sensor import SensorEntity
from homeassistant.helpers.update_coordinator import CoordinatorEntity

async def async_setup_entry(hass,entry,async_add_entities):
    async_add_entities([FamilySafetySensor(entry.runtime_data,entry.entry_id,p) for p in entry.runtime_data.people])

class FamilySafetySensor(CoordinatorEntity,SensorEntity):
    _attr_icon='mdi:shield-alert-outline'
    _attr_has_entity_name=False
    def __init__(self,coordinator,entry_id,person):
        super().__init__(coordinator)
        self.person=person
        self._attr_unique_id=f'{entry_id}_{person}_nearby_reports'
        self._attr_name=f'Family Map {person.split(".",1)[1].replace("_"," ")} nearby reports'
    @property
    def native_value(self):
        return (self.coordinator.data or {}).get(self.person,{}).get('count')
    @property
    def extra_state_attributes(self):
        return {'family_map_person':self.person,**(self.coordinator.data or {}).get(self.person,{})}
