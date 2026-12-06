// Micro House with RUSPIN · interactive 3D — all text and project data live here.
// Edit this file to change wording, zones, markers, views or materials.
// Coordinates are model metres from the SketchUp file (as exported to GLB):
// x = across the lot (6.91 → 10.91, left → right seen from the street), y = height (ground 0, ground floor +0.30),
// z = depth (street edge of the lot at −1.28, back of the lot at −8.28).

export const PROJECT = {
  name: 'Micro House',
  full: 'Micro House with RUSPIN',
  sub: { en: 'RUSPIN prefab micro housing · Brebes, Central Java', id: 'Hunian mikro pracetak RUSPIN · Brebes, Jawa Tengah' },
  address: 'Brebes Regency, Central Java, Indonesia',
  author: 'Yafa Rakhi',
  course: { en: 'Real Estate · 5th semester', id: 'Real Estate · semester 5' },
  lecturer: 'Muhammad Ismail hasan, S.T., M.T., Ph.D.',
  // the 4 × 7 m lot and the house on it
  lot: { x0: 6.91, x1: 10.91, z0: -8.28, z1: -1.28 },
  body: { x0: 6.91, x1: 10.15, z0: -8.28, z1: -1.80 },
  levels: [
    { id: 1, name: { en: 'Ground floor', id: 'Lantai 1' }, short: 'Lt 1', floor: 0.30, label: '±0.00', cut: 1.70 },
    { id: 2, name: { en: 'Upper floor', id: 'Lantai 2' }, short: 'Lt 2', floor: 3.00, label: '+2.70', cut: 4.40 },
  ],
  roofTop: 6.43,
};

// Model file. On GitHub Pages keep it in assets/; the hosted preview points to its own copy.
export const MODELS = { house: 'assets/micro-house.glb' };

// The site plan (Denah Lokasi, 1:250), in site metres: X from the west boundary (0 → 62.5), Y from the north boundary (0 → 20.5).
// Lots 1–15 face south onto the 2.5 m access road, lots 16–30 face north onto it; Musholla and lots 31–32 (8 × 4 m) sit behind them.
// The modelled house stands on lot 2 (its SketchUp / D5 position). origin: where site (0, 0) falls in model metres.
// face: the side the front door looks to (S, N, E, W). mirror: the house flipped left–right, so its side stair changes side.
// Lots 19 | 18 and 17 | 16 are mirrored pairs: both stairs meet at a shared party wall in the middle of each pair,
// so no stair opens straight onto the 1 m or 1.5 m path. Lots 31 and 32 (8 × 4 m) face the 1.5 m path, front on the
// 4 m side as drawn on the plan; the house (7 m deep) leaves 1 m at the back. hx: where the house starts along X.
const ROW1 = Array.from({ length: 15 }, (_, i) => ({ n: i + 1, x: 2.5 + 4 * i, y: 0, w: 4, d: 7, face: 'S', house: true }));
const ROW2X = { 30: 0, 29: 4, 28: 8, 27: 12, 26: 16, 25: 20, 24: 24, 23: 28, 22: 32, 21: 36, 20: 40, 19: 45, 18: 49, 17: 54.5, 16: 58.5 };
const MIRROR = new Set([19, 17]);
const ROW2 = Object.entries(ROW2X).map(([n, x]) => ({ n: +n, x, y: 9.5, w: 4, d: 7, face: 'N', house: true, mirror: MIRROR.has(+n) }));
export const SITEPLAN = {
  origin: { x: 0.41, z: -8.28 },
  size: [62.5, 20.5],
  main: 2,
  lots: [...ROW1, ...ROW2,
    { n: 32, x: 45, y: 16.5, w: 8, d: 4, face: 'E', house: true, hx: 46 },
    { n: 31, x: 54.5, y: 16.5, w: 8, d: 4, face: 'W', house: true, hx: 54.5, mirror: true }],
  // party walls between the stairs of each mirrored pair: X, and Y from the front of the stair to the back of the lot
  partyWalls: [{ x: 49, y0: 10.44, y1: 16.5 }, { x: 58.5, y0: 10.44, y1: 16.5 }],
  // the Musholla is not in the model: built here as indicative massing (single storey, entrance off the 1 m path, mihrab wall to the west)
  musholla: { x: 36, y: 16.5, w: 8, d: 4 },
  taman: { x: 0, y: 0, w: 2.5, d: 7 },
  road: { y: 7, d: 2.5 },
  psu: { x: 0, y: 16.5, w: 36, d: 4 },
  gaps: [{ x: 44, w: 1 }, { x: 53, w: 1.5 }],
  dimsX: [36, 8, 1, 8, 1.5, 8],
  dimsY: [7, 2.5, 7, 4],
  d5pitch: 4.031,   // house spacing in the D5 project, used only to move the D5 interior cameras onto this house
};

// D5 → model coordinates, read from the D5 project (model placement and zero point coincide).
// model x = D5 y/100 · model y = D5 z/100 · model z = −D5 x/100
export const D5MAP = { x: 0, y: 0, z: 0, aspect: 2560 / 1747 };

