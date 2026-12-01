# Family Map Pro

A Life360-inspired Home Assistant custom integration and bundled dashboard card for family location, phone battery levels, location history and nearby incident reports. Independent project, not affiliated with Life360.

**Current development version: v0.3.9** · Home Assistant 2025.6+ (declared minimum; compatibility testing ongoing) · HACS integration · English / Nederlands / العربية card UI.

> [!IMPORTANT]
> Family Map Pro is informational proximity monitoring, not an emergency alert service. Use only with the informed consent of every monitored person. Missing reports never establish safety. Always follow official warnings and instructions.

## Contents

- [Features](#features)
- [Installation and updates](#installation-and-updates)
- [Configure the integration](#configure-the-integration)
- [Safety providers](#safety-providers)
- [Dashboard guide](#dashboard-guide)
- [Battery setup](#battery-setup)
- [Troubleshooting](#troubleshooting)
- [Privacy and limitations](#privacy-and-limitations)
- [Development and releases](#development-and-releases)
- [Changelog](#changelog)

## Features

- Standalone, locally bundled Leaflet 1.9.4 map with OpenStreetMap tiles; no native HA map dependency or marker DOM polling.
- Responsive app-style layout, fixed lower tab bar, collapsible panels and mobile-friendly controls.
- Individual colored teardrop markers with person photos, grouping toggle, zoom, focus, zones and map expansion.
- People, Places, Safety and History tabs; visual card editor, no YAML required for ordinary setup.
- Phone battery detection from person/tracker attributes, matching battery sensor or manually assigned sensor.
- Server-side safety matching: USGS, GDACS, optional Dutch NDW and KNMI, and existing Home Assistant geolocation feeds such as 112hier.
- Nearby incident markers and KNMI warning polygons; source availability, incident details, category/distance filters and fit-to-reports.
- Optional Companion App notifications and one safety sensor per consenting member.
- Location history through Home Assistant Recorder; availability depends on retained history.

## Installation and updates

### First installation

1. Open HACS / Marketplace → custom repositories (three-dot menu).
2. Add `https://github.com/menokemo/family-map-pro` with category **Integration**.
3. Download Family Map Pro and restart Home Assistant.
4. Open **Settings → Devices & Services → Add integration → Family Map Pro**.
5. Select the consenting family members, confirm permission, and configure your desired safety sources.
6. Refresh the browser or Companion App. Open a dashboard → Edit dashboard → Add card → Family Map Pro.
7. For an app-like full-height layout, use a dedicated panel view with Family Map Pro as the only card.

The integration automatically serves its bundled frontend and attempts to register the dashboard resource in storage mode. Do not install a separate frontend card. If registration fails, add the JavaScript module in Dashboard Resources manually: `/family_map_pro/static/family-map-pro.js?v=0.3.9`. For later versions, use the installed version in the query string. Avoid duplicate resources.

### Updates

Use HACS → Family Map Pro → Update information (if available) → Update or Redownload the desired published release → Restart Home Assistant → refresh the frontend. The default branch is `main`. Versioned GitHub Releases are created by CI after checks; a commit on main does not necessarily mean a release is already downloadable. Check [Releases](https://github.com/menokemo/family-map-pro/releases) and [Actions](https://github.com/menokemo/family-map-pro/actions). A prerelease is not required for normal stable-version installation.

Existing settings should remain in place. Do not remove and re-add the integration merely to update.

## Configure the integration

Open **Settings → Devices & Services → Family Map Pro → Configure**.

| Option | Default for new configuration | Meaning |
| --- | --- | --- |
| Family members | None | Existing HA person entities to monitor |
| Consent | Not confirmed | Required confirmation for selected members |
| USGS | On | Global earthquake reports |
| GDACS | On | Major global disaster report points |
| NDW | Off | Dutch road incidents |
| KNMI | Off | Dutch official weather warning areas |
| KNMI API key | Empty | Required only when KNMI is enabled |
| Existing geolocation feed sources | None | Select sources from installed integrations, e.g. 112hier |
| Map incident display radius | 50 km | Local map/list reports; 1–100 km; does not expand notification radius |
| Incident search radius | 5 km | Local point reports; configurable 0.1–100 km |
| Earthquake search radius | 100 km | USGS reports; configurable 1–500 km |
| Disaster search radius | 100 km | GDACS points; configurable 1–500 km |
| Maximum location entity update age | 30 min | Configurable 5–1440 min; not proof of GPS freshness |
| Notification destination | Disabled | Optional existing notify.mobile_app service |

Existing selections are retained. The Dutch providers are individually opt-in and disabled by default for international users. Turn a provider off to stop fetching its feed. Remove an existing geolocation source from the selected list to stop monitoring it through Family Map Pro.

Removing a member from the card only hides their display; remove them in integration options to stop monitoring.

## Safety providers

| Source | Coverage | Setup | Report representation |
| --- | --- | --- | --- |
| [USGS](https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php) | Global | Built-in; no key | M2.5+ earthquake points, recent day |
| [GDACS](https://www.gdacs.org/) | Global | Built-in; no key | Major orange/red disaster report points: floods, wildfires, volcanoes and tropical cyclones |
| [NDW](https://www.ndw.nu/) | Netherlands | Optional; no key | Supported active road incidents with WGS84 coordinates |
| [KNMI](https://developer.dataplatform.knmi.nl/open-data-api) | Netherlands | Optional; own Open Data API key | Operational warning polygons, yellow/orange/red, current or upcoming |
| Existing HA geo_location feeds | Depends on upstream | Install/configure upstream and select its source | Upstream reported coordinates, e.g. 112hier |

These are implemented adapters, not a guarantee of complete or live coverage. The new Dutch adapters still require verification with live responses and real HA installations. USGS and GDACS report points do not represent the extent of an affected area.

### NDW — Dutch road incidents

Enable NDW in integration options and save. No additional HA integration or API key is needed. The adapter requests the official current-situation DATEX feed at `https://opendata.ndw.nu/actueel_beeld.xml.gz`, on the coordinator's five-minute polling cycle. It parses supported active accident, vehicle obstruction, road obstruction, animal presence, environmental hazard, abnormal traffic and road/lane restriction records with explicit WGS84 positions. Unsupported or unlocatable records are skipped; a nearby point is not a guarantee of road closure or driving conditions.

### KNMI — Dutch weather warnings

1. Obtain your own Open Data API key via the [KNMI Data Platform](https://developer.dataplatform.knmi.nl/open-data-api).
2. Open integration options and enable KNMI.
3. Enter the key in the password-type **KNMI Open Data API key** field, then save.
4. In Safety, confirm that KNMI reports Available. Check official KNMI warnings independently.

The adapter targets the public weather warning JSON snapshot dataset. It polls the catalogue at most once per 15 minutes, caches unchanged snapshots, excludes test/cancelled/expired records and checks each member's last known location against the warning polygon locally. The map can display matched warning areas in yellow, orange or red; upcoming warnings are distinguished and are not sent as immediate push alerts. Warnings are matched by area membership, not by distance to a province center. Feed schema, access and live coverage remain to be verified. KNMI data attribution: Royal Netherlands Meteorological Institute (KNMI), CC BY 4.0.

### 112hier / existing emergency reports

Family Map Pro does not duplicate the separate 112hier integration or directly fetch a second P2000 feed.

1. Install and configure your chosen 112hier integration in Home Assistant.
2. Check Developer Tools → States for its available `geo_location.*` entities and their `source`, latitude and longitude attributes.
3. In Family Map Pro integration options, select the exact existing geolocation source (you may enter its value if it is not listed).
4. Save. The integration uses selected available, geolocated reports near monitored members.

To disable 112hier monitoring in Family Map Pro, remove its source from the selection. This does not disable the upstream integration. Report coverage, precision and categories depend on upstream data. Emergency dispatch reports do not establish that an incident is confirmed or dangerous to the member.

### Notifications and source status

Safety shows the availability of built-in providers and whether selected external sources have active geolocated entities. An external feed with no entities may have no incidents or may be unavailable; it cannot establish complete coverage. New nearby matches for eligible locations emit `family_map_pro_nearby_report` and may notify the selected mobile app destination. Initial matches are not pushed, and stale positions and upcoming KNMI warnings do not trigger immediate pushes. Deduplication is in memory and resets on reload. Delivery is not guaranteed. Follow official emergency channels.

## Dashboard guide

| Tab / control | Purpose |
| --- | --- |
| People | Member list, location, battery when available, status and detail dialog |
| Places | Home Assistant zones and focus |
| Safety | Nearby reports, source status, category/radius filters, incident details, fit reports |
| History | Recorded paths when HA Recorder has the member's history |
| Family title | Select or focus a member |
| Header settings | Display preferences |
| Map layers | Style, zones and nearby incident visibility |
| Map toolbar | Expand, fit all, group/ungroup and zoom |
| Tab bar / handle | Open or collapse the lower content panel |

Incident points appear by default outside History; use Map layers to toggle them. Safety filters narrow the already retrieved results and cannot extend the backend search radius. A stale position can show reports around the last known location, explicitly marked as stale. Markers at the same coordinates may overlap when ungrouped.

Map style choices are raster color filters, not satellite imagery or alternative map providers. In the visual editor you can choose members, card name, theme, style, zones and **Bottom clearance (px)** (0–400; reserve space for custom dashboard footers manually).

### Person photos

Set the person's picture in Home Assistant. The card uses supported local or absolute HTTPS entity pictures, with a tracker picture fallback. Each member has a colored drop-shaped marker and a circular photo; the default person icon is shown only when the image is absent or fails to load. External images can fail because of authentication, browser security or network restrictions. Prefer a local HA person picture.

### Mobile and tablet layouts

In the visual card editor, choose **Card layout**: Automatic (default), Mobile, or Tablet. Automatic uses a side panel at card widths of 760 px or more; forced Tablet uses it from 600 px and falls back to Mobile below that width to keep the map usable. Mobile preserves the collapsible bottom sheet. Tablet keeps the tabs and content in a scrollable side panel, with a large map alongside. Expand hides the side panel; collapse restores it. Display settings can override the layout temporarily until the card reloads; the visual editor saves the default per card. For a wall tablet, use a dedicated panel view and Tablet or Automatic. The same Leaflet map and integration data are used in both layouts; width changes resize the map rather than recreating it. Bottom clearance remains available. English, Dutch and Arabic labels are supported. Real-device and orientation testing remain required.

### Incident-first Safety feed

Safety displays one row per report identity (source + incident ID), not one large person profile per member. Reports with a non-stale member within the configured alert range appear first; within each group, newer reports appear first, with distance as a fallback. Compact photo/name/distance badges appear for matching members in the alert range; older locations are explicitly labeled Last known and upcoming weather warnings are labeled as such. Reports outside everyone's alert range remain visible when inside the configured display range, without nearby member badges. Tap a report or map marker to see all matching members and their distances, including display-only matches. Source status is consolidated into an expandable section. Category and distance filters remain available. No change to backend monitoring, push rules, map display radius, person photos, battery or layout modes. Real-device UI verification remains required.

## Battery setup

Automatic detection first checks an explicitly selected sensor, then person/tracker battery attributes and a uniquely matching battery sensor associated with the active tracker device or its exact entity-name prefix. It does not guess among ambiguous candidates. Values must be numeric percentages from 0 to 100; unavailable values are shown as missing, not as zero.

If the battery percentage is missing:

1. In the Home Assistant Companion App, enable the phone's battery level sensor if needed.
2. In HA → Developer Tools → States, verify a numeric battery sensor for the correct phone, e.g. `sensor.my_phone_battery_level`.
3. Edit dashboard → Family Map Pro → Edit → **Battery sensors**.
4. For each member, choose the correct phone's sensor or **Automatic detection**, then save.

The battery belongs to the selected phone sensor; verify that it is the right person's device. Display colors distinguish low, medium and higher levels. Battery data is not a live GPS update.

## Troubleshooting

| Symptom | Check |
| --- | --- |
| No update in HACS | Check GitHub Releases, refresh repository information, and download the latest published version; commit SHA alone is not a release. |
| Card missing or old design | Integration must be added under Devices & Services. Restart, refresh app/browser, and check dashboard resource URL/version and duplicate resources. |
| No people | Confirm selected consenting people in integration options and card visual editor. Check their person entities and Family Map safety sensors. |
| Blank map | Internet access to OpenStreetMap tiles, frontend resource loading, and browser console errors. |
| Missing photo | Configure entity_picture on the HA person or tracker; prefer local pictures. |
| Battery missing | Enable/check Companion App battery level sensor and assign it manually in the visual editor. |
| No Safety reports | Check source status, configured source selection, coordinates, search radii and location age. Clear category/distance filters. A valid empty feed can be normal. |
| NDW unavailable | Confirm it is enabled; check HA logs and network access to the NDW endpoint. Unsupported records may be skipped. |
| KNMI API key required / unavailable | Check that KNMI is enabled and key is valid, and review HA logs. Never post the key in an issue. |
| 112hier missing | Verify upstream geo_location entities, their exact source attribute, availability and coordinates. |
| History empty | Check Recorder settings/retention and the entity's recorded history. |
| Footer overlaps card | Increase Bottom clearance (px) in the visual editor. |

For a bug report, include installed Family Map Pro and HA versions, browser/Companion App, the relevant provider status and sanitized errors. Redact coordinates, names, API keys, notification targets and other private details. Open [an issue](https://github.com/menokemo/family-map-pro/issues).

## Privacy and limitations

Location comes from existing selected HA person entities; this project is not a GPS tracker. Restrict HA access and obtain consent. Card visibility is not an access-control boundary. Public incident feed requests do not include family coordinates; matching is local. Map tiles disclose the displayed region and client IP to the tile provider. External photo URLs can disclose IP to their host. The KNMI key is stored in HA configuration, not intentionally sent to the dashboard. Recorder can retain location history and incident sensor attributes. Optional notifications use the configured notification transport, and events include member IDs and incident details.

The default OpenStreetMap raster tile service requires internet access; attribution is retained. Respect its [tile usage policy](https://operations.osmfoundation.org/policies/tiles/); no bulk/offline downloading. Sources can be incomplete, delayed or unavailable. Entity update time does not establish a fresh location fix. No report, old location or proximity calculation proves safety. There is no separate direct P2000 or NL-Alert adapter, satellite map, persistent notification deduplication or guaranteed emergency delivery. Live provider interoperability, mobile performance and compatibility across HA releases remain under testing. 

## Development and releases

```sh
python -m unittest discover -s tests -v
python -m compileall -q custom_components
node --check custom_components/family_map_pro/frontend/family-map-pro.js
node --check custom_components/family_map_pro/frontend/vendor/leaflet-1.9.4.mjs
```

GitHub Actions runs checks before publishing a versioned release from main when the manifest version changes. Check the release and CI results rather than assuming success. Pure parser and geographic fixtures are included; they do not prove live feed compatibility.

The integration is prepared for custom-repository HACS installation, not claimed to be accepted into the default catalog. A project license still needs to be selected before general distribution; the bundled Leaflet license is included in the vendor directory. The old native-map code is retained on `backup-native-v0.2.9`.

## Changelog

| Version | Changes |
| --- | --- |
| 0.3.9 | GDACS query format and recent-events fallback, KNMI newest JSON selection, safe provider error and parsed report counts |
| 0.3.8 | Incident-first Safety feed, deduplicated report rows, compact nearby member photo/name/distance badges and shared source diagnostics |
| 0.3.7 | Mobile/tablet layouts, automatic card-width detection, persistent visual editor and temporary display settings |
| 0.3.6 | Separate map display and alert radii, 112hier Dutch service attributes, source counts, named zone layers and fit zones |
| 0.3.5 | Optional NDW and KNMI adapters, warning polygons, independent enable/disable, preserve 112hier selection |
| 0.3.4 | Battery sensor discovery/manual assignment, safety source status, incident layers, GDACS |
| 0.3.3 | Fix photo stacking above SVG pins; versioned release automation |
| 0.3.2 | Teardrop photo markers; remove duplicate fallback icon; Leaflet on main |
| 0.3.1 | Local/HTTPS photo compatibility and tracker fallback |
| 0.3.0 | Standalone Leaflet preview |
| 0.2.9 | Native engine stability rollback and manual footer clearance |
| 0.2.4–0.2.8 | App-style layout, collapsible tabs, controls and experimental stability changes |

See [release history](https://github.com/menokemo/family-map-pro/releases) and [commit history](https://github.com/menokemo/family-map-pro/commits/main/) for detailed changes. This README describes the current code, not superseded native-map preview behavior.

### Zone and incident display (v0.3.6)

Places now offers Fit zones. Zone outlines and names use dedicated map panes; incident markers and KNMI polygons also have explicit panes. Display range defaults to 50 km for local point reports (at least the configured alert radius), independently of the notification radius. Safety lists map reports, labels reports outside notification radius and shows located/received counts for configured geolocation sources. 112hier reads the upstream `dienst`, `id`, `ontvangen`, `urgentie` and coordinates; a valid 112hier point is usable even if upstream distance is unknown. Reports from unavailable entities are excluded. Existing source selection and upstream geographic filters remain in force. No fabricated reports; live device validation is still required.

### Provider diagnostics (v0.3.9)

GDACS SEARCH uses comma-separated event types and capitalized semicolon-separated alert levels, with the documented recent EVENTS4APP feed as a fallback on failure. Coverage is bounded by the endpoint's returned records. KNMI initial catalogue requests sort filenames descending without an initial cursor, select recent public JSON snapshots, and track attempted and successful fetches separately. A valid empty operational snapshot remains available. The Safety source status section includes parsed record counts and sanitized failure stages/status codes for GDACS and KNMI (never API keys, signed URLs or response bodies). HTTP 401/403 suggests authorization failure, 429 a quota issue, and snapshot validation failures require schema investigation. Live API and HA verification remain pending. See [KNMI Open Data API](https://developer.dataplatform.knmi.nl/open-data-api) and [GDACS API](https://www.gdacs.org/gdacsapi/swagger/index.html).
