# Family Map Pro

A Life360-inspired Home Assistant integration with a bundled dashboard card. Independent project, not affiliated with Life360. **v0.2.4 development preview — not an emergency service.**

## Install

1. In HACS / Marketplace add `https://github.com/menokemo/family-map-pro` as a custom repository, category **Integration**. Install and restart Home Assistant.
2. Settings → Devices & Services → Add integration → Family Map Pro. Choose only people who consent to location sharing and monitoring; choose optional feeds and notification destination.
3. Refresh the browser / app and open Edit dashboard → Add card → Family Map Pro. The integration registers the bundled JavaScript as a dashboard resource in storage mode. If upgrading, redownload the main branch, restart Home Assistant, then refresh the frontend. The integration must be added under Devices & Services. No card YAML is intended. If automatic registration fails (or resources are managed in YAML), add `/family_map_pro/static/family-map-pro.js?v=0.2.4` as a JavaScript module under dashboard Resources for testing.
4. Use the integration's options to change monitored people and sources. Removing a member from a card only changes display; remove them in integration options to stop monitoring. Delete leftover disabled/orphaned entities if necessary.

## Implemented in this preview

- One config entry, explicit member selection, optional mobile_app notification service, configurable search radii and location age limit. One count sensor per selected person with public incident details.
- USGS global earthquake feed (M2.5+, last 24 hours), fetched server-side every five minutes. Existing `geo_location` sources may be opted in separately. The integration calculates distance to the report coordinates, not danger or exposure. A feed's lack of entities does not establish safety. Unavailable/stale locations and missing feeds do not report a zero count. Cached USGS reports expire after 15 minutes; failed feed status is visible.
- Local distance matching and in-memory deduplication (resets on reload; initial reports do not trigger pushes). New matches emit `family_map_pro_nearby_report` and can optionally notify a selected Companion App device. Push delivery is not guaranteed. This is not a critical alert channel. Person IDs and nearby incident details are included in optional notification messages and HA events.
- Native HA map embedded in a custom purple card, member profiles, Places, Safety, History tabs, detail dialogs, visual editor, map theme/style, historical paths using Recorder, and English/Dutch/Arabic card strings. Existing geolocation feed markers appear in Safety mode; standalone USGS reports currently appear in the safety list, not as map pins. Battery only if the person entity provides a battery attribute. No separate mobile sensor matching yet.

## Privacy and limitations

The integration does not collect GPS itself; location comes from selected existing person entities. Use only with informed consent, and restrict Home Assistant access. State update age is not proof of a fresh GPS fix. Native map tiles may disclose the viewed region to map providers; optional notifications use the configured notification transport. Public USGS feed requests do not contain member coordinates. Recorder may retain location history and incident sensor attributes. Dashboard visibility is not an access-control boundary. Do not treat proximity, a missing report, or a stale position as evidence of safety. Follow official emergency instructions.

Direct NDW, KNMI/MeteoAlarm, NL-Alert, P2000, GDACS feeds, weather polygons, trip summaries, charging/speed mapping, custom incident markers and persistent notification deduplication are future work. Existing geo_location sources require their own configuration. No real Home Assistant instance or mobile notification delivery has been tested. The automatic card registration mechanism and native map options require verification against the installed HA version. Minimum declared HA version is provisional (2025.6).

## Development

```sh
python -m unittest discover -s tests -v
python -m compileall -q custom_components
node --check custom_components/family_map_pro/frontend/family-map-pro.js
```