// Every saved D5 scene: position (cm), yaw / pitch (degrees), horizontal FOV, two-point-perspective shift,
// view-plane scale and camera clip (m, D5 cuts away whatever is nearer, here the row across the road).
// dx: the D5 interiors and sections were taken in the identical house on lot 1; dx moves them onto lot 2.
export const VIEWS = [
  { n: 1, d5: [-494.5, 1037.5, 272.2, -0.63, 0, 91.65, -0.0038, 1, 3.689], dx: 0, name: { en: 'Street front', id: 'Tampak jalan' } },
  { n: 2, d5: [-659.1, 1228.9, 394.7, 0.06, 0, 91.65, -0.0014, 1, 5.5], dx: 0, img: 'street', full: true, name: { en: 'The row from the street', id: 'Deretan rumah dari jalan' } },
  { n: 3, d5: [-2258.5, 1309.6, 289.6, -1.42, 0, 30.96, 0.0373, 3.7167, 21.764], dx: 0, name: { en: 'Façade, long lens', id: 'Fasad, lensa panjang' } },
  { n: 4, d5: [-1387.0, 888.6, 219.6, -1.25, 0, 36.24, 0.0433, 3.1449, 13.28], dx: 0, name: { en: 'Façade and side stair', id: 'Fasad dan tangga samping' } },
  { n: 5, d5: [285.9, 303.4, 130.7, 66.1, 0, 110.39, 0.097, 1], dx: 1, name: { en: 'Living room', id: 'Ruang keluarga' } },
  { n: 6, d5: [817.0, 439.1, 150.7, 145.81, 0, 110.39, 0.0482, 1], dx: 1, name: { en: 'Kitchen', id: 'Dapur' } },
  { n: 7, d5: [572.0, 302.5, 415.7, 52.46, 0, 110.39, 0.0548, 1], dx: 1, name: { en: 'Master bedroom', id: 'Kamar tidur utama' } },
  { n: 8, d5: [215.1, 314.8, 413.2, 47.73, 0, 110.39, 0.0822, 1], dx: 1, name: { en: 'Bedroom, bunk bed', id: 'Kamar tidur, ranjang susun' } },
  { n: 9, section: true, d5: [519.3, -415.1, 331.5, 88.32, 0, 71.51, 0.0466, 1.9981, 7.5], dx: 1, name: { en: 'Section A–A′', id: 'Potongan A–A′' } },
  { n: 10, section: true, d5: [-500.7, 439.6, 335.2, 0.76, 0, 71.51, 0.0447, 1.9981, 7.5], dx: 1, name: { en: 'Section C–C′', id: 'Potongan C–C′' } },
  { n: 11, section: true, d5: [492.9, 1280.7, 331.5, -88.48, 0, 71.51, 0.0429, 1.9981, 7.5], dx: 1, name: { en: 'Section B–B′', id: 'Potongan B–B′' } },
];

// Interior lights of the D5 project (model metres, on this house):
// rect: [x, y, z, width, depth, intensity] facing down; spot: [x, y, z] downlights drawn as glowing discs.
export const LIGHTS = {
  rect: [[8.42, 2.69, -3.33, 2.62, 1.97, 2.2], [9.08, 2.69, -6.37, 1.0, 1.0, 2.6], [8.3, 5.62, -6.7, 2.4, 2.4, 1.6], [10.58, 3.26, -4.77, 0.6, 6.6, 2.4]],
  spot: [[9.17, 2.695, -6.56], [8.5, 2.695, -3.33], [7.92, 5.69, -6.47], [9.2, 5.69, -7.33], [7.91, 5.69, -3.68], [7.6, 2.695, -7.27]],
};

