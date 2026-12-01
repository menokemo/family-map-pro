/* Family Map Pro v0.3.3 — standalone Leaflet 1.9.4 preview. */
(() => {
'use strict';
const TAG='family-map-pro', EDITOR=TAG+'-editor';
const palette=['#7856db','#d66d97','#248bb8','#00876c','#bf7b1b'];
const dict={en:{title:'Family Circle',people:'People',places:'Places',safety:'Safety',history:'History',all:'All members',home:'Home',away:'Away',none:'No nearby reports in available feeds',limited:'Limited source coverage',unknown:'Location unavailable or stale',coverage:'Incident data unavailable',reports:'nearby reports',setup:'Configure Family Map Pro and select consenting members first.',close:'Close',last:'Last entity update',battery:'Battery',accuracy:'GPS accuracy',speed:'Speed',no:'No data',map:'Map unavailable',hours:'History hours',zones:'Show zones',name:'Card name',theme:'Map theme',style:'Map style',source:'Source',distance:'Distance from last reported location',external:'Open source',privacy:'Proximity only · not an emergency service',zoom:'Show on map',select:'Select a member',full:'Map',members:'members'},nl:{title:'Familiekring',people:'Personen',places:'Plaatsen',safety:'Veiligheid',history:'Geschiedenis',all:'Alle leden',home:'Thuis',away:'Afwezig',none:'Geen meldingen in beschikbare bronnen',limited:'Beperkte brondekking',unknown:'Locatie onbekend of verouderd',coverage:'Incidentgegevens niet beschikbaar',reports:'meldingen in de buurt',setup:'Configureer Family Map Pro en selecteer leden met toestemming.',close:'Sluiten',last:'Laatste entiteitsupdate',battery:'Batterij',accuracy:'GPS-nauwkeurigheid',speed:'Snelheid',no:'Geen gegevens',map:'Kaart niet beschikbaar',hours:'Uren geschiedenis',zones:'Toon zones',name:'Kaartnaam',theme:'Kaartthema',style:'Kaartstijl',source:'Bron',distance:'Afstand vanaf laatst gemelde locatie',external:'Open bron',privacy:'Alleen nabijheid · geen nooddienst',zoom:'Toon op kaart',select:'Kies een lid',full:'Kaart',members:'leden'},ar:{title:'دائرة العائلة',people:'الأشخاص',places:'الأماكن',safety:'السلامة',history:'السجل',all:'كل الأفراد',home:'المنزل',away:'خارج المنزل',none:'لا توجد بلاغات قريبة في المصادر المتاحة',limited:'تغطية المصادر محدودة',unknown:'الموقع غير متاح أو قديم',coverage:'بيانات الحوادث غير متاحة',reports:'بلاغات قريبة',setup:'اضبط Family Map Pro واختر الأفراد الذين وافقوا على مشاركة مواقعهم.',close:'إغلاق',last:'آخر تحديث للكيان',battery:'البطارية',accuracy:'دقة الموقع',speed:'السرعة',no:'لا توجد بيانات',map:'الخريطة غير متاحة',hours:'ساعات السجل',zones:'عرض المناطق',name:'اسم الكارت',theme:'مظهر الخريطة',style:'نمط الخريطة',source:'المصدر',distance:'المسافة من آخر موقع مُبلّغ',external:'فتح المصدر',privacy:'متابعة القرب فقط · ليست خدمة طوارئ',zoom:'عرض على الخريطة',select:'اختر شخصًا',full:'الخريطة',members:'أفراد'}};
for(const [l,values] of Object.entries({"en":{"filters":"Filters","traffic":"Traffic","fire":"Fire","weather":"Weather","earthquake":"Earthquakes","incident":"Other","allReports":"All","atHome":"At home","awayFilter":"Away","alertsOnly":"With reports","mapOptions":"Map options","light":"Light","dark":"Dark","auto":"Automatic","fit":"Fit all","expand":"Expand map","collapse":"Collapse map","cluster":"Group markers","radius":"Display distance","allDistances":"Any distance","nearby":"Nearby reports","mapOnlyEntities":"Map shows reports with a Home Assistant location entity. Other reports appear in this list.","lastSeen":"Last update","noMatch":"No matching items in available data","rangeNote":"Display filter only · limited to backend search radius","settings":"Display settings","zoomIn":"Zoom in","zoomOut":"Zoom out"},"nl":{"filters":"Filters","traffic":"Verkeer","fire":"Brand","weather":"Weer","earthquake":"Aardbevingen","incident":"Overig","allReports":"Alles","atHome":"Thuis","awayFilter":"Afwezig","alertsOnly":"Met meldingen","mapOptions":"Kaartopties","light":"Licht","dark":"Donker","auto":"Automatisch","fit":"Toon iedereen","expand":"Vergroot kaart","collapse":"Verklein kaart","cluster":"Groepeer markeringen","radius":"Weergaveafstand","allDistances":"Elke afstand","nearby":"Meldingen in de buurt","mapOnlyEntities":"De kaart toont meldingen met een Home Assistant-locatie-entiteit. Overige meldingen staan in deze lijst.","lastSeen":"Laatste update","noMatch":"Geen passende items in beschikbare gegevens","rangeNote":"Alleen weergavefilter · beperkt tot ingestelde zoekafstand","settings":"Weergave-instellingen","zoomIn":"Inzoomen","zoomOut":"Uitzoomen"},"ar":{"filters":"الفلاتر","traffic":"الطرق","fire":"الحرائق","weather":"الطقس","earthquake":"الزلازل","incident":"أخرى","allReports":"الكل","atHome":"بالمنزل","awayFilter":"بالخارج","alertsOnly":"مع بلاغات","mapOptions":"خيارات الخريطة","light":"فاتح","dark":"داكن","auto":"تلقائي","fit":"إظهار الجميع","expand":"تكبير الخريطة","collapse":"تصغير الخريطة","cluster":"تجميع العلامات","radius":"مسافة العرض","allDistances":"كل المسافات","nearby":"بلاغات قريبة","mapOnlyEntities":"تظهر على الخريطة البلاغات ذات كيان موقع في Home Assistant؛ وتظهر بقية البلاغات في القائمة.","lastSeen":"آخر تحديث","noMatch":"لا توجد عناصر مطابقة في البيانات المتاحة","rangeNote":"فلتر للعرض فقط ضمن نطاق البحث المحدد في التكامل","settings":"إعدادات العرض","zoomIn":"تكبير","zoomOut":"تصغير"}}))Object.assign(dict[l],values);
Object.assign(dict.en,{ungroup:'Separate markers',grouped:'Markers grouped',separated:'Markers separate'});Object.assign(dict.nl,{ungroup:'Markeringen scheiden',grouped:'Markeringen gegroepeerd',separated:'Markeringen apart'});Object.assign(dict.ar,{ungroup:'فصل العلامات',grouped:'العلامات مجمعة',separated:'العلامات منفصلة'});
Object.assign(dict.en,{footerSpace:'Bottom clearance (px)',footerHint:'Reserve space for a custom dashboard footer. 0 means no extra space.'});Object.assign(dict.nl,{footerSpace:'Ruimte onderaan (px)',footerHint:'Reserveer ruimte voor een aangepaste navigatiebalk. 0 betekent geen extra ruimte.'});Object.assign(dict.ar,{footerSpace:'مساحة الفوتر (بكسل)',footerHint:'اترك مساحة لشريط التنقل السفلي. 0 يعني بدون مساحة إضافية.'});
function bottomClearance(value){const n=Number(value);return Number.isFinite(n)?Math.min(400,Math.max(0,Math.round(n))):0}
Object.assign(dict.en,{mapLayers:'Map layers',generalSettings:'Display settings',mapAppearance:'Map appearance',resetDisplay:'Reset display options',choosePerson:'Focus on a family member',allPeople:'Show all members',appearance:'Appearance',layout:'Layout',defaultView:'Default view',expandedView:'Expanded map',displayMode:'Map size',retryMap:'Retry map',loadingMap:'Loading map…',historyLoading:'Loading location history…',historyUnavailable:'History unavailable',historyEmpty:'No recorded GPS history',tilesUnavailable:'Map tiles unavailable. Check your internet connection.',mapProvider:'Map provider',mapPrivacy:'Map tiles are requested from an external provider; the displayed map area is visible to that provider.',showRadius:'Show search radius',mapStyleNote:'Raster styles change appearance, not the underlying map data.'});Object.assign(dict.nl,{mapLayers:'Kaartlagen',generalSettings:'Weergave-instellingen',mapAppearance:'Kaartweergave',resetDisplay:'Weergave herstellen',choosePerson:'Focus op een familielid',allPeople:'Toon alle leden',appearance:'Uiterlijk',layout:'Indeling',defaultView:'Standaardweergave',expandedView:'Vergrote kaart',displayMode:'Kaartgrootte',retryMap:'Kaart opnieuw laden',loadingMap:'Kaart laden…',historyLoading:'Locatiegeschiedenis laden…',historyUnavailable:'Geschiedenis niet beschikbaar',historyEmpty:'Geen opgeslagen GPS-geschiedenis',tilesUnavailable:'Kaarttegels niet beschikbaar. Controleer uw internetverbinding.',mapProvider:'Kaartprovider',mapPrivacy:'Kaarttegels komen van een externe provider die het weergegeven gebied kan zien.',showRadius:'Zoekradius tonen',mapStyleNote:'Rasterstijlen veranderen het uiterlijk, niet de kaartgegevens.'});Object.assign(dict.ar,{mapLayers:'طبقات الخريطة',generalSettings:'إعدادات العرض',mapAppearance:'مظهر الخريطة',resetDisplay:'إعادة ضبط العرض',choosePerson:'التركيز على فرد من العائلة',allPeople:'عرض جميع الأفراد',appearance:'المظهر',layout:'التخطيط',defaultView:'العرض العادي',expandedView:'خريطة موسعة',displayMode:'حجم الخريطة',retryMap:'إعادة تحميل الخريطة',loadingMap:'جارٍ تحميل الخريطة…',historyLoading:'جارٍ تحميل سجل المواقع…',historyUnavailable:'السجل غير متاح',historyEmpty:'لا يوجد سجل GPS محفوظ',tilesUnavailable:'تعذر تحميل بلاطات الخريطة. تحقق من الإنترنت.',mapProvider:'مزود الخرائط',mapPrivacy:'تُطلب بلاطات الخريطة من مزود خارجي يستطيع معرفة المنطقة المعروضة.',showRadius:'عرض نطاق البحث',mapStyleNote:'أنماط الراستر تغير المظهر فقط وليس بيانات الخريطة.'});
const lang=h=>{let l=(h?.locale?.language||h?.language||'en').split(/[-_]/)[0];return dict[l]?l:'en'};
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function safePic(value,h){
 if(typeof value!=='string'||!value.trim()||value.length>8192)return '';
 try{
  const raw=value.trim(),origin=window.location.origin;
  if(raw.startsWith('/')&&!raw.startsWith('//')&&!raw.includes('\\')){
   const resolved=typeof h?.hassUrl==='function'?h.hassUrl(raw):raw;
   const u=new URL(resolved,origin);return ['http:','https:'].includes(u.protocol)&&!u.username&&!u.password?u.href:''
  }
  if(!/^https?:\/\//i.test(raw))return '';
  const u=new URL(raw);if(u.username||u.password)return '';
  return u.protocol==='https:'||u.origin===origin?u.href:''
 }catch{return ''}
}
function memberPicture(p,h){
 const attrs=p?.person?.attributes||{},tracker=h?.states?.[attrs.source]?.attributes||{};
 const candidates=[attrs.entity_picture,attrs.entity_picture_local,tracker.entity_picture,tracker.entity_picture_local];
 return candidates.map(v=>safePic(v,h)).find(Boolean)||''
}
function pictureMarkup(src){return src?`<img class="fm-photo-image" alt="" src="${e(src)}" referrerpolicy="no-referrer" decoding="async">`:`<span class="fm-photo-fallback">${icon('account')}</span>`}
const css=`:host{display:block;font-family:var(--primary-font-family,Roboto,Arial,sans-serif);--purple:#7856db;--fg:var(--primary-text-color,#273142);--muted:var(--secondary-text-color,#697380);--bg:var(--card-background-color,#fff);--soft:var(--secondary-background-color,#f5f2fb);color:var(--fg)}*{box-sizing:border-box}button{font:inherit;color:inherit;cursor:pointer;background:none;border:0;touch-action:manipulation}button:focus-visible,select:focus-visible{outline:2px solid var(--purple);outline-offset:2px}ha-card{overflow:hidden;border-radius:24px}header{display:flex;align-items:center;gap:12px;padding:17px 18px}.logo{width:44px;height:44px;display:grid;place-items:center;background:#7856db19;color:var(--purple);border-radius:14px}.heading{flex:1;min-width:0}.heading strong{display:block;font-size:20px}.caption{font-size:12px;color:var(--muted);line-height:1.4}.map{min-height:260px;background:var(--soft);position:relative}.map> *{display:block;--ha-card-border-width:0;--ha-card-border-radius:0}.map-error{padding:30px;text-align:center}.bottom{padding:12px 14px 18px}.handle{width:35px;height:4px;border-radius:99px;background:#a49bb555;margin:0 auto 12px}.tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:3px;background:var(--soft);padding:4px;border-radius:15px;margin-bottom:8px}.tab{font-size:12px;min-height:40px;padding:4px;overflow-wrap:anywhere;border-radius:12px}.tab.active{background:var(--purple);color:white;font-weight:700}.person{display:flex;align-items:center;gap:12px;text-align:start;padding:12px 4px;width:100%;border-bottom:1px solid #8190a522}.avatar{display:grid;place-items:center;background:var(--p);color:white;flex:none;width:48px;height:48px;font-weight:700;font-size:20px;border:3px solid var(--bg);box-shadow:0 0 0 2px var(--p);border-radius:50%;overflow:hidden}.avatar img{width:100%;height:100%;object-fit:cover}.copy{min-width:0;flex:1;display:grid;gap:4px}.copy strong{font-size:15px}.copy span{font-size:12px;overflow-wrap:anywhere}.sub{color:var(--muted)}.danger{color:#d24459}.warning{color:#b87916}.neutral{color:var(--muted)}.battery{display:flex;align-items:center;gap:3px;white-space:nowrap;font-size:12px}.battery ha-icon{--mdc-icon-size:19px;color:#00876c}.foot{font-size:11px;color:var(--muted);text-align:center;padding:12px 0 0}.empty{padding:24px 12px;text-align:center;color:var(--muted)}.history-controls{display:flex;flex-wrap:wrap;gap:8px;padding:8px 0}.chip{padding:9px 12px;border-radius:12px;background:var(--soft);font-size:12px}.chip.active{color:#fff;background:var(--purple)}.alert{width:100%;display:flex;gap:10px;align-items:center;text-align:start;padding:12px 4px;border-bottom:1px solid #8190a522}.alert-icon{width:38px;height:38px;border-radius:12px;background:#d2445919;color:#d24459;display:grid;place-items:center;flex:none}dialog{border:0;border-radius:26px;padding:0;max-height:calc(100dvh - 30px);width:min(92vw,400px);background:var(--bg);color:var(--fg);box-shadow:0 20px 70px #0005;overflow:auto}dialog::backdrop{background:#12192780;backdrop-filter:blur(3px)}.modal-head{display:flex;gap:12px;align-items:center;background:linear-gradient(135deg,#9876eb,#6545c5);padding:18px;color:white}.modal-head h3{margin:0;flex:1;font-size:18px}.modal-head button{font-size:24px;width:38px;height:38px;border-radius:50%;background:#ffffff28}.modal-body{padding:18px}.stats{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin:12px 0}.stat{background:var(--soft);border-radius:14px;padding:12px;overflow-wrap:anywhere}.stat strong{display:block;font-size:17px;margin-top:5px}.action{width:100%;padding:13px;border-radius:14px;background:var(--purple);color:white;font-weight:700;margin-top:10px;text-align:center;display:block;text-decoration:none}.action.secondary{color:var(--purple);background:var(--soft)}.edit{display:grid;gap:12px;padding:12px}.edit label{display:grid;gap:5px}.edit input,.edit select{width:100%;padding:9px;font:inherit;border:1px solid #9ba4b5;border-radius:8px;background:var(--bg);color:var(--fg)}.edit input[type=checkbox]{width:auto}.edit label.check{display:flex;align-items:center}.edit h4{margin:0}.status-note{font-size:12px;line-height:1.5;color:var(--muted);padding:8px 4px}.full-map .map{height:65vh;overflow:auto}@media(prefers-reduced-motion:no-preference){dialog[open]{animation:enter .2s ease-out}@keyframes enter{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}}`;
const extraCSS="\n/* Life360-inspired interface, bundled SVG icons and mobile-friendly filters */\n:host{--purple:#7856db;--lavender:color-mix(in srgb,var(--purple) 9%,var(--bg));--line:color-mix(in srgb,var(--muted) 16%,transparent);--soft:color-mix(in srgb,var(--purple) 7%,var(--bg));--radius:24px}\n.fm-icon{width:22px;height:22px;display:inline-block;vertical-align:middle;flex:none}\nha-card{border:1px solid var(--line);border-radius:26px;background:var(--bg);box-shadow:0 10px 28px #39276512}\nheader{padding:16px;gap:12px;background:var(--bg)}.logo{background:var(--lavender);color:var(--purple);width:44px;height:44px;border-radius:14px;flex:none}\n.logo .fm-icon{width:24px;height:24px}.heading strong{font-size:20px;letter-spacing:-.4px;line-height:1.2}.heading .caption{margin-top:4px;display:block}.header-action{display:grid;place-items:center;width:39px;height:39px;border-radius:12px;color:var(--purple);background:var(--lavender);flex:none}.heading-button{display:flex;align-items:center;gap:7px;text-align:start;padding:0;max-width:100%}.heading-button .fm-icon{width:16px;height:16px;color:var(--purple)}\n.map-wrap{position:relative;background:var(--soft);isolation:isolate}.map{min-height:0;overflow:hidden}.map> *{--ha-card-border-width:0;--ha-card-border-radius:0}.map-tools{position:absolute;inset-inline-end:12px;top:12px;display:grid;gap:9px;z-index:2;pointer-events:none}.map-tools button{pointer-events:auto;background:var(--bg);box-shadow:0 3px 14px #25354526;color:var(--purple);height:40px;width:40px;border-radius:13px;display:grid;place-items:center}.map-tools .fm-icon{width:21px;height:21px}.map-top{position:absolute;inset-inline-start:12px;top:12px;max-width:calc(100% - 72px);z-index:2;pointer-events:none}.map-pill{border-radius:24px;background:var(--bg);box-shadow:0 3px 12px #25354520;padding:8px 11px;font-size:12px;font-weight:650;color:var(--purple);display:inline-flex;align-items:center;gap:5px}.map-pill .fm-icon{width:15px;height:15px}\n.bottom{position:relative;padding:14px 14px 16px;border-radius:22px 22px 0 0;background:var(--bg);margin-top:-10px;z-index:3;box-shadow:0 -4px 20px #2720400c}.handle{width:36px;background:var(--line);margin:0 auto 13px}.tabs{gap:4px;background:var(--lavender);padding:4px;border-radius:16px;margin-bottom:12px}.tab{display:flex;flex-direction:column;justify-content:center;align-items:center;gap:5px;font-weight:650;font-size:11px;min-height:55px;color:var(--muted);padding:6px 2px;line-height:1.2}.tab .fm-icon{width:21px;height:21px}.tab.active{color:var(--purple);background:var(--bg);box-shadow:0 2px 8px #33295a15}.tab.active .fm-icon{stroke-width:2.2}\n.filterbar{display:flex;gap:7px;overflow-x:auto;scrollbar-width:thin;padding:2px 1px 9px}.filterbar .chip{flex:none;display:inline-flex;align-items:center;gap:5px;border:1px solid var(--line);border-radius:22px;padding:8px 11px;font-weight:600;background:var(--bg);color:var(--muted);min-height:34px}.chip .fm-icon{width:16px;height:16px}.filterbar .chip.active{background:var(--lavender);border-color:var(--purple);color:var(--purple)}.filterbar .chip.active .fm-icon{stroke-width:2.2}\n.person{padding:12px 5px;border-bottom:1px solid var(--line);gap:12px}.person.is-selected{background:var(--lavender);border-radius:16px;padding:12px 8px}.avatar{width:49px;height:49px;border:3px solid var(--bg);box-shadow:0 0 0 2px var(--p);color:#fff}.avatar .fm-icon{width:25px;height:25px}.copy{gap:3px}.copy strong{font-size:15px;font-weight:750}.copy span{font-size:12px}.copy .where{font-size:13px;font-weight:600}.person-side{display:flex;align-items:flex-end;flex-direction:column;gap:7px;min-width:40px}.person-side>.fm-icon{color:var(--muted);width:17px;height:17px}.battery{color:var(--fg);font-weight:650}.battery .fm-icon{width:19px;height:19px;color:#00876c}.status-inline{display:flex;align-items:center;gap:4px}.status-inline .fm-icon{width:14px;height:14px}.status-inline.neutral{color:var(--muted)}.danger{color:#d24459}.warning{color:#b87916}\n.alert{padding:11px 6px;gap:10px;border-bottom:1px solid var(--line)}.alert-icon{background:color-mix(in srgb,var(--alert,#d24459) 12%,var(--bg));color:var(--alert,#d24459);border-radius:13px;width:42px;height:42px}.alert-icon .fm-icon{width:23px;height:23px}.alert[data-kind=traffic]{--alert:#c78313}.alert[data-kind=fire]{--alert:#d24459}.alert[data-kind=weather]{--alert:#b68a0b}.alert[data-kind=earthquake]{--alert:#7856db}.alert>.fm-icon{color:var(--muted);width:17px;height:17px}.section-title{font-size:13px;font-weight:750;color:var(--fg);margin:10px 0 5px}.safety-member{border:1px solid var(--line);border-radius:17px;padding:5px 10px;margin-bottom:10px}.safety-member .person{border:0}.safety-member .status-note{padding:7px 2px;font-size:11px}.range-row{display:flex;align-items:center;justify-content:space-between;gap:7px;padding:4px 1px}.range-row select{font:inherit;font-size:12px;color:var(--fg);border:1px solid var(--line);background:var(--bg);padding:7px 9px;border-radius:10px;max-width:54%}.foot{line-height:1.4;padding-top:10px}.empty{font-size:13px}\n.modal-head{background:var(--bg);color:var(--fg);border-bottom:1px solid var(--line)}.modal-head button{color:var(--purple);background:var(--lavender);display:grid;place-items:center}.modal-head .logo{width:40px;height:40px}.modal-head h3{font-weight:750}.modal-body{padding:16px}.stat{background:var(--lavender);padding:14px;min-height:90px}.stat .fm-icon{color:var(--purple);width:22px;height:22px;margin-bottom:8px}.stat strong{font-size:21px;letter-spacing:-.4px}.action{display:flex;justify-content:center;align-items:center;gap:8px}.action.secondary{border:1px solid var(--line);background:var(--bg)}.option-row{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:9px 0}.option-row button{display:inline-flex;align-items:center;gap:6px}.history-controls .chip{border:1px solid var(--line);background:var(--bg)}.history-controls .chip.active{background:var(--purple);color:#fff}.map-wrap.expanded .map{min-height:400px}.map-wrap.expanded{min-height:400px}\n@media(max-width:350px){.bottom{padding-inline:9px}.person{gap:9px}.avatar{width:42px;height:42px}.tab{font-size:10px}.heading strong{font-size:17px}}\n";
const collapseCSS=`.content[hidden]{display:none!important}.bottom.is-collapsed .tabs{margin-bottom:0}.bottom.is-collapsed .foot{padding-top:8px}.tab .tab-arrow .fm-icon{width:12px;height:12px}.tab .tab-arrow{display:flex;width:12px;height:12px;transition:transform .18s ease;opacity:.7}.tab[aria-expanded=true] .tab-arrow{transform:rotate(180deg)}.content:not([hidden]){animation:fm-reveal .18s ease-out}@keyframes fm-reveal{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}@media(prefers-reduced-motion:reduce){.content:not([hidden]){animation:none}.tab .tab-arrow{transition:none}}`;
const appCSS="\n/* Mobile app shell: fixed height, flexing map and upward-opening sheet. */\n:host{display:block;min-width:0;--fm-fallback-height:clamp(440px,76vh,780px)}\n@media(max-width:850px){:host{--fm-fallback-height:calc(100vh - 76px)}@supports(height:100dvh){:host{--fm-fallback-height:calc(100dvh - 76px)}}}\nha-card.fm-app{display:flex;flex-direction:column;position:relative;isolation:isolate;width:100%;height:var(--fm-height,var(--fm-fallback-height));min-height:250px;max-width:100%;overflow:hidden;border-radius:24px}\n.fm-app>header{flex:0 0 auto;min-height:62px;padding:12px 14px;z-index:4}\n.fm-app .map-wrap{flex:1 1 0;min-height:76px;position:relative;overflow:hidden}\n.fm-app .map-wrap.expanded,.fm-app .map-wrap.expanded .map{min-height:0}\n.fm-app .map{position:absolute;inset:0;min-height:0;width:100%;height:100%;overflow:hidden}\n.fm-app .map>*{width:100%;height:100%;display:block}\n.fm-app .map-tools{top:10px;inset-inline-end:10px;gap:7px}\n.fm-app .map-tools button{width:38px;height:38px}\n.fm-app .bottom{position:relative;flex:0 0 auto;display:flex;flex-direction:column;max-height:calc(var(--fm-height,var(--fm-fallback-height)) * .64);min-height:0;margin:0;padding:0 12px max(5px,env(safe-area-inset-bottom,0px));border-radius:20px 20px 0 0;box-shadow:0 -6px 24px #27204018;z-index:3}\n.fm-app .sheet-handle{display:grid;place-items:center;min-height:22px;width:100%;padding:0;flex:0 0 auto;touch-action:none}\n.fm-app .handle{display:block;width:34px;height:4px;margin:0;background:var(--line)}\n.fm-app .content{min-height:0;flex:0 1 auto;overflow-y:auto;overflow-x:hidden;overscroll-behavior-y:contain;-webkit-overflow-scrolling:touch;scrollbar-width:thin;padding:0 2px 8px;max-height:calc(var(--fm-height,var(--fm-fallback-height)) * .43)}\n.fm-app .content[hidden]{display:none!important}\n.fm-app .content:not([hidden]){animation:fm-sheet-rise .22s cubic-bezier(.2,.8,.2,1)}\n@keyframes fm-sheet-rise{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}\n.fm-app .tabs{flex:0 0 auto;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:0!important;padding:4px;border-radius:16px;background:var(--lavender)}\n.fm-app .tab{min-height:56px;padding:5px 1px;gap:3px;line-height:1.15}\n.fm-app .tab .tab-arrow{transform:none;opacity:.7}.fm-app .tab[aria-expanded=true] .tab-arrow{transform:rotate(180deg)}\n.fm-app .foot{flex:0 0 auto;padding:5px 2px 0!important;font-size:10px;line-height:1.3}\n.fm-app .map-wrap.expanded~.bottom .foot{display:none}\n@media(max-width:850px){ha-card.fm-app{border-radius:20px}.fm-app .tab{min-height:57px}.fm-app .map-tools button{width:40px;height:40px}}\n@media(max-height:500px){.fm-app>header{padding:7px 12px;min-height:48px}.fm-app>header .logo{height:34px;width:34px}.fm-app .heading strong{font-size:16px}.fm-app .tab{min-height:43px;gap:2px}.fm-app .tab>.fm-icon{width:17px;height:17px}.fm-app .sheet-handle{min-height:15px}.fm-app .foot{font-size:9px}.fm-app .content{max-height:calc(var(--fm-height,var(--fm-fallback-height)) * .35)}}\n@media(prefers-reduced-motion:reduce){.fm-app .content:not([hidden]){animation:none}.fm-app .tab .tab-arrow{transition:none}}\n";
function appHeight(viewHeight,top,mobile,expanded,bottom=0){const reserve=top>=0&&top<viewHeight*.55?Math.max(0,top):mobile?64:24;const available=Math.max(250,Math.floor(viewHeight-reserve-bottomClearance(bottom)-6));return mobile?available:Math.min(expanded?900:760,available)}
const controlsCSS=".fm-app .map-tools{display:flex;flex-direction:column;align-items:center;gap:7px;max-height:calc(100% - 24px);overflow-y:auto;scrollbar-width:none;padding:2px;margin:-2px;overscroll-behavior:contain}.fm-app .map-tools::-webkit-scrollbar{display:none}.fm-app .map-tools button{flex:none;width:40px;height:40px;border-radius:13px;background:var(--bg);color:var(--purple);box-shadow:0 3px 14px #25354526}.fm-app .map-tools button:hover{background:var(--lavender)}.fm-app .map-tools .zoom-separator{width:24px;height:1px;background:var(--line);flex:none;pointer-events:none}@media(max-height:500px){.fm-app .map-tools{gap:4px}.fm-app .map-tools button{width:34px;height:34px}.fm-app .map-tools .fm-icon{width:18px;height:18px}}";
const groupButtonCSS=`.fm-app .map-tools button.group-active{background:var(--purple);color:white}.fm-app .map-tools button.group-active:hover{background:#6545c5}`;
const photoCSS=`.fm-photo-stack,.fm-pin-photo{position:relative;overflow:hidden}.fm-photo-fallback{display:grid;place-items:center;position:absolute;inset:0;color:white}.fm-photo-image{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:inherit}.fm-photo-image[hidden]{display:none!important}.fm-photo-fallback .fm-icon{width:26px;height:26px}`;
const dropCSS=` .fm-drop-pin{position:relative;isolation:isolate;width:64px;height:84px;color:var(--pin,#7856db);filter:drop-shadow(0 3px 4px #0003)} .fm-drop-pin > svg.fm-drop-shape{position:absolute;z-index:0!important;inset:0;width:64px;height:84px;display:block;pointer-events:none} .fm-drop-pin > .fm-drop-photo{position:absolute;z-index:1;isolation:isolate;box-sizing:border-box;left:8px;top:8px;width:48px;height:48px;border:2px solid #fff;border-radius:50%;overflow:hidden;background:var(--pin,#7856db)} .fm-drop-photo > img.fm-photo-image{position:absolute;z-index:2;inset:0;width:100%;height:100%;object-fit:cover;display:block;border-radius:50%} .fm-drop-photo .fm-photo-fallback{position:absolute;z-index:1;inset:0;display:grid;place-items:center;color:#fff} .fm-drop-photo .fm-photo-fallback svg{position:static;z-index:auto!important;width:26px;height:26px}.fm-drop-pin .fm-drop-shape path{stroke:none}`;
const engineCSS="\n.fm-app .map{direction:ltr;isolation:isolate;background:#e8ece8}\n.fm-app .map[data-dark=\"true\"]{background:#242d32}\n.fm-app .map .leaflet-container{font-family:var(--primary-font-family,Arial,sans-serif);background:transparent}\n.fm-person-pin,.fm-cluster-pin,.fm-incident-pin{border:0!important;background:none!important}\n.fm-pin-photo{width:46px;height:46px;border:3px solid var(--pin);border-radius:50%;background:var(--pin);box-shadow:0 0 0 2px white,0 3px 8px #0005;display:grid;place-items:center;overflow:hidden;color:white;position:relative}\n.fm-pin-photo img{width:100%;height:100%;object-fit:cover}\n.fm-pin-photo .fm-icon{width:26px;height:26px}\n.fm-pin-tip{width:0;height:0;border-left:8px solid transparent;border-right:8px solid transparent;border-top:11px solid var(--pin);margin:-1px auto 0}\n.fm-pin-name{position:absolute;top:59px;left:50%;transform:translateX(-50%);white-space:nowrap;max-width:132px;text-overflow:ellipsis;overflow:hidden;padding:4px 9px;border-radius:20px;background:var(--bg);color:var(--fg);font-size:11px;font-weight:750;box-shadow:0 2px 6px #0003}\n.fm-cluster-disc{width:44px;height:44px;border-radius:50%;background:#7856db;border:3px solid white;color:white;display:grid;place-items:center;font-size:19px;font-weight:750;box-shadow:0 0 0 5px #7856db44,0 3px 9px #0003}\n.fm-incident-disc{width:34px;height:34px;display:grid;place-items:center;border:2px solid white;border-radius:12px;background:var(--incident);color:white;box-shadow:0 3px 8px #0004}\n.fm-incident-disc .fm-icon{width:20px;height:20px}\n.fm-app .leaflet-control-attribution{font-size:10px;background:var(--bg);color:var(--muted);max-width:calc(100% - 8px);white-space:normal;line-height:1.3}\n.fm-app .leaflet-control-attribution a{color:var(--purple)}\n.fm-app .map-tools{z-index:500;pointer-events:none}\n.fm-app .map-tools button{pointer-events:auto}\n.fm-app .map-top{z-index:500}\n.fm-map-status{position:absolute;z-index:510;left:8px;bottom:24px;max-width:calc(100% - 66px);background:var(--bg);border-radius:12px;padding:8px 11px;color:var(--fg);font-size:12px;box-shadow:0 2px 8px #0003;pointer-events:none}\n.fm-map-status[hidden]{display:none}\n.fm-app .map-error{height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:12px;padding:24px 58px 24px 15px}\n.fm-app .map-error .action{max-width:170px}\n.fm-app .map-wrap{contain:layout size}\n.fm-app .map .leaflet-tile-pane{filter:var(--fm-tile-filter,none)}\n";
let leafletPromise=null;
function loadLeaflet(){
 if(!leafletPromise){
  leafletPromise=import('/family_map_pro/static/vendor/leaflet-1.9.4.mjs?v=0.3.1').then(m=>m.default).catch(err=>{leafletPromise=null;throw err});
 }
 return leafletPromise
}
function gps(a){
 if(a?.latitude==null||a?.longitude==null||typeof a.latitude==='boolean'||typeof a.longitude==='boolean')return null;
 const lat=Number(a.latitude),lon=Number(a.longitude);
 return Number.isFinite(lat)&&Number.isFinite(lon)&&Math.abs(lat)<=90&&Math.abs(lon)<=180?[lat,lon]:null
}
function samePos(a,b){return !!a&&!!b&&a[0]===b[0]&&a[1]===b[1]}
function groupNearby(points,project,threshold=56){
 const groups=[];
 for(const point of points){
  const px=project(point.pos);let group=groups.find(g=>Math.hypot(g.x-px.x,g.y-px.y)<threshold);
  if(!group){group={x:px.x,y:px.y,items:[]};groups.push(group)}
  group.items.push(point)
 }
 return groups
}
function tileFilter(theme,style){
 const dark=theme==='dark';
 if(dark)return 'invert(92%) hue-rotate(180deg) saturate(.72) brightness(.83)';
 return style==='gray'?'grayscale(1)':style==='muted'?'saturate(.64) contrast(.96)':style==='colorful'?'saturate(1.25)':style==='natural'?'saturate(.85)':'none'
}
const members=h=>Object.entries(h?.states||{}).filter(([id,s])=>id.startsWith('sensor.')&&typeof s.attributes?.family_map_person==='string'&&s.attributes.family_map_person.startsWith('person.')).map(([id,s])=>({id:s.attributes.family_map_person,safety:s.attributes,sensor:id,person:h.states[s.attributes.family_map_person]})).filter(x=>x.person);
const battery=p=>{const a=p.person.attributes,v=a.battery_level??a.battery;return v!==undefined&&v!==null&&Number.isFinite(Number(v))&&Number(v)>=0&&Number(v)<=100?Number(v):null};
function avatar(p,i,h){const src=memberPicture(p,h);return `<span class="avatar fm-photo-stack" style="--p:${palette[i%palette.length]}">${pictureMarkup(src)}</span>`}
const shapes={"account-group":"<path d=\"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-4-4M15 3a4 4 0 0 1 0 8\"/><circle cx=\"9\" cy=\"7\" r=\"4\"/>","account":"<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2\"/>","map-marker":"<path d=\"M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z\"/><circle cx=\"12\" cy=\"10\" r=\"2.5\"/>","home":"<path d=\"m3 10 9-7 9 7v11h-7v-7h-4v7H3Z\"/>","briefcase":"<rect x=\"3\" y=\"7\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M8 7V4h8v3M3 12h18m-11 0v2h4v-2\"/>","school":"<path d=\"m2 9 10-5 10 5-10 5Zm4 2v6c4 3 8 3 12 0v-6m4-2v8\"/>","shield-alert":"<path d=\"M12 2 21 6v6c0 5-4 8-9 10-5-2-9-5-9-10V6Z\"/><path d=\"M12 8v5m0 4h.01\"/>","shield-check":"<path d=\"M12 2 21 6v6c0 5-4 8-9 10-5-2-9-5-9-10V6Z\"/><path d=\"m8 12 3 3 5-6\"/>","history":"<path d=\"M3 12a9 9 0 1 1 3 7M3 4v8h8m1-5v5l4 2\"/>","fit-to-screen-outline":"<path d=\"M8 3H3v5m13-5h5v5m0 8v5h-5m-8 0H3v-5\"/>","crosshairs-gps":"<circle cx=\"12\" cy=\"12\" r=\"7\"/><circle cx=\"12\" cy=\"12\" r=\"2\"/><path d=\"M12 1v4m0 14v4M1 12h4m14 0h4\"/>","tune":"<path d=\"M4 7h16M4 17h16\"/><circle cx=\"9\" cy=\"7\" r=\"3\" fill=\"var(--bg,#fff)\"/><circle cx=\"15\" cy=\"17\" r=\"3\" fill=\"var(--bg,#fff)\"/>","layers":"<path d=\"m12 2 10 6-10 6L2 8Zm-10 10 10 6 10-6M2 16l10 6 10-6\"/>","chevron-right":"<path d=\"m9 6 6 6-6 6\"/>","chevron-down":"<path d=\"m6 9 6 6 6-6\"/>","battery":"<rect x=\"2\" y=\"6\" width=\"18\" height=\"12\" rx=\"2\"/><path d=\"M22 10v4\"/><rect x=\"5\" y=\"9\" width=\"11\" height=\"6\" rx=\"1\" fill=\"currentColor\" stroke=\"none\"/>","clock":"<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l4 2\"/>","alert-outline":"<path d=\"M12 3 22 21H2Z\"/><path d=\"M12 9v5m0 3h.01\"/>","earthquake":"<path d=\"M2 12h4l3-7 4 15 3-8h6\"/>","car":"<path d=\"M3 17v-6l3-6h12l3 6v6H3Zm0-6h18M5 17v3m14-3v3M6 14h2m8 0h2\"/>","fire":"<path d=\"M12 2c1 6-5 7-3 12 1-3 4-4 5-7 4 4 6 6 6 10a8 8 0 0 1-16 0c0-6 5-8 8-15Z\"/>","weather-lightning":"<path d=\"M7 17a5 5 0 1 1 1-10 7 7 0 0 1 13 3 4 4 0 0 1-3 7h-3m-2-7-4 7h4l-2 5\"/>","map":"<path d=\"m3 5 6-3 6 3 6-3v17l-6 3-6-3-6 3Zm6-3v17m6-14v17\"/>","minus":"<path d=\"M5 12h14\"/>","plus":"<path d=\"M5 12h14M12 5v14\"/>","close":"<path d=\"m6 6 12 12M18 6 6 18\"/>"};
shapes['group-markers']='<circle cx="9" cy="9" r="5"/><circle cx="15" cy="15" r="5"/><circle cx="9" cy="9" r="1" fill="currentColor"/><circle cx="15" cy="15" r="1" fill="currentColor"/>';shapes['separate-markers']='<circle cx="6" cy="6" r="3.5"/><circle cx="18" cy="18" r="3.5"/><path d="M10 14 14 10m-3 0h3v3M4 20l5-5m6-6 5-5"/>';
const icon=n=>`<svg class="fm-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${shapes[n]||shapes['alert-outline']}</svg>`;
const catIcon={traffic:'car',fire:'fire',weather:'weather-lightning',earthquake:'earthquake',incident:'alert-outline'};
const tabIcon={people:'account-group',places:'map-marker',safety:'shield-alert',history:'history'};
const category=a=>{const c=String(a.category||'').toLowerCase();if(['traffic','fire','weather','earthquake'].includes(c))return c;const src=String(a.source||'').toLowerCase();if(src==='usgs')return 'earthquake';if(/^(ndw|traffic|traffic_incidents)$/.test(src))return 'traffic';if(/^(knmi|meteoalarm|mete oalarm|weather)$/.test(src))return 'weather';if(/^(p2000|nsw_rural_fire_service_feed|fire)$/.test(src))return 'fire';return 'incident'};
class Card extends HTMLElement{
 constructor(){super();this.attachShadow({mode:'open'});this.shadowRoot.innerHTML=`<style>${css}${extraCSS}${collapseCSS}${appCSS}${controlsCSS}${groupButtonCSS}${engineCSS}${photoCSS}${dropCSS}</style><link rel="stylesheet" href="/family_map_pro/static/vendor/leaflet-1.9.4.css"><ha-card class="fm-app"><header></header><div class="map-wrap"><div class="map"></div><div class="map-tools"></div><div class="map-top"></div><div class="fm-map-status" hidden></div></div><section class="bottom"><button type="button" class="sheet-handle" data-action="toggle-sheet" aria-controls="fm-tab-content" aria-expanded="false"><span class="handle"></span></button><div class="content" id="fm-tab-content" hidden></div><nav class="tabs"></nav><div class="foot"></div></section></ha-card><dialog aria-labelledby="modal-title"></dialog>`;this.mapSlot=this.shadowRoot.querySelector('.map');this.dialog=this.shadowRoot.querySelector('dialog');this.tab='people';this.panelOpen=false;this.personFilter='all';this.alertFilter='all';this.distance=0;this.mapTheme='';this.mapStyle='';this.mapZones=null;this.mapCluster=true;this.expanded=false;this.zone='';this.c={};this.hours=24;this.selected='';this.mapGeneration=0;this._engine=null;this._engineLoading=false;this._engineError=false;this._personLayers=new Map();this._zoneLayers=new Map();this._incidentLayers=new Map();this._clusterLayers=new Map();this._historyLayers=new Map();this._historyCache=new Map();this._historyToken=0;this._hassFrame=0;this._lastRelevant=null;this._fitNext=true;this._lastSize='';this._renderedPoints=[];this._mapStatus='';this._tilesFailed=false;this._historyStatus='';this._historyKey='';this._historyRequestKey='';this._showRadius=false;this._onViewport=()=>this.scheduleLayout(true);this._layoutFrame=0;this._needsHeight=false;const handle=this.shadowRoot.querySelector('.sheet-handle');let startY=null;handle.addEventListener('pointerdown',ev=>{if(ev.button!==0)return;startY=ev.clientY});handle.addEventListener('pointercancel',()=>{startY=null});handle.addEventListener('pointerup',ev=>{if(startY===null)return;const delta=ev.clientY-startY;startY=null;if(Math.abs(delta)>25){this._ignoreHandleClick=Date.now()+400;this.panelOpen=delta<0;this.render()}});this.shadowRoot.addEventListener('error',ev=>{const img=ev.target;if(img?.classList?.contains('fm-photo-image')){const fallback=document.createElement('span');fallback.className='fm-photo-fallback';fallback.innerHTML=icon('account');img.replaceWith(fallback)}},true);this.shadowRoot.addEventListener('click',ev=>this.click(ev));this.dialog.addEventListener('close',()=>{if(!this.dialog.open)this.dialog.innerHTML=''});this.dialog.addEventListener('click',ev=>{if(ev.target!==this.dialog)return;const r=this.dialog.getBoundingClientRect();if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)this.dialog.close()});}
 static getConfigElement(){return document.createElement(EDITOR)}
 static getStubConfig(){return {name:'',show_zones:true,theme:'auto',style:'muted'}}
 setConfig(c){this.c={show_zones:true,theme:'auto',style:'muted',...c};this.scheduleLayout(true);this.render()}
 set hass(h){const old=this.h;this.h=h;if(!this.isConnected||this._hassFrame)return;const relevant=this.relevantStates(h);if(old&&this._lastRelevant&&relevant.length===this._lastRelevant.length&&relevant.every((x,i)=>x===this._lastRelevant[i])&&lang(old)===lang(h))return;this._hassFrame=requestAnimationFrame(()=>{this._hassFrame=0;if(!this.isConnected)return;this._lastRelevant=this.relevantStates(this.h);this.render()})}
 get hass(){return this.h}
 getCardSize(){return Math.max(5,Math.round((this._height||600)/56))}
 getGridOptions(){return {columns:12,rows:'auto',min_columns:6,min_rows:5}}
 connectedCallback(){window.addEventListener('resize',this._onViewport);window.visualViewport?.addEventListener('resize',this._onViewport);if(typeof ResizeObserver==='function'){this._observer=new ResizeObserver(()=>this.scheduleLayout(false));this._observer.observe(this.mapSlot)}this.scheduleLayout(true);this.render()}
 disconnectedCallback(){this.disposeEngine();this.dialog.close();if(this._hassFrame)cancelAnimationFrame(this._hassFrame);this._hassFrame=0;this._lastRelevant=null;window.removeEventListener('resize',this._onViewport);window.visualViewport?.removeEventListener('resize',this._onViewport);this._observer?.disconnect();this._observer=null;if(this._layoutFrame)cancelAnimationFrame(this._layoutFrame);this._layoutFrame=0;this._needsHeight=false}
 scheduleLayout(measureHeight=false){this._needsHeight=this._needsHeight||measureHeight;if(!this.isConnected||this._layoutFrame)return;this._layoutFrame=requestAnimationFrame(()=>{this._layoutFrame=0;if(!this.isConnected)return;if(this._needsHeight){this._needsHeight=false;this.measureHeight()}if(this.h){const list=this.list;this.syncMap(this.tab==='people'||this.tab==='safety'?this.filtered(list):list,dict[lang(this.h)])}})}
 measureHeight(){const vv=window.visualViewport,vh=vv?.height||window.innerHeight;if(!vh)return;const top=this.getBoundingClientRect().top-(vv?.offsetTop||0);const mobile=window.matchMedia('(max-width:850px)').matches;const h=appHeight(vh,top,mobile,this.expanded,this.c.bottom_clearance);if(this._height!==h){this._height=h;this.style.setProperty('--fm-height',h+'px')}}
 mapRatio(){const w=this.mapSlot.clientWidth,h=this.mapSlot.clientHeight;return w>0&&h>0?Math.max(5,Math.round(h/w*1000)/10)+'%':'100%'}
 get list(){return members(this.h).filter(p=>!Array.isArray(this.c.members)||this.c.members.includes(p.id))}
 setHTML(sel,html){const el=this.shadowRoot.querySelector(sel);if(el&&el._prev!==html){el._prev=html;el.innerHTML=html}}
 filtered(list){return this.personFilter==='home'?list.filter(p=>p.person.state==='home'):this.personFilter==='away'?list.filter(p=>!['home','unknown','unavailable'].includes(p.person.state)):this.personFilter==='alerts'?list.filter(p=>p.safety.status==='nearby_reports'):list}
 reports(p){return (p.safety.alerts||[]).map((a,j)=>({a,j})).filter(({a})=>(this.alertFilter==='all'||category(a)===this.alertFilter)&&(!this.distance||Number(a.distance_km)<=this.distance))}
 chip(action,title,ico,active){return `<button class="chip ${active?'active':''}" data-action="${e(action)}" aria-pressed="${active}">${ico?icon(ico):''}${e(title)}</button>`}
 showOptions(){
 const t=dict[lang(this.h)],theme=this.mapTheme||this.c.theme||'auto';
 this.modal(t.generalSettings,`<div class="section-title">${e(t.appearance)}</div><div class="history-controls">${['auto','light','dark'].map(v=>this.chip('theme:'+v,t[v],null,theme===v)).join('')}</div><div class="section-title">${e(t.layout)}</div><div class="option-row"><span>${e(t.displayMode)}</span>${this.chip('settings-expand',this.expanded?t.expandedView:t.defaultView,'fit-to-screen-outline',this.expanded)}</div><button class="action secondary" data-action="reset-display">${e(t.resetDisplay)}</button><div class="status-note">${e(t.mapPrivacy)}</div><button class="action" data-action="close">${e(t.close)}</button>`,'tune');
 }
 showLayers(){
 const t=dict[lang(this.h)],style=this.mapStyle||this.c.style||'muted';
 this.modal(t.mapLayers,`<div class="section-title">${e(t.style)}</div><div class="history-controls">${['default','muted','natural','gray','colorful'].map(v=>this.chip('style:'+v,v,null,style===v)).join('')}</div><div class="caption">${e(t.mapStyleNote)}</div><div class="option-row"><span>${e(t.zones)}</span>${this.chip('zones',t.zones,'map-marker',(this.mapZones??this.c.show_zones)!==false)}</div><div class="option-row"><span>${e(t.mapProvider)}</span><strong>OpenStreetMap</strong></div><button class="action" data-action="close">${e(t.close)}</button>`,'layers');
 }
 showFamily(){
 const t=dict[lang(this.h)],list=this.list;
 this.modal(t.choosePerson,`<button class="person" data-action="family-all"><span class="logo">${icon('account-group')}</span><span class="copy"><strong>${e(t.allPeople)}</strong></span></button>${list.map((p,i)=>`<button class="person" data-action="focus:${e(p.id)}">${avatar(p,i,this.h)}<span class="copy"><strong>${e(p.person.attributes.friendly_name||p.id)}</strong><span class="sub">${e(this.place(p,t))}</span></span>${icon('chevron-right')}</button>`).join('')}<button class="action secondary" data-action="close">${e(t.close)}</button>`,'account-group');
 }
 status(p,t){const s=p.safety.status;return s==='nearby_reports'?`${p.safety.count??0} ${t.reports}`:s==='no_reports'?t.none:s==='location_unavailable'?t.unknown:t.coverage}
 statusClass(p){return p.safety.status==='nearby_reports'?'danger':p.safety.status==='no_reports'?'neutral':'warning'}
 place(p,t){return p.person.state==='home'?t.home:p.person.state==='not_home'?t.away:p.person.state}
 relevantStates(h){
 const states=h?.states||{},list=members(h),ids=new Set();
 for(const p of list){ids.add(p.id);ids.add(p.sensor);if(p.person.attributes.source)ids.add(p.person.attributes.source)}
 for(const id of Object.keys(states))if(id.startsWith('zone.'))ids.add(id);
 return [...ids].sort().map(id=>states[id])
}
 disposeEngine(){
 this.mapGeneration++;this._historyToken++;this._engineLoading=false;this._engineError=false;this._historyKey='';this._historyRequestKey='';this._historyStatus='';this._tilesFailed=false;this._fitNext=true;this._lastSize='';this._lastSelection='';this._renderedPoints=[];this._mapStatus='';
 if(this._engine){this._engine.off();this._engine.remove();this._engine=null}
 for(const layers of [this._personLayers,this._zoneLayers,this._incidentLayers,this._clusterLayers,this._historyLayers])layers.clear();
 this.mapSlot.replaceChildren();
}
 renderMapTools(t){
 const tool=(a,i,title)=>`<button data-action="${a}" title="${e(title)}" aria-label="${e(title)}">${icon(i)}</button>`;
 this.setHTML('.map-tools',tool('expand','fit-to-screen-outline',this.expanded?t.collapse:t.expand)+tool('map-layers','layers',t.mapLayers)+tool('all','crosshairs-gps',t.fit)+`<button data-action="toggle-grouping" class="${this.mapCluster?'group-active':''}" aria-pressed="${this.mapCluster}" title="${e(this.mapCluster?t.ungroup:t.cluster)}" aria-label="${e(this.mapCluster?t.ungroup:t.cluster)}">${icon(this.mapCluster?'group-markers':'separate-markers')}</button><span class="zoom-separator" aria-hidden="true"></span>`+tool('zoom-in','plus',t.zoomIn)+tool('zoom-out','minus',t.zoomOut))
}
 toggleGrouping(){this.mapCluster=!this.mapCluster;this._clusterKey='';this.render()}
 zoomNative(direction){if(this._engine)direction==='in'?this._engine.zoomIn():this._engine.zoomOut()}
 resetNativeFocus(){this._fitNext=true;this.scheduleLayout(false)}
 retryMap(){this.disposeEngine();this.scheduleLayout(false)}
 updateMapStatus(){
 const t=dict[lang(this.h)],text=this._tilesFailed?t.tilesUnavailable:this._historyStatus||'';
 const el=this.shadowRoot.querySelector('.fm-map-status');if(!el)return;
 if(el.textContent!==text)el.textContent=text;el.hidden=!text
}
 async initEngine(t){
 if(this._engineLoading||this._engine||this._engineError||!this.isConnected)return;
 const generation=++this.mapGeneration;this._engineLoading=true;
 this.mapSlot.innerHTML=`<div class="map-error">${e(t.loadingMap)}</div>`;
 try{
  const L=await loadLeaflet();
  if(generation!==this.mapGeneration||!this.isConnected)return;
  this.mapSlot.replaceChildren();this.L=L;
  this._engine=L.map(this.mapSlot,{zoomControl:false,attributionControl:true,preferCanvas:true,worldCopyJump:true,minZoom:2,maxZoom:19,zoomAnimation:true,markerZoomAnimation:true});
  this._engine.setView([20,0],2);
  this._engine.attributionControl.setPrefix('Leaflet');
  this._tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',keepBuffer:1,updateWhenIdle:true,updateWhenZooming:false});
  this._tiles.on('tileerror',()=>{this._tilesFailed=true;this.updateMapStatus()});
  this._tiles.on('load',()=>{if(this._tilesFailed){this._tilesFailed=false;this.updateMapStatus()}});
  this._tiles.addTo(this._engine);
  this._engine.on('zoomend',()=>{this._clusterKey='';this.syncPeople(this._renderedPoints)});
  this._fitNext=true;this._lastSize='';this._clusterKey='';this._lastSelection='';
 }catch(err){
  if(generation!==this.mapGeneration)return;
  if(this._engine){this._engine.off();this._engine.remove();this._engine=null}
  this._engineError=true;console.warn('[Family Map Pro] Leaflet initialization failed',err?.name||'Error');
  this.mapSlot.innerHTML=`<div class="map-error"><strong>${e(t.map)}</strong><button class="action" data-action="retry-map">${e(t.retryMap)}</button></div>`
 }finally{
  if(generation===this.mapGeneration){this._engineLoading=false;if(this._engine)this.scheduleLayout(false)}
 }
}
 photoPin(point){
 const p=point.p,src=memberPicture(p,this.h);
 const name=String(p.person.attributes.friendly_name||p.id);
 const html=`<div class="fm-drop-pin" style="--pin:${point.color}"><svg class="fm-drop-shape" viewBox="0 0 64 84" aria-hidden="true"><path fill="currentColor" d="M32 1C14.3 1 1 14.8 1 32c0 20 18 39 31 51 13-12 31-31 31-51C63 14.8 49.7 1 32 1Z"/></svg><div class="fm-drop-photo">${pictureMarkup(src)}</div></div>`;
 return {html,name,signature:JSON.stringify([src,name,point.color])}
}
 syncPeople(points){
 if(!this._engine||!this.L)return;
 this._renderedPoints=points;
 const engine=this._engine,L=this.L,zoom=engine.getZoom(),groups=this.mapCluster?groupNearby(points,p=>engine.project(p,zoom)):points.map(p=>({items:[p]}));
 const wanted=new Set(),clusters=new Set();
 for(const group of groups){
  if(group.items.length>1){
   const id=group.items.map(p=>p.id).sort().join('|');clusters.add(id);
   const pos=[group.items.reduce((n,p)=>n+p.pos[0],0)/group.items.length,group.items.reduce((n,p)=>n+p.pos[1],0)/group.items.length];
   let item=this._clusterLayers.get(id);
   if(!item){
    const marker=L.marker(pos,{icon:L.divIcon({className:'fm-cluster-pin',html:`<div class="fm-cluster-disc">${group.items.length}</div>`,iconSize:[44,44],iconAnchor:[22,22]}),title:`${group.items.length} members`});
    marker.on('click',()=>{const live=this._clusterLayers.get(id)?.points||[];if(live.length>1){const first=live[0].pos;if(live.every(p=>samePos(p.pos,first))||engine.getZoom()>=18){this.mapCluster=false;this.render();return}engine.fitBounds(live.map(p=>p.pos),{padding:[35,55],maxZoom:18})}});
    item={marker,pos,points:group.items};this._clusterLayers.set(id,item);marker.addTo(engine)
   }else{item.points=group.items;if(!samePos(item.pos,pos)){item.marker.setLatLng(pos);item.pos=pos}}
   continue
  }
  const point=group.items[0];wanted.add(point.id);
  const pin=this.photoPin(point);let item=this._personLayers.get(point.id);
  if(!item){
   const marker=L.marker(point.pos,{icon:L.divIcon({className:'fm-person-pin',html:pin.html,iconSize:[64,84],iconAnchor:[32,83]}),title:pin.name,zIndexOffset:100});
   marker.on('click',()=>{const p=this.list.find(x=>x.id===point.id);if(p)this.showPerson(p)});
   item={marker,pos:point.pos,signature:pin.signature};this._personLayers.set(point.id,item);marker.addTo(engine)
  }else{
   if(!samePos(item.pos,point.pos)){item.marker.setLatLng(point.pos);item.pos=point.pos}
   if(item.signature!==pin.signature){item.marker.setIcon(L.divIcon({className:'fm-person-pin',html:pin.html,iconSize:[64,84],iconAnchor:[32,83]}));item.signature=pin.signature}
  }
 }
 for(const [id,item] of this._personLayers)if(!wanted.has(id)){item.marker.remove();this._personLayers.delete(id)}
 for(const [id,item] of this._clusterLayers)if(!clusters.has(id)){item.marker.remove();this._clusterLayers.delete(id)}
}
 syncZones(){
 const L=this.L,map=this._engine,wanted=new Set();
 for(const state of Object.values(this.h.states)){
  if(!state.entity_id?.startsWith('zone.'))continue;
  if((this.mapZones??this.c.show_zones)===false&&this.zone!==state.entity_id)continue;
  const pos=gps(state.attributes);if(!pos)continue;
  const radius=Math.min(100000,Math.max(1,Number(state.attributes.radius)||100)),id=state.entity_id;wanted.add(id);
  const selected=id===this.zone,color=selected?'#7856db':'#667b9a';
  let item=this._zoneLayers.get(id);
  if(!item){const layer=L.circle(pos,{radius,color,weight:1.5,fillOpacity:.08,dashArray:'5 4',interactive:false}).addTo(map);item={layer,pos,radius,color};this._zoneLayers.set(id,item)}
  else{if(!samePos(item.pos,pos)){item.layer.setLatLng(pos);item.pos=pos}if(item.radius!==radius){item.layer.setRadius(radius);item.radius=radius}if(item.color!==color){item.layer.setStyle({color});item.color=color}}
 }
 for(const [id,item] of this._zoneLayers)if(!wanted.has(id)){item.layer.remove();this._zoneLayers.delete(id)}
}
 syncIncidents(visible){
 const L=this.L,map=this._engine,wanted=new Set(),colors={traffic:'#c78313',fire:'#d24459',weather:'#b68a0b',earthquake:'#7856db',incident:'#d24459'};
 if(this.tab==='safety')for(const p of visible){
  for(const {a,j} of this.reports(p)){
   const state=a.entity_id?this.h.states[a.entity_id]:null,pos=gps(a)||gps(state?.attributes);if(!pos)continue;
   const id=String(a.id||a.entity_id||`${a.source}:${a.title}:${pos.join(',')}`);if(wanted.has(id))continue;wanted.add(id);
   const kind=category(a),html=`<div class="fm-incident-disc" style="--incident:${colors[kind]||colors.incident}">${icon(catIcon[kind]||'alert-outline')}</div>`;
   let item=this._incidentLayers.get(id);
   if(!item){const marker=L.marker(pos,{icon:L.divIcon({className:'fm-incident-pin',html,iconSize:[34,34],iconAnchor:[17,17]}),title:String(a.title||''),zIndexOffset:200});marker.on('click',()=>{const current=this._incidentLayers.get(id);if(current)this.showAlert(current.p,current.a)});item={marker,pos,p,a};this._incidentLayers.set(id,item);marker.addTo(map)}
   else{item.p=p;item.a=a;if(!samePos(item.pos,pos)){item.marker.setLatLng(pos);item.pos=pos}}
  }
 }
 for(const [id,item] of this._incidentLayers)if(!wanted.has(id)){item.marker.remove();this._incidentLayers.delete(id)}
}
 clearHistory(){this._historyToken++;this._historyKey='';this._historyRequestKey='';this._historyStatus='';for(const line of this._historyLayers.values())line.remove();this._historyLayers.clear();this.updateMapStatus()}
 async syncHistory(visible,t){
 if(this.tab!=='history'||!visible.length){if(this._historyKey||this._historyRequestKey||this._historyLayers.size)this.clearHistory();return}
 const ids=visible.map(p=>p.id),key=JSON.stringify([ids,this.hours]);
 if(this._historyKey===key||this._historyRequestKey===key)return;
 this.clearHistory();const token=++this._historyToken;this._historyRequestKey=key;this._historyStatus=t.historyLoading;this.updateMapStatus();
 try{
  const cached=this._historyCache.get(key);let result;
  if(cached&&Date.now()-cached.time<60000)result=cached.result;
  else{
   const end=new Date(),start=new Date(end.getTime()-this.hours*3600000);
   const url=`history/period/${encodeURIComponent(start.toISOString())}?filter_entity_id=${encodeURIComponent(ids.join(','))}&end_time=${encodeURIComponent(end.toISOString())}&significant_changes_only=0`;
   result=await this.h.callApi('GET',url);
   if(!Array.isArray(result))throw Error('history response');
   if(this._historyCache.size>=8)this._historyCache.delete(this._historyCache.keys().next().value);
   this._historyCache.set(key,{time:Date.now(),result})
  }
  if(token!==this._historyToken||!this._engine||!this.isConnected)return;
  let count=0;const points=[];
  for(const records of result){
   if(!Array.isArray(records)||!records.length)continue;
   const id=records[0]?.entity_id,person=visible.find(p=>p.id===id);if(!person)continue;
   const coords=[];for(const state of records){const pos=gps(state.attributes);if(pos&&!samePos(coords[coords.length-1],pos))coords.push(pos)}
   if(coords.length<2)continue;
   // Limit rendered vertices, while retaining the first and final GPS point.
   const stride=Math.max(1,Math.ceil(coords.length/1500)),reduced=coords.filter((_,i)=>i%stride===0||i===coords.length-1);
   const color=palette[this.list.findIndex(p=>p.id===id)%palette.length]||palette[0];
   const line=this.L.polyline(reduced,{color,weight:4,opacity:.8,interactive:false}).addTo(this._engine);this._historyLayers.set(id,line);count++;points.push(...reduced)
  }
  this._historyKey=key;this._historyStatus=count?'':t.historyEmpty;
  if(points.length)this._engine.fitBounds(points,{padding:[40,55],maxZoom:16,animate:false})
 }catch(err){if(token===this._historyToken){this._historyKey=key;this._historyStatus=t.historyUnavailable}}
 finally{if(token===this._historyToken){this._historyRequestKey='';this.updateMapStatus()}}
}
 syncMap(list,t){
 if(!this.isConnected||!this.h||!this.mapSlot.clientWidth||!this.mapSlot.clientHeight)return;
 if(!this._engine){if(!this._engineError)this.initEngine(t);return}
 const map=this._engine,w=this.mapSlot.clientWidth,h=this.mapSlot.clientHeight,size=`${w}:${h}`;
 if(size!==this._lastSize){this._lastSize=size;map.invalidateSize({pan:false,debounceMoveend:true})}
 const theme=this.mapTheme||this.c.theme||'auto',resolved=theme==='auto'?(this.h.themes?.darkMode?'dark':'light'):theme;
 this.mapSlot.dataset.dark=String(resolved==='dark');this.mapSlot.style.setProperty('--fm-tile-filter',tileFilter(resolved,this.mapStyle||this.c.style||'muted'));
 const selected=list.find(p=>p.id===this.selected),visible=selected?[selected]:list;
 const points=visible.map(p=>({id:p.id,p,pos:gps(p.person.attributes),color:palette[this.list.findIndex(x=>x.id===p.id)%palette.length]||palette[0]})).filter(p=>p.pos);
 const focusKey=JSON.stringify([this.zone,this.selected,points.map(p=>p.id)]);
 if(focusKey!==this._lastSelection){this._lastSelection=focusKey;this._fitNext=true}
 this.syncZones();this.syncIncidents(visible);
 if(this._fitNext){
  const zone=this.zone?gps(this.h.states[this.zone]?.attributes):null;
  if(zone)map.setView(zone,16,{animate:false});
  else if(points.length===1)map.setView(points[0].pos,15,{animate:false});
  else if(points.length>1)map.fitBounds(points.map(p=>p.pos),{padding:[45,65],maxZoom:15,animate:false});
  this._fitNext=false
 }
 this.syncPeople(points);this.syncHistory(visible,t);this.updateMapStatus()
}
 render(){
 if(!this.h)return;
 const t=dict[lang(this.h)],list=this.list,visible=this.filtered(list);
 this.setAttribute('dir',lang(this.h)==='ar'?'rtl':'ltr');
 if(this.selected&&!visible.some(p=>p.id===this.selected))this.selected='';
 const total=list.reduce((n,p)=>n+(p.safety.alerts||[]).length,0);
 this.setHTML('header',`<span class="logo">${icon('account-group')}</span><div class="heading"><button class="heading-button" data-action="family-select"><strong>${e(this.c.name||t.title)}</strong>${icon('chevron-down')}</button><span class="caption">${list.length} ${e(t.members)}</span></div><button class="header-action" data-action="general-settings" title="${e(t.settings)}" aria-label="${e(t.settings)}">${icon('tune')}</button>`);
 this.shadowRoot.querySelector('.map-wrap').classList.toggle('expanded',this.expanded);const handle=this.shadowRoot.querySelector('.sheet-handle');handle.setAttribute('aria-expanded',String(this.panelOpen));handle.setAttribute('aria-label',`${this.panelOpen?'−':'+'} ${t[this.tab]}`);
 this.renderMapTools(t);
 this.setHTML('.map-top',`<span class="map-pill">${icon(this.tab==='safety'?'shield-alert':'map-marker')}${e(this.tab==='safety'?`${total} ${t.reports}`:this.selected?visible.find(p=>p.id===this.selected)?.person.attributes.friendly_name||t.select:t.all)}</span>`);
 this.setHTML('.tabs',['people','places','safety','history'].map(k=>{const open=this.panelOpen&&this.tab===k;return `<button class="tab ${open?'active':''}" data-action="tab:${k}" aria-expanded="${open}" aria-controls="fm-tab-content">${icon(tabIcon[k])}<span>${e(t[k])}</span><span class="tab-arrow" style="rotate:180deg">${icon('chevron-down')}</span></button>`}).join(''));
 let html='';
 const personRow=(p,i,click=true)=>{
  const b=battery(p),age=p.safety.location_age_minutes,cls=this.statusClass(p),tag=click?'button':'div';
  return `<${tag} class="person ${this.selected===p.id?'is-selected':''}" ${click?`data-action="person:${e(p.id)}"`:''}>${avatar(p,i,this.h)}<span class="copy"><strong>${e(p.person.attributes.friendly_name||p.id)}</strong><span class="where">${e(this.place(p,t))}</span>${age!=null?`<span class="sub">${e(t.lastSeen)} · ${e(Math.max(0,Math.round(age)))} min</span>`:''}<span class="status-inline ${cls}">${icon(cls==='danger'?'shield-alert':cls==='warning'?'alert-outline':'shield-check')}${e(this.status(p,t))}</span></span><span class="person-side">${b!==null?`<span class="battery">${icon('battery')}${b}%</span>`:''}${click?icon('chevron-right'):''}</span></${tag}>`
 };
 if(!list.length)html=`<div class="empty">${e(t.setup)}</div>`;
 else if(!this.panelOpen)html='';
 else if(this.tab==='people'){
  html=`<div class="filterbar">${[['all',t.all,'account-group'],['home',t.atHome,'home'],['away',t.awayFilter,'map-marker'],['alerts',t.alertsOnly,'shield-alert']].map(([k,n,i])=>this.chip('people-filter:'+k,n,i,this.personFilter===k)).join('')}</div>`+ (visible.map(p=>personRow(p,list.indexOf(p))).join('')||`<div class="empty">${e(t.noMatch)}</div>`);
 }else if(this.tab==='places'){
  html=Object.values(this.h.states).filter(z=>z.entity_id.startsWith('zone.')).map(z=>{
   const name=z.attributes.friendly_name||z.entity_id,zi=z.entity_id==='zone.home'?'home':/work|werk|office/i.test(name)?'briefcase':/school|college/i.test(name)?'school':'map-marker';
   const count=list.filter(p=>p.person.state===z.entity_id.slice(5)||p.person.state===z.attributes.friendly_name).length;
   return `<button class="alert" data-action="zone:${e(z.entity_id)}"><span class="logo">${icon(zi)}</span><span class="copy"><strong>${e(name)}</strong><span class="sub">${count} ${e(t.members)}</span></span>${icon('chevron-right')}</button>`
  }).join('')||`<div class="empty">${e(t.no)}</div>`;
 }else if(this.tab==='safety'){
  html=`<div class="filterbar">${['all','traffic','fire','weather','earthquake','incident'].map(k=>this.chip('alert-filter:'+k,k==='all'?t.allReports:t[k],k==='all'?'layers':catIcon[k],this.alertFilter===k)).join('')}</div><div class="range-row"><span class="caption">${e(t.radius)}</span><select data-distance aria-label="${e(t.radius)}">${[0,1,2,5,10,25,50,100].map(n=>`<option value="${n}" ${this.distance===n?'selected':''}>${n?n+' km':e(t.allDistances)}</option>`).join('')}</select></div><div class="caption">${e(t.rangeNote)}</div>`;
  html+=visible.map(p=>{
   const rows=this.reports(p);
   return `<div class="safety-member">${personRow(p,list.indexOf(p),false)}${rows.map(({a,j})=>{const k=category(a);return `<button class="alert" data-kind="${k}" data-action="alert:${e(p.id)}:${j}"><span class="alert-icon">${icon(catIcon[k])}</span><span class="copy"><strong>${e(a.title)}</strong><span class="sub">${e(a.distance_km)} km · ${e(a.source)}</span></span>${icon('chevron-right')}</button>`}).join('')||`<div class="status-note">${e(t.noMatch)}</div>`}<div class="status-note">${e(t.limited)} · USGS: ${e(p.safety.usgs_status||'—')}</div></div>`
  }).join('');
  html+=`<div class="caption">${e(t.mapOnlyEntities)}</div>`;
 }else if(this.tab==='history'){
  html=`<div class="section-title">${e(t.select)}</div><div class="filterbar">${this.chip('all',t.all,'account-group',!this.selected)}${list.map(p=>this.chip('focus:'+p.id,p.person.attributes.friendly_name||p.id,'account',this.selected===p.id)).join('')}</div><div class="section-title">${e(t.hours)}</div><div class="filterbar">${[2,6,12,24,48].map(n=>this.chip('hours:'+n,n+' h','clock',this.hours===n)).join('')}</div>`;
 }
 const content=this.shadowRoot.querySelector('.content');content.hidden=!this.panelOpen&&list.length>0;this.shadowRoot.querySelector('.bottom').classList.toggle('is-collapsed',content.hidden);this.setHTML('.content',html);
 const distance=this.shadowRoot.querySelector('[data-distance]');if(distance)distance.onchange=()=>{this.distance=Number(distance.value);this.render()};
 this.setHTML('.foot',e(t.privacy));this.scheduleLayout(false);
}
 click(ev){
 const b=ev.target.closest?.('[data-action]');if(!b)return;
 const a=b.dataset.action;
 if(a==='close'){this.dialog.close();return}
 if(a==='retry-map'){this.retryMap();return}
 if(a==='general-settings'){this.showOptions();return}
 if(a==='map-layers'){this.showLayers();return}
 if(a==='family-select'){this.showFamily();return}
 if(a==='family-all'){this.dialog.close();this.selected='';this.zone='';this.personFilter='all';this.render();this.resetNativeFocus();return}
 if(a==='reset-display'){this.mapTheme='';this.mapStyle='';this.mapZones=null;this.mapCluster=true;this.expanded=false;this.scheduleLayout(true);this.render();this.showOptions();return}
 if(a==='settings-expand'){this.expanded=!this.expanded;if(this.expanded)this.panelOpen=false;this.scheduleLayout(true);this.render();this.showOptions();return}
 if(a==='expand'){this.expanded=!this.expanded;if(this.expanded)this.panelOpen=false;this.scheduleLayout(true);this.render();return}
 if(a==='toggle-sheet'){if(Date.now()<(this._ignoreHandleClick||0))return;this.panelOpen=!this.panelOpen;this.render();return}
 if(a==='toggle-grouping'){this.toggleGrouping();return}
 if(a==='zoom-in'||a==='zoom-out'){this.zoomNative(a==='zoom-in'?'in':'out');return}
 if(a==='all'){this.selected='';this.zone='';this.personFilter='all';this.mapKey=null;this.render();this.resetNativeFocus();return}
 if(a.startsWith('theme:')){const v=a.slice(6);if(!['auto','light','dark'].includes(v))return;this.mapTheme=v;this.render();this.showOptions();return}
 if(a.startsWith('style:')||a==='zones'){if(a.startsWith('style:')){const v=a.slice(6);if(!['default','muted','natural','gray','colorful'].includes(v))return;this.mapStyle=v}else this.mapZones=(this.mapZones??this.c.show_zones)===false;this.render();this.showLayers();return}
 if(a.startsWith('tab:')){const next=a.slice(4);if(!['people','places','safety','history'].includes(next))return;if(next===this.tab){this.panelOpen=!this.panelOpen}else{this.tab=next;this.panelOpen=true;this.selected='';this.zone='';this.personFilter='all'}if(this.panelOpen&&this.expanded){this.expanded=false;this.scheduleLayout(true)}this.render();return}
 if(a.startsWith('people-filter:')){this.personFilter=a.slice(14);this.selected='';this.zone='';this.render();return}
 if(a.startsWith('alert-filter:')){this.alertFilter=a.slice(13);this.render();return}
 if(a.startsWith('zone:')){const id=a.slice(5);if(id.startsWith('zone.')&&this.h.states[id]){this.zone=id;this.selected='';this.render()}return}
 if(a.startsWith('hours:')){this.hours=Number(a.slice(6));this.render();return}
 if(a.startsWith('focus:')||a.startsWith('history:')){this.selected=a.split(':')[1];this.zone='';this.personFilter='all';if(a.startsWith('history:')){this.tab='history';this.panelOpen=true;this.expanded=false;this.scheduleLayout(true)}this.dialog.close();this.render();return}
 const [,id,j]=a.split(':');const p=this.list.find(x=>x.id===id);if(!p)return;
 if(a.startsWith('person:')){this.selected=p.id;this.zone='';this.render();this.showPerson(p)}
 if(a.startsWith('alert:')){const al=p.safety.alerts?.[Number(j)];if(al)this.showAlert(p,al)}
}
 modal(title,body,modalIcon='map'){this.dialog.innerHTML=`<div class="modal-head"><span class="logo">${icon(modalIcon)}</span><h3 id="modal-title">${e(title)}</h3><button data-action="close" aria-label="${e(dict[lang(this.h)].close)}" autofocus>${icon('close')}</button></div><div class="modal-body">${body}</div>`;if(!this.dialog.open)this.dialog.showModal()}
 showPerson(p){
 const t=dict[lang(this.h)],i=this.list.indexOf(p),a=p.person.attributes,b=battery(p),age=p.safety.location_age_minutes;
 const stat=(k,v,ico)=>`<div class="stat">${icon(ico)}<div class="caption">${e(k)}</div><strong>${e(v)}</strong></div>`;
 this.modal(p.person.attributes.friendly_name||p.id,`<div class="person">${avatar(p,i,this.h)}<span class="copy"><strong>${e(this.place(p,t))}</strong><span class="${this.statusClass(p)}">${e(this.status(p,t))}</span></span></div><div class="stats">${stat(t.battery,b==null?'—':b+'%','battery')}${stat(t.last,age==null?'—':Math.round(age)+' min','clock')}${stat(t.accuracy,a.gps_accuracy==null?'—':a.gps_accuracy+' m','crosshairs-gps')}${stat(t.nearby,p.safety.count==null?'—':p.safety.count,'shield-alert')}</div><button class="action" data-action="focus:${e(p.id)}">${icon('map-marker')}${e(t.zoom)}</button><button class="action secondary" data-action="history:${e(p.id)}">${icon('history')}${e(t.history)}</button>`)
}
 showAlert(p,a){const t=dict[lang(this.h)];let url='';try{const u=new URL(a.url);if(u.protocol==='https:'&&u.hostname==='earthquake.usgs.gov')url=u.href}catch{}this.modal(a.title,`<div class="caption">${e(p.person.attributes.friendly_name||p.id)}</div><div class="stats"><div class="stat"><div class="caption">${e(t.distance)}</div><strong>${e(a.distance_km)} km</strong></div><div class="stat"><div class="caption">${e(t.source)}</div><strong>${e(a.source)}</strong></div></div>${a.reported_at?`<p class="caption">${e(new Date(a.reported_at).toLocaleString())}</p>`:''}${url?`<a class="action" href="${e(url)}" target="_blank" rel="noopener noreferrer">${e(t.external)}</a>`:''}<p class="caption">${e(t.privacy)}</p>`)}
}
class Editor extends HTMLElement{
 constructor(){super();this.attachShadow({mode:'open'});this.c={};this.shadowRoot.addEventListener('change',ev=>{const b=ev.target,k=b.dataset.key;if(!k)return;let val=b.type==='checkbox'?b.checked:b.value;if(k==='bottom_clearance')val=bottomClearance(b.value);if(k==='member'){let ids=Array.isArray(this.c.members)?this.c.members:members(this.h).map(p=>p.id);val=b.checked?[...new Set([...ids,b.value])]:ids.filter(id=>id!==b.value);this.c={...this.c,members:val}}else this.c={...this.c,[k]:val};this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:this.c},bubbles:true,composed:true}));this.render()})}
 setConfig(c){this.c={...c};this.render()}
 set hass(h){this.h=h;this.render()}
 render(){const t=dict[lang(this.h)],list=members(this.h);const html=`<style>${css}${extraCSS}</style><div class="edit"><label>${e(t.name)}<input data-key="name" value="${e(this.c.name||'')}"></label><h4>${e(t.people)}</h4>${list.map(p=>`<label class="check"><input type="checkbox" data-key="member" value="${e(p.id)}" ${!Array.isArray(this.c.members)||this.c.members.includes(p.id)?'checked':''}>${e(p.person.attributes.friendly_name||p.id)}</label>`).join('')||e(t.setup)}<label>${e(t.theme)}<select data-key="theme">${['auto','light','dark'].map(v=>`<option value="${v}" ${(this.c.theme||'auto')===v?'selected':''}>${v}</option>`).join('')}</select></label><label>${e(t.style)}<select data-key="style">${['default','muted','natural','gray','colorful'].map(v=>`<option value="${v}" ${(this.c.style||'muted')===v?'selected':''}>${v}</option>`).join('')}</select></label><label>${e(t.footerSpace)}<input type="number" min="0" max="400" step="1" inputmode="numeric" data-key="bottom_clearance" value="${bottomClearance(this.c.bottom_clearance)}"><span class="caption">${e(t.footerHint)}</span></label><label class="check"><input type="checkbox" data-key="show_zones" ${this.c.show_zones!==false?'checked':''}>${e(t.zones)}</label></div>`;if(this._html!==html){this._html=html;this.shadowRoot.innerHTML=html}}
}
if(!customElements.get(TAG))customElements.define(TAG,Card);if(!customElements.get(EDITOR))customElements.define(EDITOR,Editor);window.customCards=window.customCards||[];if(!window.customCards.some(c=>c.type===TAG))window.customCards.push({type:TAG,name:'Family Map Pro',description:'Family location and nearby safety reports.',preview:true,documentationURL:'https://github.com/menokemo/family-map-pro'});
})();
