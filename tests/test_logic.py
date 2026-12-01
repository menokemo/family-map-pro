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
if __name__=='__main__':unittest.main()