// UI strings
export const UI = {
  en: {
    loading: 'Loading the house model', ready: 'Ready',
    analysis: 'Analysis', layers: 'Layers',
    tSummary: 'Summary', tElement: 'Element',
    v3d: 'Orbit', vPlan: 'Plan', vWalk: 'Walk', vLabels: 'Labels', vReset: 'Reset view', vFull: 'Full screen',
    lZones: 'Zones on the floor', lShadows: 'Sun shadows', lGlow: 'Light glow', lRow: 'Other buildings on the site', lAO: 'Ambient occlusion', lLights: 'Interior lights', quality: 'Image quality', hi: 'High', fast: 'Fast',
    walkHint: 'Drag to look · W A S D or arrows to move · double-click the ground to walk there · the stair takes you up',
    planHint: 'Plan cut 1.40 m above the floor. Zones are planning areas drawn over the model.',
    pick: 'Pick a numbered marker in the model, or a zone in the Analysis panel.',
    flyTo: 'Fly to', isolate: 'Isolate', showAll: 'Show all', measured: 'measured from the 3D model',
    matchView: 'Go to this view', close: 'Close', exactCam: 'Exact D5 camera', d5preview: 'D5 viewport preview', boardImg: 'From the presentation board',
    langBtn: 'ID', area: 'Area', share: 'Share of floor',
    whole: 'Whole', exploded: 'Exploded', plan: 'Plan', views: 'D5 views', vExplode: 'Explode',
    explodeHint: 'The house taken apart: ground, ground floor, upper floor on its Bondek slab, Bondek roof, and the side stair slid out.',
    tris: 'triangles drawn in real time',
    insp: 'Inspector', walkIn: 'Walk around', zonesN: 'zones', lot: 'lot', lotSize: 'lot size', footprint: 'footprint', floors: 'floors', height: 'ground to roof', designBy: 'Design', course: 'Course', lect: 'Lecturer',
    concept: 'Concept · RUSPIN & climate', zoning: 'Zoning & program', site: 'Site plan · 32 lots', overview: 'Overview', size: 'Size', extents: 'Group extents', level: 'Level',
    siteNote: 'From the site plan (Denah Lokasi, scale 1:250).', openPlan: 'Open site plan',
    tagRoof: 'Roof · Bondek deck', tagUp: 'Upper floor · +2.70', tagGround: 'Ground floor · ±0.00', tagSite: 'Lot · 4 × 7 m', tagStair: 'Side stair · perforated metal',
    cut: 'Cut', cutH: 'Cut height', cutPos: 'Cut line', fromFloor: 'above the floor', fromLeft: 'from the left wall',
    cutHint: 'Drag the slider to move the cut. Press the same button again to close the house.',
    sitePlan: 'Site plan', showSite: 'Show the site plan in 3D', thisHouse: 'this house', taman: 'Garden', musholla: 'Musholla', massing: 'indicative massing', path: 'path', psu: 'Open space (PSU)', road: 'Access road 2.5 m',
    siteHint: 'Site plan (Denah Lokasi): 32 lots on 62.5 × 20.5 m. The modelled house is on lot 2; the other houses are copies of its shell, turned to their road or path (19 | 18 and 17 | 16 mirrored, stairs behind a party wall). The Musholla is indicative massing.',
    toTalok: 'to Talok', toKarang: 'to Karang Tuang',
  },
  id: {
    loading: 'Memuat model rumah', ready: 'Siap',
    analysis: 'Analisis', layers: 'Layer',
    tSummary: 'Ringkasan', tElement: 'Elemen',
    v3d: 'Orbit', vPlan: 'Denah', vWalk: 'Jelajah', vLabels: 'Label', vReset: 'Atur ulang', vFull: 'Layar penuh',
    lZones: 'Zona di lantai', lShadows: 'Bayangan matahari', lGlow: 'Pendar cahaya', lRow: 'Bangunan lain di siteplan', lAO: 'Oklusi ambien', lLights: 'Lampu interior', quality: 'Kualitas gambar', hi: 'Tinggi', fast: 'Cepat',
    walkHint: 'Seret untuk melihat · W A S D atau panah untuk bergerak · klik ganda tanah untuk berjalan · tangga membawa Anda naik',
    planHint: 'Denah dipotong 1,40 m di atas lantai. Zona adalah area perencanaan yang digambar di atas model.',
    pick: 'Pilih penanda bernomor pada model, atau zona di panel Analisis.',
    flyTo: 'Terbang ke', isolate: 'Isolasi', showAll: 'Tampilkan semua', measured: 'diukur dari model 3D',
    matchView: 'Ke sudut pandang ini', close: 'Tutup', exactCam: 'Kamera D5 persis', d5preview: 'Pratinjau viewport D5', boardImg: 'Dari papan presentasi',
    langBtn: 'EN', area: 'Luas', share: 'Porsi lantai',
    whole: 'Utuh', exploded: 'Diurai', plan: 'Denah', views: 'Sudut D5', vExplode: 'Urai',
    explodeHint: 'Rumah diurai: tanah, lantai 1, lantai 2 di atas pelat Bondek, atap Bondek, dan tangga samping digeser keluar.',
    tris: 'segitiga dirender real-time',
    insp: 'Inspeksi', walkIn: 'Jelajah sekitar', zonesN: 'zona', lot: 'kavling', lotSize: 'ukuran kavling', footprint: 'tapak bangunan', floors: 'lantai', height: 'tanah ke atap', designBy: 'Desain', course: 'Mata kuliah', lect: 'Dosen',
    concept: 'Konsep · RUSPIN & iklim', zoning: 'Zonasi & program', site: 'Siteplan · 32 kavling', overview: 'Ikhtisar', size: 'Ukuran', extents: 'Batas kelompok', level: 'Lantai',
    siteNote: 'Dari siteplan (Denah Lokasi, skala 1:250).', openPlan: 'Buka siteplan',
    tagRoof: 'Atap · dek Bondek', tagUp: 'Lantai 2 · +2,70', tagGround: 'Lantai 1 · ±0,00', tagSite: 'Kavling · 4 × 7 m', tagStair: 'Tangga samping · pelat berlubang',
    cut: 'Potong', cutH: 'Tinggi potong', cutPos: 'Garis potong', fromFloor: 'di atas lantai', fromLeft: 'dari dinding kiri',
    cutHint: 'Geser slider untuk memindah potongan. Tekan tombol yang sama lagi untuk menutup rumah.',
    sitePlan: 'Siteplan', showSite: 'Lihat siteplan 3D', thisHouse: 'rumah ini', taman: 'Taman', musholla: 'Musholla', massing: 'massa indikatif', path: 'jalan setapak', psu: 'Ruang terbuka (PSU)', road: 'Jalan lingkungan 2,5 m',
    siteHint: 'Siteplan (Denah Lokasi): 32 kavling di lahan 62,5 × 20,5 m. Rumah yang dimodelkan ada di kavling 2; rumah lain adalah salinan cangkangnya, menghadap jalan atau jalan setapaknya (19 | 18 dan 17 | 16 dicerminkan, tangga dibatasi dinding sekat). Musholla berupa massa indikatif.',
    toTalok: 'ke Talok', toKarang: 'ke Karang Tuang',
  },
};

