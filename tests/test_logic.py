import importlib.util
from pathlib import Path
import unittest
spec=importlib.util.spec_from_file_location('logic',Path(__file__).parents[1]/'custom_components/family_map_pro/logic.py')
logic=importlib.util.module_from_spec(spec);spec.loader.exec_module(logic)
class TestLogic(unittest.TestCase):
    def test_distance(self):
        self.assertAlmostEqual(logic.distance_km((0,0),(0,1)),111.195,places=2)
        self.assertEqual(logic.distance_km((52,5),(52,5)),0)
        self.assertLess(logic.distance_km((0,179.9),(0,-179.9)),23)
    def test_bad_coordinates(self):
        for p in [(91,0),(0,181),(None,0),(float('nan'),0),(True,0)]:
            self.assertIsNone(logic.coordinates(*p))
        self.assertEqual(logic.coordinates(0,0),(0,0))
    def test_feed_and_filter(self):
        payload={'features':[{'id':'abc','properties':{'type':'earthquake','title':'Example','mag':3,'time':123},'geometry':{'type':'Point','coordinates':[0.5,0,10]}}, {'id':'bad','geometry':{'type':'Point','coordinates':[999,0]},'properties':{'type':'earthquake'}}]}
        parsed=logic.parse_usgs(payload)
        self.assertEqual(len(parsed),1)
        self.assertEqual(logic.nearby((0,0),parsed,5,100)[0]['id'],'usgs:abc')
        self.assertEqual(logic.nearby((0,0),parsed,5,20),[])
        self.assertEqual(logic.nearby((0,0),[{'category':'incident','latitude':0,'longitude':0.01}],2,100)[0]['distance_km'],1.11)
    def test_invalid_feed(self):
        with self.assertRaises(ValueError):logic.parse_usgs({})
    def test_gdacs(self):
        p={'features':[{'properties':{'eventtype':'FL','eventid':123,'alertlevel':'Orange','name':'Example flood'},'geometry':{'type':'Point','coordinates':[0.5,0]}},{'properties':{'eventtype':'WF','eventid':124,'alertlevel':'Green'},'geometry':{'type':'Point','coordinates':[0,0]}}]}
        data=logic.parse_gdacs(p)
        self.assertEqual(len(data),1)
        self.assertEqual(data[0]['category'],'flood')
        self.assertEqual(len(logic.nearby((0,0),data,5,20,100)),1)
        self.assertEqual(logic.nearby((0,0),data,5,20,10),[])
    def test_ndw(self):
        from datetime import datetime, timezone
        xml=b'<payloadPublication xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><situation><situationRecord id="1" xsi:type="Accident"><validityStatus>active</validityStatus><coordinatesForDisplay><latitude>52</latitude><longitude>5</longitude></coordinatesForDisplay></situationRecord><situationRecord id="2" xsi:type="Accident"><validityStatus>suspended</validityStatus></situationRecord></situation></payloadPublication>'
        self.assertEqual(len(logic.parse_ndw(xml,datetime.now(timezone.utc))),1)
    def test_knmi(self):
        from datetime import datetime, timezone, timedelta
        now=datetime.now(timezone.utc)
        area={'type':'Polygon','coordinates':[[[4,51],[6,51],[6,53],[4,53],[4,51]]]}
        part={'part_uuid':'part','status':'active','color':'orange','area':area,'onset':(now+timedelta(hours=1)).isoformat(),'expires':(now+timedelta(hours=3)).isoformat()}
        data={'metadata':{'generated_at':now.isoformat(),'publication_type':'manual'},'num_warning_sets':1,'num_warnings':1,'warnings':[{'status':'active','operational_status':'Actual','warning_type':'warning','phenomenon':'wind','parts':[part]}]}
        alerts=logic.parse_knmi(data,now)
        self.assertEqual(len(alerts),1)
        self.assertTrue(logic.nearby((52,5),alerts,5,100,100,now)[0]['upcoming'])
        self.assertEqual(logic.nearby((54,5),alerts,5,100,100,now),[])
        data['metadata']['publication_type']='test'
        with self.assertRaises(ValueError): logic.parse_knmi(data,now)
    def test_112hier_geolocation(self):
        a={'source':'112hier','id':123,'dienst':'brandweer','latitude':52,'longitude':5,'friendly_name':'Example dispatch'}
        r=logic.normalize_geo_report('geo_location.test','unknown',a)
        self.assertEqual(r['id'],'112hier:123')
        self.assertEqual(r['category'],'fire')
        self.assertIsNone(logic.normalize_geo_report('geo_location.test','unavailable',a))
        a['dienst']='ambulance'
        self.assertEqual(logic.normalize_geo_report('geo_location.test','1',a)['category'],'ambulance')
        a['longitude']=None
        self.assertIsNone(logic.normalize_geo_report('geo_location.test','1',a))
    def test_display_radius(self):
        incidents=[{'id':'one','latitude':52,'longitude':5.3,'category':'traffic'}]
        self.assertEqual(logic.nearby((52,5),incidents,5,100),[])
        self.assertEqual(len(logic.nearby((52,5),incidents,50,100)),1)
if __name__=='__main__':unittest.main()
