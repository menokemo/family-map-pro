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

def nearby(point, incidents, radius, quake_radius, disaster_radius=100):
    result = []
    for item in incidents:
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