export const BRIEF = {
  background: {
    en: 'A real estate assignment: a small-scale micro housing unit designed with the RUSPIN prefabricated material system, which is based on standardized modular dimensions.',
    id: 'Tugas real estate: unit hunian mikro berskala kecil yang dirancang dengan sistem material pracetak RUSPIN, berbasis dimensi modular yang terstandar.',
  },
  goal: {
    en: 'A two-storey house that makes the most of natural light and cross-ventilation, so it stays comfortable and healthy despite its compact size.',
    id: 'Rumah dua lantai yang memaksimalkan cahaya alami dan ventilasi silang, sehingga tetap nyaman dan sehat meski berukuran ringkas.',
  },
  inspiration: {
    en: 'RUSPIN is a precast construction system of lightweight reinforced-concrete panels and small columns. Three of its qualities make it suited to economical mass housing; the fourth keyword is how the house uses light and air.',
    id: 'RUSPIN adalah sistem konstruksi pracetak berupa panel beton bertulang ringan dan kolom praktis. Tiga karakternya cocok untuk hunian massal yang ekonomis; kata kunci keempat adalah cara rumah memakai cahaya dan udara.',
  },
};

// act: 'ex' opens the exploded view, hot: flies to a marker, view: a D5 scene
export const PILLARS = [
  { id: 'make', name: { en: 'Manufacturing & assembly', id: 'Manufaktur & perakitan' }, act: 'ex',
    text: { en: 'Structural parts are made to a standard in a factory (off-site), which cuts waste and keeps quality under control.', id: 'Komponen struktur diproduksi terstandar di pabrik (off-site), meminimalkan waste dan menjamin kontrol kualitas.' } },
  { id: 'rapid', name: { en: 'Rapid deployment', id: 'Pemasangan cepat' }, view: 2,
    text: { en: 'Installing the parts on site is quick, which shortens construction time considerably.', id: 'Pemasangan di lokasi (on-site) dapat dilakukan dengan cepat, mengurangi waktu konstruksi secara substansial.' } },
  { id: 'seismic', name: { en: 'Seismic resilience', id: 'Ketahanan gempa' }, hot: 'ruspin',
    text: { en: 'Panel-to-column joints are designed to carry lateral loads, so the system suits earthquake-prone areas.', id: 'Sambungan panel dan kolom dirancang untuk kinerja optimal terhadap beban lateral, andal di wilayah rawan gempa.' } },
  { id: 'air', name: { en: 'Light & cross-ventilation', id: 'Cahaya & ventilasi silang' }, view: 9,
    text: { en: 'Openings are placed for daylight and cross air flow: less artificial lighting, better thermal comfort.', id: 'Bukaan diatur untuk cahaya alami dan sirkulasi udara silang: hemat lampu, kenyamanan termal lebih baik.' } },
];

// Site plan figures (Denah Lokasi).
export const SITE = [
  { v: '1.137 m²', k: { en: 'total land', id: 'total luas lahan' } },
  { v: '904 m²', k: { en: 'effective lot area', id: 'luas kavling efektif' } },
  { v: '233 m²', k: { en: 'public area (PSU)', id: 'luas PSU' } },
  { v: '32', k: { en: 'lots', id: 'jumlah kavling' } },
  { v: '62,5 × 20,5 m', k: { en: 'site', id: 'lahan' } },
  { v: '2,5 m', k: { en: 'access road', id: 'jalan lingkungan' } },
];