The repository is prepared for HACS validation, not yet accepted into its catalog. Select and add a license before general distribution. Official data: [USGS GeoJSON feed](https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php). Map: [Home Assistant Map card](https://www.home-assistant.io/dashboards/map/).
## v0.2.4 interface

Bundled SVG icons, segmented tabs, member filters, incident category and distance display filters, map controls, native dialogs, and map theme options. The map uses Home Assistant's built-in map; only nearby reports backed by a geo_location entity are plotted. Direct USGS reports appear in the safety list. Radius filters only narrow reports already collected by the backend. No additional providers are enabled by this update.

### Collapsible tabs (v0.2.4)

The tab bar stays visible while its contents start collapsed. Tap any tab to open it, tap the same tab again to collapse it, or tap another tab to switch. Closing the panel preserves the active map view and filters. The setup notice remains visible when no configured members are available.

### App-style layout (v0.2.4)

The card fills the available mobile viewport below its initial dashboard position (bounded on desktop). Tabs remain at the bottom, and their scrollable content expands upward above them. The map uses the remaining measured area; tap a tab again or the sheet handle to collapse. A swipe on the handle opens or closes the sheet. Use a dedicated panel view containing only Family Map Pro for the closest full-screen app experience. Home Assistant's own header/navigation remains visible. Existing safety data and providers are unchanged.

### Unified map controls (v0.2.4)

Family Map Pro proxies native zoom actions through its own rounded purple controls and hides the original zoom buttons only when detected. On compatible Home Assistant versions the redundant native reset/grouping controls are hidden; reset focus is forwarded to the map and grouping remains in Map options. Unknown native controls remain available. Map attribution, scale and provider notices are not hidden. This uses internal Home Assistant map elements and is version-dependent.

### Family photo markers and grouping (v0.2.4)

A dedicated grouping toggle is available in the map toolbar. Person entries no longer force a text label mode, so Home Assistant can use their configured entity_picture. Compatible native entity markers get a colored circular border, pin tip and name label; they retain native map gestures and more-info behavior. Grouped markers depend on the native map engine, and markers at identical coordinates can still overlap when grouping is off. A local tracker picture can be used as a fallback. Set a person picture in Home Assistant if none is configured. Styling uses the native marker's open shadow DOM and may differ by Home Assistant version.

### Footer-aware layout (v0.2.5)

The responsive card reserves space for detected visible bottom navigation and footer elements, including accessible shadow DOM controls, and recalculates on viewport changes, footer resizing and periodic visibility checks. If a custom footer is not detected, set **Minimum bottom clearance (px)** in the visual card editor (default 0, range 0–400). The larger of automatic and manual clearance is used, not their sum. Detection is best effort; closed shadow roots and off-screen non-fixed footers may require manual clearance. Existing map and safety functions are unchanged.

### Dedicated map actions (v0.2.6)

The header settings button opens general appearance and layout settings. The map layers button opens only map style and zone visibility. Tapping the family title opens a member focus selector, not settings. Zoom, fit all, grouping and expand are direct actions. Changing a setting keeps its own dialog open. Reset display restores configured card defaults and default grouping/layout. Existing integration and footer handling are unchanged.

### Stability hotfix (v0.2.7)

Removes recursive bottom hit testing and continuous footer polling. Footer discovery is bounded to 64 candidates in relevant roots, with one delayed scan and resize observation. Custom footers that are not detected can still use the visual editor's minimum bottom clearance. State updates and map layout work are coalesced, tiny aspect-ratio changes are ignored, closed tab contents are not rendered, and a failed map configuration is not retried continuously. The integration backend is unchanged. Device testing is required.

### Map recovery hotfix (v0.2.8)

Waits for the native map element definition, supports asynchronous card helpers, serializes initialization, and retries once using a minimal map configuration restricted to the same selected entities. If both attempts fail, the card displays a diagnostic code and manual Retry map button. Compatibility mode may omit custom map styles, marker colors and zone focus settings. The performance fixes from v0.2.7 remain in place. Real-device verification is still required.

### Stability rollback (v0.2.9)

The frontend is based on the last user-confirmed working v0.2.4 code, with only the version and manual bottom clearance option added. Automatic footer detection, later map initialization changes and split settings dialogs are temporarily rolled back for isolation. Set Bottom clearance (px) in the visual editor to reserve room for a footer (0 by default). The integration backend, existing entities and configuration are unchanged. This is a rollback test, not a confirmed device-level fix.

### Standalone Leaflet preview (v0.3.0)

Experimental branch `leaflet-preview`. Uses a locally bundled, isolated Leaflet 1.9.4 library and OpenStreetMap raster tiles (network access required; attribution retained). No Home Assistant native map card or DOM observers for markers. People, zones, nearby reports (including direct USGS coordinates), independent photo markers, proximity clustering, and Recorder history use Leaflet layers. Map style choices are CSS raster filters, not separate providers. Manual footer clearance remains. Map tile requests disclose the displayed geographic area and client IP to the tile provider. OSM tile usage policy applies; no bulk/offline downloading. Co-located markers may overlap when clustering is disabled. Preview requires real mobile/browser testing; no production performance guarantee. Main remains unchanged.

### Photo compatibility (v0.3.1 preview)

Photo markers and member lists accept local and absolute HTTPS entity pictures, with a device tracker picture fallback and a visible default icon on image loading errors. The configured photo source is loaded directly by the browser; external images may disclose the client IP to their host. Images that require additional authentication or are blocked by the browser may still need a local HA person picture. Publish the experimental branch as a prerelease to install via HACS. Main is unchanged.

### v0.3.2 — photo drop pins

Standalone Leaflet engine is now on main. Person markers use a continuous teardrop silhouette with a circular photo and white border. A fallback person icon is rendered only without a photo or after an image loading error. The previous native engine is preserved on `backup-native-v0.2.9`. Real-device testing remains required.

### v0.3.3 — photo stacking fix

Leaflet's `.leaflet-map-pane svg` assigns z-index 200. The drop-pin SVG now explicitly sits below the isolated circular photo and fallback. Pin size, silhouette, image URL handling and GPS anchor are unchanged. Versioned releases are generated from main after syntax and unit tests via the publish-release workflow. Real-device visual verification remains required.

### v0.3.4 — battery and safety coverage

Battery discovery checks person/tracker attributes, same-device registry and exact tracker-name matching; explicit per-person battery selection is available in the visual editor. Ambiguous values are not guessed. Safety points appear on the map by default outside History and can be toggled in Map layers. Safety shows source availability, and fits the map to reports. Stale locations show reports near the last known point, explicitly marked as stale; no notifications are sent for stale positions. GDACS (Global Disaster Alert and Coordination System) major orange/red flood, wildfire, tropical cyclone and volcano reports are enabled by default with an adjustable 100 km search radius and opt-out in integration options. GDACS API is used as documented; live response and actual HA runtime still require testing. USGS remains available. Local traffic, fire dispatch and weather warnings still require configured geo_location sources; no reports does not mean safety. Public feeds receive no family GPS coordinates. Report points do not represent hazard boundaries.

### v0.3.5 — optional Netherlands providers

Enable NDW and/or KNMI in integration options; both default off. NDW reads official DATEX II v3 current-situation gzip XML and displays active supported traffic records with explicit WGS84 points (records without usable points or unverified schedules are skipped). KNMI uses the new public warning JSON snapshot API, requires your own free Open Data API key in integration options (https://developer.dataplatform.knmi.nl/open-data-api), and checks polygon membership locally. Upcoming operational warnings are labeled and do not trigger immediate push messages. Test/cancelled/expired records are excluded. The map draws actual warning polygons. KNMI catalogue polling is limited to 15 minutes and unchanged snapshots are cached. Attribution: NDW; KNMI Royal Netherlands Meteorological Institute, CC BY 4.0. No family coordinates or API keys are sent to map frontend by these feeds. Existing selected geo_location sources such as 112hier are preserved and can be removed from the source selector to disable. Its coverage depends on the upstream integration. No separate P2000 feed is added. Neither feed is an emergency service. Live feed validation and HA device tests remain required.