// Materials as set in D5 (RENDER RUSTOD/asset/d5a/…/info.json), matched by the SketchUp material name.
// rough, metal, spec (D5 specular) and emissive are D5's own values; glass = D5 glass opacity (1 = fully clear).
// Where D5 swapped a SketchUp material for one of its own library materials, the D5 name is given in d5.
// First match wins. Added on top of D5's values for the web view (where a value differs from D5, d5 still names the source):
// cc/ccr clearcoat (lacquer, glaze), sheen (cloth), bump (relief from the material's own texture), rv (roughness following
// that texture), tex: 'stucco' | 'concrete' | 'grain' (surface detail drawn in the shader in house coordinates, see app.js).
export const LOOK = [
  { m: ['[Color A07]'], d5: 'Hexagon Perforated Aluminum Plate', color: '#80848a', rough: 0.32, metal: 0.92, perforated: true, tex: 'grain', group: 'metal' },
  { m: ['Steel_Grating'], d5: 'Steel grating (balcony)', color: '#9a9ea3', rough: 0.4, metal: 0.9, tex: 'grain', group: 'metal' },
  { m: ['[Steel Brushed Stainless]'], d5: 'Brushed Aluminum Alloy', color: '#c0c4c9', rough: 0.28, metal: 1, tex: 'grain', group: 'metal' },
  { m: ['[Metal Corrugated Shiny]'], d5: 'Frosted Silver (Bondek roof deck)', color: '#c9cdd1', rough: 0.42, metal: 1, bump: 3, tex: 'grain', group: 'metal' },
  { m: ['[Metal Silver]'], d5: '[Metal Silver]', color: '#d9dadc', rough: 0.36, spec: 0.3, tex: 'grain', group: 'metal' },
  { m: ['[0128_White]'], d5: 'White Smooth Concrete', color: '#f2f1ee', rough: 0.6, spec: 0.5, tex: 'concrete', group: 'concrete' },
  { m: ['none'], exact: true, d5: '[Cladding_Stucco_White] · [Tile Limestone Large] on the façade band', color: '#f4f3f1', rough: 0.4, spec: 0.3, tex: 'stucco', tiles: true, cc: 1, ccr: 0.03, group: 'wall' },
  { m: ['[Color M05]'], d5: '[Color M05] · roughness 0.23', rough: 0.23, spec: 0.3, cc: 0.5, ccr: 0.08, bump: 0.12, rv: 0.6, group: 'floor' },
  { m: ['[Color I05]'], d5: '[Color I05] · roughness 0.14', rough: 0.14, spec: 0.3, bump: 0.3, rv: 0.3, group: 'hdpe' },
  { m: ['[Color I04]'], d5: '[Color I04] · roughness 0.2', rough: 0.2, spec: 0.3, bump: 0.3, rv: 0.3, group: 'hdpe' },
  { m: ['[Color F07]'], d5: '[Color F07]', rough: 0.4, spec: 0.3, bump: 0.3, rv: 0.3, group: 'hdpe' },
  { m: ['AICA AS-14156'], d5: 'AICA AS-14156-CY31 Natural Firm Oak · roughness 0.22', rough: 0.3, spec: 0.45, cc: 0.6, ccr: 0.12, bump: 0.8, rv: 0.5, group: 'wood' },
  { m: ['AICA AS-13007'], d5: 'AICA AS-13007-CN74 Smoky Gray · roughness 0.11', rough: 0.14, spec: 0.3, cc: 0.6, ccr: 0.06, bump: 0.3, rv: 0.3, group: 'door' },
  { m: ['MADERA CLARA'], d5: 'MADERA CLARA (wood)', rough: 0.4, cc: 0.35, ccr: 0.15, bump: 0.6, rv: 0.4, group: 'wood' },
  { m: ['[Suede Dark Gray]', 'Camurça', 'Lençol', 'bed cover', 'Cama', '*13'], d5: 'upholstery and bedding', rough: 0.85, sheen: 0.55, bump: 0.8, group: 'other' },
  { m: ['[Color_009]'], d5: '[Color_009] · roughness 0.14, specular 0.75', color: '#050505', rough: 0.14, spec: 0.75, cc: 0.8, ccr: 0.04, group: 'other' },
  { m: ['[White]'], d5: '[White] · roughness 0.2', rough: 0.2, spec: 0.23, cc: 0.3, ccr: 0.08, group: 'other' },
  { m: ['[Mirror 02]'], d5: '[Mirror 02]', color: '#ffffff', rough: 0.02, metal: 1, group: 'metal' },
  { m: ['[Translucent Glass Gray]'], d5: '[Translucent Glass Gray] · opacity 0.92', color: '#ffffff', rough: 0.0, glass: 0.92, spec: 0.4, group: 'glass' },
  { m: ['Sky_Reflection'], d5: '[Translucent_Glass_Sky_Reflection] · opacity 0.17', color: '#e8eef4', rough: 0.0, glass: 0.6, group: 'glass' },
  { m: ['[Grass Dark Green]'], d5: '[Grass Dark Green]', rough: 0.95, bump: 1.5, group: 'green' },
  { m: ['[Color_F16]', '[Color_E16]'], d5: 'planter shrubs', rough: 0.8, group: 'green' },
  { m: ['[Groundcover River Rock'], d5: 'Accumulated Gravel', rough: 1, spec: 0.01, bump: 2.5, group: 'ground' },
];
export const LOOK_DEFAULT = { rough: 0.4, metal: 0, spec: 0.3 };   // D5's value on every other SketchUp colour

// Material families shown as chips on markers; clicking one highlights it in the model.
export const MATS = [
  { id: 'concrete', name: { en: 'RUSPIN precast concrete', id: 'Beton pracetak RUSPIN' }, css: 'radial-gradient(circle at 30% 30%,#ffffff,#e7e6e2 60%,#cfcdc8)' },
  { id: 'wall', name: { en: 'Stucco walls & façade tiles', id: 'Dinding stucco & keramik fasad' }, css: 'linear-gradient(90deg,#f4f3f1 0 45%,#d9d9d9 45% 48%,#f4f3f1 48% 95%,#d9d9d9 95%)' },
  { id: 'metal', name: { en: 'Bondek & perforated metal', id: 'Bondek & pelat berlubang' }, css: 'repeating-linear-gradient(90deg,#9ca1a6 0 3px,#e3e5e7 3px 7px)' },
  { id: 'floor', name: { en: 'Polished concrete floor', id: 'Lantai beton poles' }, css: 'radial-gradient(circle at 30% 30%,#e9e6e1,#cfcac2 70%)' },
  { id: 'wood', name: { en: 'Natural oak laminate', id: 'Laminasi oak natural' }, css: 'linear-gradient(100deg,#e9c99a,#d9ad73 50%,#e7c491)' },
  { id: 'hdpe', name: { en: 'HDPE furniture', id: 'Furnitur HDPE' }, css: 'radial-gradient(circle at 30% 30%,#4d6bff,#1736c9 60%,#0e2499)' },
  { id: 'glass', name: { en: 'Clear glass', id: 'Kaca bening' }, css: 'linear-gradient(135deg,rgba(230,240,250,.9),rgba(160,185,215,.6) 50%,rgba(240,246,252,.9))' },
];

// Zones: planning rectangles drawn over the model, per level. r: one or more [x0, x1, z0, z1]. Areas come from these.
// kind follows the zoning board: private, semi-private, service.
export const KINDS = {
  priv: { color: '#1d2b8f', name: { en: 'Private', id: 'Privat' } },
  semi: { color: '#8a96ff', name: { en: 'Semi-private', id: 'Semi privat' } },
  serv: { color: '#e3a33b', name: { en: 'Service', id: 'Servis' } },
};
export const ZONES = [
  { id: 'living', level: 1, kind: 'semi', r: [[7.01, 10.05, -4.98, -1.90]], groups: ['lt1_int', 'lt1_walls'], hot: 'living',
    name: { en: 'Living ±0.00', id: 'Ruang keluarga ±0.00' },
    text: { en: 'The front room: a long oak bench along the wall, the TV, a round table and full-height shelves, lit by the low street window.', id: 'Ruang depan: bangku oak panjang di sepanjang dinding, TV, meja bundar, dan rak setinggi dinding, diterangi jendela rendah ke jalan.' } },
  { id: 'kitchen', level: 1, kind: 'serv', approx: true, r: [[8.24, 10.05, -8.18, -4.98], [7.01, 8.24, -6.09, -4.98]], groups: ['lt1_int', 'lt1_walls'], hot: 'kitchen',
    name: { en: 'Kitchen ±0.00', id: 'Dapur ±0.00' },
    text: { en: 'Counter with sink and stove along the back wall, the washing machine beside the stair wall, and a back door to the side space.', id: 'Meja dapur dengan bak cuci dan kompor di dinding belakang, mesin cuci di samping dinding tangga, dan pintu belakang ke ruang samping.' } },
  { id: 'bath', level: 1, kind: 'priv', r: [[7.01, 8.09, -8.18, -6.24]], groups: ['lt1_walls'], hot: 'bath',
    name: { en: 'Bathroom −0.10', id: 'Kamar mandi −0.10' },
    text: { en: 'A compact bathroom in the back corner, set 10 cm below the floor.', id: 'Kamar mandi ringkas di sudut belakang, 10 cm lebih rendah dari lantai.' } },
  { id: 'side', level: 1, kind: 'semi', r: [[10.15, 10.91, -8.28, -1.80]], groups: ['stair'], hot: 'stair',
    name: { en: 'Transition stair & open side', id: 'Tangga transisi & ruang samping' },
    text: { en: 'The open strip beside the house: entrance, outdoor stair and the house\'s "lungs" for light and air.', id: 'Lajur terbuka di sisi rumah: pintu masuk, tangga luar, dan "paru-paru" rumah untuk cahaya dan udara.' } },
  { id: 'master', level: 2, kind: 'priv', approx: true, r: [[7.01, 10.05, -8.18, -6.38], [7.01, 8.93, -6.38, -4.98]], groups: ['lt2_int', 'lt2_walls'], hot: 'master',
    name: { en: 'Master bedroom +2.70', id: 'Kamar tidur utama +2.70' },
    text: { en: 'The back room upstairs: a double bed and wardrobe, with glass doors to the balcony.', id: 'Ruang belakang di lantai 2: ranjang ganda dan lemari, dengan pintu kaca ke balkon.' } },
  { id: 'bedroom', level: 2, kind: 'priv', r: [[7.01, 8.93, -4.98, -1.90]], groups: ['lt2_int', 'lt2_walls'], hot: 'bedroom',
    name: { en: 'Bedroom +2.70', id: 'Kamar tidur +2.70' },
    text: { en: 'The front room upstairs with a bunk bed and the street window.', id: 'Ruang depan lantai 2 dengan ranjang susun dan jendela ke jalan.' } },
  { id: 'hall', level: 2, kind: 'semi', approx: true, r: [[9.03, 10.05, -6.28, -1.90], [10.15, 10.91, -3.22, -2.22]], groups: ['lt2_walls', 'stair'], hot: 'hall',
    name: { en: 'Landing & hall', id: 'Bordes & selasar' },
    text: { en: 'The stair arrives at the front; a short hall leads to both bedrooms.', id: 'Tangga tiba di depan; selasar pendek menuju kedua kamar tidur.' } },
  { id: 'balcony', level: 2, kind: 'priv', r: [[10.15, 10.91, -8.16, -5.41]], groups: ['stair'], hot: 'balcony',
    name: { en: 'Balcony +2.50', id: 'Balkon +2.50' },
    text: { en: 'A grated balcony off the master bedroom, over the side space.', id: 'Balkon berlantai grating dari kamar tidur utama, di atas ruang samping.' } },
];

// Numbered markers. view: the D5 scene that shows it best. level: shown in that floor's plan.
// inside: shown only when the camera is in the house or a section view has opened it.
export const HOTS = [
  { id: 'facade', p: [7.55, 4.7, -1.38], zone: null, groups: ['lt2_walls', 'lt1_walls'], view: 2,
    name: { en: 'Street façade', id: 'Fasad jalan' },
    text: { en: 'A plain white box with one upper window and a tiled band at the floor line; the ground floor shows only a low ribbon window.', id: 'Kotak putih sederhana dengan satu jendela atas dan band keramik di garis lantai; lantai 1 hanya menampakkan jendela pita rendah.' },
    dims: '3.24 m wide', mats: ['wall', 'glass'] },
  { id: 'lowwin', p: [8.53, 0.45, -1.7], zone: 'living', groups: ['lt1_walls'], view: 1,
    name: { en: 'Low privacy window', id: 'Jendela privasi rendah' },
    text: { en: 'Set far below normal eye level, so neither you nor people outside see in or out, while sunlight still enters freely.', id: 'Terletak jauh di bawah ketinggian mata normal, sehingga privasi terjaga dari luar, sementara cahaya matahari tetap masuk leluasa.' },
    dims: '2.40 × 0.30 m', mats: ['glass'] },
  { id: 'ruspin', p: [7.0, 2.85, -5.0], zone: null, groups: ['lt1_struct', 'lt2_struct'], view: 9,
    name: { en: 'RUSPIN panels & columns', id: 'Panel & kolom RUSPIN' },
    text: { en: 'Precast lightweight reinforced-concrete panels (the model\'s "RUSPIN 135 × 30" units) stacked between small columns form the sill beams, ring beams and wall frame.', id: 'Panel beton bertulang ringan pracetak (unit "RUSPIN 135 × 30" di model) disusun di antara kolom praktis membentuk sloof, ring balok, dan rangka dinding.' },
    dims: '1.35 × 0.30 × 0.10 m (panel)', mats: ['concrete'] },
  { id: 'slab', p: [10.12, 2.85, -4.3], zone: null, groups: ['lt2_slab'], view: 10,
    name: { en: 'Bondek floor plate', id: 'Pelat lantai Bondek' },
    text: { en: 'Bondek, a light steel deck that is both permanent formwork and positive reinforcement, carries the upper floor. Economical and quick, it matches the RUSPIN system.', id: 'Bondek, dek baja ringan yang sekaligus bekisting permanen dan tulangan positif, memikul lantai 2. Ekonomis dan cepat, selaras dengan sistem RUSPIN.' },
    dims: '+2.70 · 0.30 m', mats: ['concrete', 'floor'] },
  { id: 'roof', p: [8.7, 6.2, -5.0], zone: null, groups: ['roof'], view: 3,
    name: { en: 'Bondek roof', id: 'Atap Bondek' },
    text: { en: 'The roof uses the same corrugated Bondek deck (940 × 6000 × 1 mm sheets in the model), behind a parapet that keeps the street façade a clean box.', id: 'Atap memakai dek Bondek bergelombang yang sama (lembar 940 × 6000 × 1 mm di model), di balik parapet sehingga fasad tetap berupa kotak bersih.' },
    dims: '+6.13 m top', mats: ['metal'] },
  { id: 'stair', p: [10.53, 1.6, -5.0], zone: 'side', groups: ['stair'], view: 4, level: 1,
    name: { en: 'Perforated metal stair', id: 'Tangga pelat berlubang' },
    text: { en: 'The holes in the treads keep air moving through the side space and let rain fall straight through to soak back into the ground, reducing surface run-off.', id: 'Lubang pada anak tangga menjaga aliran udara di ruang samping dan membiarkan air hujan jatuh langsung meresap ke tanah, mengurangi run-off permukaan.' },
    mats: ['metal'] },
  { id: 'side', p: [10.53, 0.5, -2.5], zone: 'side', groups: ['stair'], view: 1, level: 1,
    name: { en: 'Open side space', id: 'Ruang terbuka samping' },
    text: { en: 'The "lungs" of the house: a constant air path that keeps the rooms from getting stuffy and a source of daylight. The front door opens onto it.', id: '"Paru-paru" rumah: sirkulasi udara konstan sehingga ruang tidak pengap, sekaligus sumber cahaya alami. Pintu depan membuka ke sini.' } },
  { id: 'living', inside: true, p: [8.2, 0.9, -3.4], zone: 'living', groups: ['lt1_int'], view: 5, level: 1,
    name: { en: 'Living room', id: 'Ruang keluarga' },
    text: { en: 'A built-in oak bench with a dark cushion, a round table, the TV, oak shelving and blue and green HDPE units.', id: 'Bangku oak built-in berbantal gelap, meja bundar, TV, rak oak, serta unit HDPE biru dan hijau.' },
    mats: ['wood', 'hdpe', 'floor'] },
  { id: 'kitchen', inside: true, p: [9.2, 1.1, -7.4], zone: 'kitchen', groups: ['lt1_int'], view: 6, level: 1,
    name: { en: 'Kitchen', id: 'Dapur' },
    text: { en: 'Counter with sink and stove along the back wall, a window to the side space, and the washing machine by the stair wall.', id: 'Meja dapur dengan bak cuci dan kompor di dinding belakang, jendela ke ruang samping, dan mesin cuci di dekat dinding tangga.' },
    mats: ['floor'] },
  { id: 'bath', inside: true, p: [7.55, 1.0, -7.2], zone: 'bath', groups: ['lt1_walls'], view: 9, level: 1,
    name: { en: 'Bathroom', id: 'Kamar mandi' },
    text: { en: 'A toilet room of 1.08 × 1.94 m in the back corner, behind a smoky-grey laminate door.', id: 'Kamar mandi 1,08 × 1,94 m di sudut belakang, di balik pintu laminasi abu-abu.' },
    dims: '1.08 × 1.94 m', mats: ['wall'] },
  { id: 'master', inside: true, p: [7.9, 3.6, -7.0], zone: 'master', groups: ['lt2_int'], view: 7, level: 2,
    name: { en: 'Master bedroom', id: 'Kamar tidur utama' },
    text: { en: 'A double bed and an oak wardrobe with a mirror; glass doors open to the balcony.', id: 'Ranjang ganda dan lemari oak bercermin; pintu kaca membuka ke balkon.' },
    mats: ['wood', 'glass'] },
  { id: 'bedroom', inside: true, p: [7.7, 3.9, -3.9], zone: 'bedroom', groups: ['lt2_int'], view: 8, level: 2,
    name: { en: 'Bedroom', id: 'Kamar tidur' },
    text: { en: 'A wooden bunk bed sleeps two in the front room.', id: 'Ranjang susun kayu untuk dua orang di ruang depan.' },
    mats: ['wood'] },
  { id: 'hall', inside: true, p: [9.55, 3.6, -3.5], zone: 'hall', groups: ['lt2_walls'], view: 10, level: 2,
    name: { en: 'Upper landing', id: 'Bordes atas' },
    text: { en: 'Where the side stair arrives, at the front of the house.', id: 'Tempat tangga samping tiba, di sisi depan rumah.' } },
  { id: 'balcony', p: [10.53, 3.3, -6.8], zone: 'balcony', groups: ['stair'], view: 11, level: 2,
    name: { en: 'Balcony', id: 'Balkon' },
    text: { en: 'Steel grating over the side space: it lets light and rain pass to the ground below.', id: 'Grating baja di atas ruang samping: cahaya dan hujan tetap tembus ke tanah di bawahnya.' },
    mats: ['metal'] },
];

// The card at the bottom
export const CARD = {
  n: { en: 'Lot 28 m² · Brebes', id: 'Kavling 28 m² · Brebes' },
  t: { en: 'Micro House with RUSPIN', id: 'Micro House dengan RUSPIN' },
  why: { en: 'A two-storey micro house on a 4 × 7 m lot, built from RUSPIN precast panels with Bondek floor and roof, opened up to daylight and cross-ventilation.', id: 'Rumah mikro dua lantai di kavling 4 × 7 m, dibangun dari panel pracetak RUSPIN dengan lantai dan atap Bondek, terbuka untuk cahaya alami dan ventilasi silang.' },
  view: 2,
};

// 3D cuts: each floor cut 1.40 m above its floor (as the plans), and sections A–A′ and B–B′ along the house
// at the planes of D5 scenes 9 and 11. keep: which side of a section stays (+1 east of the line, −1 west).
export const CUTS = [
  { id: 'lt1', label: 'Lt 1', axis: 'y', at: 1.70, min: 0.55, max: 2.66, floor: 0.30 },
  { id: 'lt2', label: 'Lt 2', axis: 'y', at: 4.40, min: 3.25, max: 5.36, floor: 3.00 },
  { id: 'A', label: 'A–A′', axis: 'x', keep: 1, at: 7.38, min: 7.02, max: 10.1, view: 9 },
  { id: 'B', label: 'B–B′', axis: 'x', keep: -1, at: 9.34, min: 7.02, max: 10.1, view: 11 },
];
