// Optik Seis Gajahmada · interactive 3D: all text and project data live here.
// Edit this file to change wording, zones, hotspots, views or materials.
// Coordinates are model metres from the SketchUp file: x = frontage (left → right as you enter, the shop spans 0.67 → 5.67),
// y = height (shop floor at 0.20, street at −0.2 … 0), z = depth (shop window at −1.25, back wall at −16.10, the street at z > 0).

export const PROJECT = {
  name: 'Optik Seis Gajahmada',
  sub: { en: 'Outlet interior · Jl. Gajahmada, Semarang', id: 'Interior outlet · Jl. Gajahmada, Semarang' },
  address: 'Jl. Gajahmada No. 34, Semarang, Indonesia',
  short: 'Gajahmada 34',
  tag: 'Jl. Gajahmada No. 34 · Semarang',
  author: 'Yafa Rakhi',
  unit: { x0: 0.67, x1: 5.67, z0: -16.1, z1: -1.25, floor: 0.2, ceil: 3.08 },
  home: 2,   // the D5 scene the viewer opens on
};

// Model files. On GitHub Pages keep them in assets/; the hosted preview points to its own copies.
export const MODELS = { store: 'assets/gajahmada-store.glb', street: 'assets/gajahmada-street.glb' };

// Where the camera may go. ceil = highest camera height (m) in that part.
export const ROOM = {
  box: { x0: -9, x1: 15.5, z0: -15.85, z1: 19.5, y0: 0.35 },   // the shop, and the street in front of the row of shophouses
  ceil: { store: 2.8, porch: 2.8, street: 9 },   // inside, under the sign band (z −1.25 … 0.2), over the street
  porchZ: 0.2,   // the building front; from here on the camera is in the street
};

// D5 → model coordinates. The SketchUp model sits at D5's zero point, so only the axes swap:
// model x = D5 y/100 · model y = D5 z/100 · model z = −D5 x/100
export const D5MAP = { x: 0, y: 0, z: 0, aspect: 3840 / 2624, pitchUp: true };

// Every saved D5 scene of the project (Scene 1 … 18): position (cm), yaw / pitch (degrees, pitch + = looking up), horizontal FOV,
// two-point-perspective shift and view-plane scale, and the camera clip (m) used for the sections.
// img: the render of that scene, full: the render is the whole frame of this camera.
export const VIEWS = [
  { n: 1, d5: [1095.1, 204.6, 145.7, 133.73, 0, 117.14, -0.0186, 1], img: 'scene-1', full: true, name: { en: 'From the back towards the entrance', id: 'Dari belakang ke arah pintu masuk' } },
  { n: 2, d5: [192.2, 503.2, 125.8, -49.24, 0, 90, 0.1046, 1], img: 'scene-2', full: true, name: { en: 'Entrance and blue counter', id: 'Pintu masuk dan meja kasir biru' } },
  { n: 3, d5: [99.5, 114.2, 143.3, 25.73, 0, 65.47, 0.0284, 1.5556], img: 'scene-3', full: true, name: { en: 'From the shop window', id: 'Dari kaca etalase' } },
  { n: 4, d5: [-881.3, 301.5, 233.0, -0.31, 0, 90, 0.2116, 1], img: 'scene-4', full: true, name: { en: 'Façade at dusk', id: 'Fasad saat senja' } },
  { n: 5, d5: [-932.3, 301.2, 126.8, 0.36, 0, 54.43, 0.2568, 1], img: 'scene-5', full: true, name: { en: 'Shopfront', id: 'Muka toko' } },
  { n: 6, d5: [-1438.2, 997.8, 71.9, -22.34, 15.18, 54.43, 0, 1], img: 'scene-6', full: true, name: { en: 'From the kerb, looking up', id: 'Dari tepi jalan, melihat ke atas' } },
  { n: 7, d5: [-1901.1, 376.4, 172.5, -2.01, 9.36, 54.43, 0, 1], img: 'scene-7', full: true, name: { en: 'Across the street', id: 'Dari seberang jalan' } },
  { n: 8, d5: [867.8, 266.4, 146.3, 88.9, 0, 121.89, 0.0073, 1], img: 'scene-8', full: true, name: { en: 'Right wall niche and mirrors', id: 'Ceruk dinding kanan dan cermin' } },
  { n: 9, d5: [776.9, 274.5, 145.5, 36.06, 1.81, 121.89, 0, 1], img: 'scene-9', full: true, name: { en: 'Towards the reception', id: 'Ke arah resepsionis' } },
  { n: 10, d5: [369.1, 206.1, 114.7, 88.93, 0, 117.14, 0.0543, 1], img: 'scene-10', full: true, name: { en: 'Counter and promo lightbox', id: 'Meja kasir dan lightbox promo' } },
  { n: 11, d5: [223.1, 309.8, 125.8, 0.96, 0, 117.14, 0.0728, 0.6111], img: 'scene-11', full: true, name: { en: 'Central aisle from the door', id: 'Lorong tengah dari pintu' } },
  { n: 12, d5: [-695.4, 338.9, 179.1, -0.44, 0, 54.43, 0.0154, 1, 5.825], img: 'scene-12', full: true, name: { en: 'Front elevation', id: 'Tampak depan' } },
  { n: 13, d5: [-13.0, 321.2, 158.1, -0.44, 0, 81.2, 0.0153, 0.6, 2.345], img: 'scene-13', full: true, name: { en: 'Cross-section at the counter', id: 'Potongan melintang di meja kasir' } },
  { n: 14, d5: [491.9, 317.3, 158.1, -0.44, 0, 81.2, 0.0153, 0.6, 2.345], img: 'scene-14', full: true, name: { en: 'Cross-section at the partitions', id: 'Potongan melintang di partisi' } },
  { n: 15, d5: [849.3, 312.3, 158.1, 0.39, 0, 81.2, 0.0848, 0.6, 2.263], img: 'scene-15', full: true, name: { en: 'Cross-section at the reception', id: 'Potongan melintang di resepsionis' } },
  { n: 16, d5: [684.5, 1054.0, 133.1, -86.48, 0, 81.2, 0.1022, 0.6, 5.562], img: 'scene-16', full: true, name: { en: 'Long section, counter side', id: 'Potongan memanjang, sisi kasir' } },
  { n: 17, d5: [686.9, 831.8, 133.1, -88.84, 0, 81.2, 0.0559, 0.6, 5.562], img: 'scene-17', full: true, name: { en: 'Long section, left display wall', id: 'Potongan memanjang, dinding display kiri' } },
  { n: 18, d5: [829.8, -343.7, 125.6, 90.82, 0, 81.2, 0.123, 0.6, 5.562], img: 'scene-18', full: true, name: { en: 'Long section, right side', id: 'Potongan memanjang, sisi kanan' } },
];

// Hole pattern of the perforated plates, measured on the D5 renders (m): hole radius, pitch along a row, and the row spacing
// as a share of the pitch (0.5 = every other row shifted half a pitch, holes on 45° diagonals; 0.866 = hexagonal).
//  panel: the logo plate in Scene 15, seen face-on: Ø 25 mm holes, 53 mm apart along a row, rows 26.6 mm apart (open area ≈ 35 %);
//         the partitions in Scene 8 read the same
//  niche: the side boards of the wall niches (Scene 15) carry the same pattern stretched upright 1.84× (26 × 47 mm oval holes);
//         the folded partitions read the same in Scenes 8, 9 and 14
//  facade: the screen in Scene 5: Ø 46 mm holes, 81 mm apart, hexagonal (open area ≈ 29 %)
export const PERF = {
  panel: { r: 0.0126, pitch: 0.0532, rows: 0.5 },   // walls, partitions, the logo plate
  niche: { r: 0.0126, pitch: 0.0532, rows: 0.5, zStretch: 1.84, backed: 0.3 },   // in the wall layers, boards facing along the shop (±z) get the upright stretch;
  // the plates along the walls (facing ±x) stand just in front of the wall mirror: their holes read as dark dots (0.3 of the plate's tone)
  partition: { r: 0.0126, pitch: 0.0532, rows: 0.5, stretch: 1.84 },   // the folded partitions carry the upright-stretched pattern too (Scenes 8, 9, 14)
  facade: { r: 0.0232, pitch: 0.0814, rows: 0.866, flat: true },   // the metal screen over the upper floors: four flat sheets
};
export const PERF_LAYER = { int_wall_L: 'niche', int_wall_R: 'niche', int_partitions: 'partition' };   // layers whose plates use another pattern than their LOOK rule

// Parts of the shop without a light of their own in D5, kept dimmer (k: share of the light, fading in over 'fade' m towards z1).
export const DIM = [{ x0: 0.5, x1: 5.9, z1: -13.75, fade: 0.7, k: 0.5 }];   // the back area behind the logo wall

// The D5 lights inside the shop: 50 spot lights at the ceiling. In real time each row along a wall becomes two spot lights
// [x, z0, z1, side]: a row of spots along the wall at x, from z0 to z1, aimed at the wall on that side.
export const WASHES = [[1.4, -5.5, -1.5, 'L'], [1.25, -11.9, -7.5, 'L'], [5.12, -12.2, -7.6, 'R']];

// UI strings
export const UI = {
  en: {
    loading: 'Loading the shop model', loadingMall: 'Loading the street around it…', ready: 'Ready',
    analysis: 'Analysis', layers: 'Layers',
    tSummary: 'Summary', tElement: 'Element',
    v3d: 'Orbit', vPlan: 'Plan', vWalk: 'Walk', vMeasure: 'Measure', vLabels: 'Labels', vReset: 'Reset view', vFull: 'Full screen',
    lCeiling: 'Ceiling', lZones: 'Zones on the floor', lShadows: 'Soft shadows', lAO: 'Ambient occlusion', lRefl: 'Floor reflections', lGlow: 'Light glow', quality: 'Image quality', hi: 'High', fast: 'Fast',
    walkHint: 'Drag to look · scroll or W A S D to move · double-click the floor to walk there',
    planHint: 'Plan cut at 1.40 m above the floor. Zones are planning areas drawn over the model.',
    pick: 'Scroll to walk forward or back. Pick a numbered marker in the model, or a zone in the Analysis panel.',
    flyTo: 'Fly to', isolate: 'Isolate', showAll: 'Show all', measured: 'measured from the 3D model',
    matchView: 'Go to this view', close: 'Close', exactCam: 'Exact D5 camera', d5preview: 'D5 viewport preview',
    langBtn: 'ID', area: 'Area', share: 'Share of unit',
    whole: 'Whole', exploded: 'Exploded', plan: 'Plan', views: 'D5 views', vExplode: 'Explode',
    explodeHint: 'The shop pulled apart into its layers: floor down, ceiling and light strip up, side walls out.',
    tris: 'triangles drawn in real time',
    insp: 'Inspector', walkIn: 'Walk inside', zonesN: 'zones', unitArea: 'unit area', frontage: 'frontage', depth: 'depth', clearH: 'clear height', designBy: 'Design', concept: 'Concept · four principles', zoning: 'Zoning & program', overview: 'Overview', size: 'Size', extents: 'Group extents',
  },
  id: {
    loading: 'Memuat model toko', loadingMall: 'Memuat jalan di sekitarnya…', ready: 'Siap',
    analysis: 'Analisis', layers: 'Layer',
    tSummary: 'Ringkasan', tElement: 'Elemen',
    v3d: 'Orbit', vPlan: 'Denah', vWalk: 'Jelajah', vMeasure: 'Ukur', vLabels: 'Label', vReset: 'Atur ulang', vFull: 'Layar penuh',
    lCeiling: 'Plafon', lZones: 'Zona di lantai', lShadows: 'Bayangan lembut', lAO: 'Oklusi ambien', lRefl: 'Pantulan lantai', lGlow: 'Pendar cahaya', quality: 'Kualitas gambar', hi: 'Tinggi', fast: 'Cepat',
    walkHint: 'Seret untuk melihat · scroll atau W A S D untuk bergerak · klik ganda lantai untuk berjalan',
    planHint: 'Denah dipotong 1,40 m di atas lantai. Zona adalah area perencanaan yang digambar di atas model.',
    pick: 'Scroll untuk berjalan maju atau mundur. Pilih penanda bernomor pada model, atau zona di panel Analisis.',
    flyTo: 'Terbang ke', isolate: 'Isolasi', showAll: 'Tampilkan semua', measured: 'diukur dari model 3D',
    matchView: 'Ke sudut pandang ini', close: 'Tutup', exactCam: 'Kamera D5 persis', d5preview: 'Pratinjau viewport D5',
    langBtn: 'EN', area: 'Luas', share: 'Porsi unit',
    whole: 'Utuh', exploded: 'Diurai', plan: 'Denah', views: 'Sudut D5', vExplode: 'Urai',
    explodeHint: 'Toko diurai menjadi lapisannya: lantai turun, plafon dan strip lampu naik, dinding samping bergeser keluar.',
    tris: 'segitiga dirender real-time',
    insp: 'Inspeksi', walkIn: 'Jelajah ke dalam', zonesN: 'zona', unitArea: 'luas unit', frontage: 'lebar muka', depth: 'kedalaman', clearH: 'tinggi bersih', designBy: 'Desain', concept: 'Konsep · empat prinsip', zoning: 'Zonasi & program', overview: 'Ikhtisar', size: 'Ukuran', extents: 'Batas kelompok',
  },
};

export const BRIEF = {
  background: {
    en: 'Optik Seis is one of the first optical stores in Indonesia. As times and consumer behaviour change, especially among the younger generation, its image and appearance have started to feel less relevant, and it struggles to compete with optical brands that look more modern and have a stronger character.',
    id: 'Optik Seis adalah salah satu toko optik pertama di Indonesia. Seiring perubahan zaman dan perilaku konsumen, terutama generasi muda, citra dan tampilannya mulai terasa kurang relevan dan sulit bersaing dengan brand optik yang lebih modern dan berkarakter kuat.',
  },
  goal: {
    en: 'The outlet adapts the language of the Optik Seis retail store into a compact, efficient format for high traffic.',
    id: 'Outlet ini mengadaptasi bahasa desain toko ritel Optik Seis ke dalam format yang ringkas dan efisien untuk lalu lintas pengunjung yang tinggi.',
  },
  inspiration: {
    en: 'Four principles shape the outlet. Pick one to see it in the model.',
    id: 'Empat prinsip membentuk outlet ini. Pilih salah satu untuk melihatnya di model.',
  },
};

export const PILLARS = [
  { id: 'compact', name: { en: 'Compact & efficient', id: 'Ringkas & efisien' }, view: 13,
    text: { en: 'A 5.00 m wide, 14.85 m deep shophouse unit: shelves and niches on both walls and four angled partitions leave one aisle down the middle.', id: 'Unit ruko selebar 5,00 m dan sedalam 14,85 m: rak dan ceruk di kedua dinding serta empat partisi miring menyisakan satu lorong di tengah.' } },
  { id: 'circulation', name: { en: 'Clear circulation', id: 'Sirkulasi jelas' }, view: 11,
    text: { en: 'One straight aisle under the luminous ceiling strip leads from the door to the reception and the logo wall.', id: 'Satu lorong lurus di bawah strip plafon bercahaya mengantar dari pintu ke resepsionis dan dinding logo.' } },
  { id: 'product', name: { en: 'Product-focused displays', id: 'Display fokus produk' }, view: 17,
    text: { en: 'Frames stand face-on on shelves against white perforated plates; mirror panels on the side walls reflect the shelves.', id: 'Frame berdiri menghadap depan di rak berlatar pelat perforasi putih; panel cermin di dinding samping memantulkan rak.' } },
  { id: 'art', name: { en: 'Selective art installations', id: 'Instalasi seni terpilih' }, view: 10,
    text: { en: 'Two set pieces: the glossy blue counter under its hanging light frame at the front, and the blue logo on the perforated wall at the back.', id: 'Dua elemen utama: meja kasir biru glossy di bawah bingkai lampu gantung di depan, dan logo biru di dinding perforasi di belakang.' } },
];

// Materials as set in D5 (Render Ruko Gajah Mada/asset/d5a/.../info.json). m: SketchUp / GLB material names it applies to.
// rough, metal, spec (D5 specular, 0.5 = default) and emissive are D5's own values; glass = D5 glass opacity
// (1 = fully clear). perf: the hole pattern cut in real time. glowMap: the picture itself glows (lightboxes).
// front: wins where two faces lie in the same plane (the blue backing behind the façade screen sits on a wall face).
// Colours come from D5 or from the SketchUp texture. First match wins.
export const LOOK = [
  { m: ['TACO Luxury SPC'], d5: 'TACO SPC Concrete TV 5516', rough: 0.4, spec: 0.3, floor: true, group: 'floor' },
  { m: ['Mirror'], d5: 'Mirror Silver', color: '#eceef0', rough: 0.0, metal: 1, group: 'mirror' },   // silvered glass gives back a little less than all the light
  { m: ['facade_screen'], d5: 'Perforated metal screen · [Color M06]', color: '#e2e4e8', rough: 0.4, metal: 1, spec: 1, perf: 'facade', group: 'metal' },
  { m: ['[Color M06]'], exact: true, d5: '[Color M06] · brushed metal', color: '#dfe1e4', rough: 0.4, metal: 1, spec: 1, group: 'metal' },
  { m: ['Color M05'], d5: '[Color M05] · stainless trim', color: '#e6e8ea', rough: 0.2, metal: 1, spec: 1, group: 'metal' },
  { m: ['Color M08]'], exact: false, d5: '[Color M08]', rough: 0.0, metal: 0.73, group: 'metal' },
  { m: ['Color I05'], d5: '[Color I05] · glossy blue', color: '#0000ff', rough: 0.0, metal: 0.2, spec: 0.3, cc: 0.6, group: 'blue' },
  { m: ['Color I04'], d5: '[Color I04] · glossy blue, glowing 0.8', color: '#1e1eff', rough: 0.0, metal: 0.23, spec: 0.26, emissive: 0.4, ecolor: '#1414ff', front: true, group: 'blue' },   // glow kept low so the frame stays the deep blue of the renders
  { m: ['Color H01'], d5: '[Color H01] · emissive 1.0', color: '#ffffff', rough: 0.4, emissive: 1.6, ecolor: '#f3fbff', group: 'light' },
  { m: ['Color C08'], d5: '[Color C08] · promo lightbox, glowing 0.3', rough: 0.4, emissive: 0.9, glowMap: true, group: 'light' },
  { m: ['Color A08', 'Color B02', 'Color C01', 'Color C04', 'Color C07'], d5: 'Brand lightbox, glowing 0.2', rough: 0.4, emissive: 0.7, glowMap: true, group: 'light' },
  { m: ['Color F03'], d5: '[Color F03] · Seis logo', rough: 0.4, spec: 0.3, group: 'blue' },
  // the frames on the shelves, with D5's own colours (D5 darkened most of them to near-black)
  { m: ['0136_Charcoal]1'], d5: '[0136_Charcoal]1 · frame', color: '#272727', rough: 0.4, spec: 0.3, group: 'frames' },
  { m: ['0136_Charcoal'], d5: '[0136_Charcoal] · frame', color: '#232323', rough: 0.4, spec: 0.3, group: 'frames' },
  { m: ['Black shinny'], d5: 'Black shinny · frame', color: '#070707', rough: 0.4, spec: 0.3, group: 'frames' },
  { m: ['Chrome1'], d5: 'Chrome1 · frame', color: '#999999', rough: 0.4, spec: 0.3, group: 'frames' },
  { m: ['Chrome2'], d5: 'Chrome2 · frame', color: '#858585', rough: 0.4, spec: 0.3, group: 'frames' },
  { m: ['Chrome'], exact: true, d5: 'Chrome · frame', color: '#030303', rough: 0.4, spec: 0.3, group: 'frames' },
  { m: ['Color_B16'], d5: '[Color_B16] · tortoise frame', color: '#661900', rough: 0.4, spec: 0.3, group: 'frames' },
  { m: ['0046_Gold'], d5: '[0046_Gold] · frame', color: '#ffd700', rough: 0.4, spec: 0.3, group: 'frames' },
  { m: ['[Color_001]1'], d5: '[Color_001]1', color: '#bababa', rough: 0.4, spec: 0.3, group: 'frames' },
  { m: ['[Color_001]'], exact: true, d5: '[Color_001]', color: '#e2e2e2', rough: 0.4, spec: 0.3, group: 'frames' },
  { m: ['Color M09'], d5: '[Color M09] · white', color: '#f3f3f1', rough: 0.4, spec: 0.3, group: 'other' },
  { m: ['Color L02'], d5: '[Color L02]', color: '#e0e0e0', rough: 0.0, metal: 0.08, spec: 0.91, group: 'white' },
  { m: ['AICA AS-13000'], d5: 'AICA AS-13000 KM Glossy Choke White', rough: 0.4, spec: 0.3, group: 'white' },
  { m: ['[Translucent Glass Safety]'], d5: 'Entrance mat (tile texture)', rough: 0.5, single: false, group: 'floor' },
  { m: ['[Translucent_Glass_Gray]'], exact: true, d5: '[Translucent_Glass_Gray] · opacity 0.5, IOR 1.52', color: '#c8cacc', rough: 0.0, glass: 0.5, ior: 1.52, group: 'glass' },
  { m: ['[Translucent Glass Gray]', 'Normal Glass'], d5: 'Clear glass', color: '#ffffff', rough: 0.0, glass: 1.0, group: 'glass' },
  { m: ['[Translucent Glass Blue]'], d5: '[Translucent Glass Blue] · clear lens', color: '#ffffff', rough: 0.0, glass: 1.0, group: 'glass' },
  { m: ['[Translucent_Glass_Blue]1'], d5: '[Translucent_Glass_Blue]1 · tinted lens, opacity 0.54', color: '#8d929d', rough: 0.0, glass: 0.54, group: 'glass' },
  { m: ['Sky_Reflection'], d5: '[Translucent_Glass_Sky_Reflection] · opacity 0.71', color: '#ffffff', rough: 0.0, glass: 0.71, group: 'glass' },
  { m: ['Glass1'], d5: 'Glass1 · black, opacity 0.88: sunglass lenses', color: '#060606', rough: 0.0, glass: 0.88, alpha: 0.74, group: 'glass' },
  { m: ['Glass', 'HGJ0063'], d5: 'Glass · opacity 0.97', color: '#ffffff', rough: 0.0, glass: 0.97, group: 'glass' },
  { m: ['*2'], exact: true, d5: 'White concrete (D5 library)', color: '#dcdcda', rough: 0.95, spec: 0.25, concrete: true, group: 'concrete' },
  { m: [''], exact: true, d5: 'Round Perforated Aluminium Plate', color: '#f4f4f3', rough: 0.0, metal: 0.15, spec: 0.3, perf: 'panel', group: 'perf' },
];
export const LOOK_DEFAULT = { rough: 0.4, metal: 0, spec: 0.3 };   // D5's value on every other SketchUp colour

// Material families shown as chips on the elements; clicking one highlights it in the model.
export const MATS = [
  { id: 'perf', name: { en: 'White perforated plate', id: 'Pelat perforasi putih' }, css: 'radial-gradient(circle,#c9ccd3 0 30%,transparent 33%) 0 0/9px 9px,radial-gradient(circle,#c9ccd3 0 30%,transparent 33%) 4.5px 4.5px/9px 9px,#f4f4f3',
    d5: 'Round Perforated Aluminium Plate · roughness 0, metallic 0.15',
    text: { en: 'Walls, niches and partitions. The holes are cut in real time in this viewer.', id: 'Dinding, ceruk, dan partisi. Lubangnya dipotong secara real-time di viewer ini.' } },
  { id: 'mirror', name: { en: 'Mirror panels', id: 'Panel cermin' }, css: 'linear-gradient(100deg,#8fa7bd 0%,#f4f7fa 22%,#5d6b78 40%,#ffffff 58%,#9aa6b2 78%,#ffffff 100%)',
    d5: 'Mirror Silver · metallic 1, roughness 0',
    text: { en: 'Both side walls, behind the displays.', id: 'Kedua dinding samping, di balik display.' } },
  { id: 'blue', name: { en: 'Glossy blue', id: 'Biru glossy' }, css: 'radial-gradient(circle at 30% 30%,#5a66ff,#0010ff 55%,#00079a)',
    d5: '[Color I05] · roughness 0, metallic 0.2 — [Color I04] façade frame, glowing 0.8',
    text: { en: 'The counter, the logo and the frame of the shopfront.', id: 'Meja kasir, logo, dan bingkai muka toko.' } },
  { id: 'metal', name: { en: 'Brushed metal', id: 'Logam brushed' }, css: 'linear-gradient(100deg,#b9bdc3 0%,#eef0f2 35%,#a9adb3 60%,#e4e6e9 100%)',
    d5: '[Color M06] · metallic 1, roughness 0.4, specular 1',
    text: { en: 'The façade screen, the promo panel and the trims.', id: 'Layar fasad, panel promo, dan list.' } },
  { id: 'light', name: { en: 'Light strip & lightboxes', id: 'Strip lampu & lightbox' }, css: 'radial-gradient(circle at 50% 40%,#ffffff 0 45%,#e8eef5 70%,#c9d3de)',
    d5: '[Color H01] · emissive 1.0 — brand lightboxes 0.2, promo 0.3 — 50 spot lights',
    text: { en: 'The ceiling strip, the light frame over the counter, the shop sign and the lightboxes.', id: 'Strip plafon, bingkai lampu di atas kasir, papan nama, dan lightbox.' } },
  { id: 'glass', name: { en: 'Glass', id: 'Kaca' }, css: 'linear-gradient(135deg,rgba(230,240,250,.9),rgba(160,185,215,.6) 50%,rgba(240,246,252,.9))',
    d5: '[Translucent_Glass_Gray] · opacity 0.5 — clear glass',
    text: { en: 'Shelves on the partitions, the shop window and the door.', id: 'Rak di partisi, kaca etalase, dan pintu.' } },
  { id: 'white', name: { en: 'Glossy white laminate', id: 'Laminasi putih glossy' }, css: 'linear-gradient(180deg,#ffffff,#eef0f2)',
    d5: 'AICA AS-13000 KM Glossy Choke White · roughness 0.4',
    text: { en: 'The reception desk.', id: 'Meja resepsionis.' } },
  { id: 'floor', name: { en: 'SPC floor, concrete look', id: 'Lantai SPC motif beton' }, css: 'linear-gradient(180deg,#a9a9a5,#8f8f8b)',
    d5: 'TACO SPC Concrete TV 5516 · roughness 0.4',
    text: { en: 'One floor finish from the door to the back wall.', id: 'Satu finishing lantai dari pintu hingga dinding belakang.' } },
  { id: 'concrete', name: { en: 'White concrete', id: 'Beton putih' }, css: 'radial-gradient(circle at 30% 30%,#ececea,#d7d7d4 60%,#c6c6c2)',
    d5: 'White concrete · roughness 1, specular 0.25 (D5 library material)',
    text: { en: 'Walls and ceiling.', id: 'Dinding dan plafon.' } },
];

// Zones: planning rectangles drawn over the model [x0, x1, z0, z1]. Areas are computed from these.
export const ZONES = [
  { id: 'entrance', color: '#1f2dff', r: [0.67, 5.67, -2.3, -1.25], groups: ['store_facade'], hot: 'facade',
    name: { en: 'Entrance & window', id: 'Pintu masuk & etalase' },
    text: { en: 'Behind the glass front: the door and the start of the left display wall, open to view from the street.', id: 'Di balik muka kaca: pintu dan awal dinding display kiri, terlihat dari jalan.' } },
  { id: 'front', color: '#5b6cff', r: [0.67, 5.67, -5.6, -2.3], groups: ['int_counter', 'int_wall_L', 'int_wall_R'], hot: 'counter',
    name: { en: 'Counter & front displays', id: 'Kasir & display depan' },
    text: { en: 'The blue counter on the right of the aisle, the shelf wall with brand lightboxes on the left and the promo lightbox on the right wall.', id: 'Meja kasir biru di kanan lorong, dinding rak dengan lightbox brand di kiri, dan lightbox promo di dinding kanan.' } },
  { id: 'gallery', color: '#8a96ff', r: [0.67, 5.67, -10.9, -5.6], groups: ['int_partitions', 'int_wall_L', 'int_wall_R'], hot: 'partitions',
    name: { en: 'Partition gallery', id: 'Galeri partisi' },
    text: { en: 'Four angled perforated partitions with shelves, two on each side of the aisle, between niches and mirror panels on the walls.', id: 'Empat partisi perforasi miring dengan rak, dua di tiap sisi lorong, di antara ceruk dan panel cermin di dinding.' } },
  { id: 'reception', color: '#1f2dff', r: [0.67, 5.67, -13.8, -10.9], groups: ['int_reception'], hot: 'reception',
    name: { en: 'Reception & logo wall', id: 'Resepsionis & dinding logo' },
    text: { en: 'The white hexagonal desk in front of the logo wall closes the central aisle.', id: 'Meja heksagonal putih di depan dinding logo menutup lorong tengah.' } },
  { id: 'back', color: '#7b8088', r: [0.67, 5.67, -16.1, -13.8], groups: ['int_back'], hot: 'back', approx: true,
    name: { en: 'Back area', id: 'Area belakang' },
    text: { en: 'Behind the logo wall. The model leaves this space empty.', id: 'Di balik dinding logo. Ruang ini dibiarkan kosong di model.' } },
];

// Numbered markers. view: the D5 scene that shows it best.
export const HOTS = [
  { id: 'facade', p: [3.17, 3.45, 0.05], zone: 'entrance', groups: ['store_facade'], view: 5,
    name: { en: 'Shopfront', id: 'Muka toko' },
    text: { en: 'A glossy blue frame carries the lit "OPTIK SEIS" letters. Behind it, a glass front with a glass door shows the whole shop to the street.', id: 'Bingkai biru glossy membawa huruf "OPTIK SEIS" yang menyala. Di baliknya, muka kaca dengan pintu kaca memperlihatkan seluruh toko ke jalan.' },
    mats: ['blue', 'light', 'glass'] },
  { id: 'screen', p: [4.7, 6.0, -0.2], zone: 'entrance', groups: [], need: [], view: 4,
    name: { en: 'Perforated façade screen', id: 'Layar fasad perforasi' },
    text: { en: 'Four perforated metal sheets, each about 3.1 × 3.1 m, cover the upper floors of the shophouse, with the OO logo lit on the upper left sheet.', id: 'Empat lembar logam perforasi, masing-masing sekitar 3,1 × 3,1 m, menutup lantai atas ruko, dengan logo OO menyala di lembar kiri atas.' },
    dims: '6.26 × 6.23 m', mats: ['metal', 'light'] },
  { id: 'counter', p: [4.22, 1.15, -3.74], zone: 'front', groups: ['int_counter'], view: 10,
    name: { en: 'Blue counter', id: 'Meja kasir biru' },
    text: { en: 'Glossy blue with the OO logo, roughness 0 in D5. Frames sit on small white plinths along the top.', id: 'Biru glossy dengan logo OO, roughness 0 di D5. Frame diletakkan di atas plint putih kecil di sepanjang permukaannya.' },
    dims: '2.33 × 0.90 m, 0.75 m', mats: ['blue', 'metal'] },
  { id: 'lightframe', p: [4.22, 2.0, -2.9], zone: 'front', groups: ['int_counter'], view: 2,
    name: { en: 'Hanging light frame', id: 'Bingkai lampu gantung' },
    text: { en: 'A glowing panel in a metal frame hangs on rods over the counter, with the same footprint as the counter below.', id: 'Panel bercahaya dalam bingkai logam digantung dengan batang di atas meja kasir, dengan tapak yang sama dengan meja di bawahnya.' },
    dims: '2.33 × 0.90 m, +1.75 m', mats: ['light', 'metal'] },
  { id: 'promo', p: [5.4, 1.8, -3.67], zone: 'front', groups: ['int_wall_R'], view: 10,
    name: { en: 'Promo lightbox', id: 'Lightbox promo' },
    text: { en: 'A wide lightbox for the current promotion on a brushed-metal panel on the right wall, facing the counter.', id: 'Lightbox lebar untuk promosi yang berlaku, di atas panel logam brushed di dinding kanan, menghadap meja kasir.' },
    dims: '2.80 × 1.20 m', mats: ['light', 'metal'] },
  { id: 'wallL', p: [1.0, 1.3, -3.4], zone: 'front', groups: ['int_wall_L'], view: 3,
    name: { en: 'Front display wall', id: 'Dinding display depan' },
    text: { en: 'Seven shelves, from 0.5 to 1.5 m above the floor, run along the left wall from the shop window to the first partition, with the frames shown face-on.', id: 'Tujuh rak, dari 0,5 hingga 1,5 m di atas lantai, membentang di dinding kiri dari kaca etalase hingga partisi pertama, dengan frame tampil menghadap depan.' },
    dims: '4.25 m long', mats: ['perf', 'mirror'] },
  { id: 'brands', p: [1.1, 2.3, -3.3], zone: 'front', groups: [], need: ['int_wall_L'], view: 17,
    name: { en: 'Brand lightboxes', id: 'Lightbox brand' },
    text: { en: 'Lit brand panels above the shelves on the left wall, and one on each right-hand partition.', id: 'Panel brand menyala di atas rak dinding kiri, dan satu di setiap partisi kanan.' },
    dims: '0.70 × 0.30 m', mats: ['light'] },
  { id: 'partitions', p: [2.0, 1.75, -9.5], zone: 'gallery', groups: ['int_partitions'], view: 14,
    name: { en: 'Angled partitions', id: 'Partisi miring' },
    text: { en: 'Folded perforated plates set at an angle to the aisle, two on each side, with shelves for frames.', id: 'Pelat perforasi berlipat yang dipasang miring terhadap lorong, dua di tiap sisi, dengan rak untuk frame.' },
    mats: ['perf', 'glass'] },
  { id: 'niches', p: [5.3, 1.5, -8.2], zone: 'gallery', groups: ['int_wall_R', 'int_wall_L'], view: 8,
    name: { en: 'Niches and mirrors', id: 'Ceruk dan cermin' },
    text: { en: 'Shelved niches in both side walls; between them, mirror panels reflect the shelves and the partitions.', id: 'Ceruk berak di kedua dinding samping; di antaranya, panel cermin memantulkan rak dan partisi.' },
    mats: ['mirror', 'perf'] },
  { id: 'ceiling', p: [3.17, 3.05, -7.5], zone: null, groups: ['store_ceiling'], view: 11,
    name: { en: 'Light strip and spots', id: 'Strip lampu dan spot' },
    text: { en: 'A luminous strip runs down the middle of the ceiling from the door to the logo wall; spot lights on tracks wash the display walls (50 spot lights in D5).', id: 'Strip bercahaya membentang di tengah plafon dari pintu hingga dinding logo; lampu spot pada rel menyinari dinding display (50 lampu spot di D5).' },
    dims: '1.06 × 11.15 m, +2.91 m', mats: ['light', 'concrete'] },
  { id: 'reception', p: [3.15, 1.15, -12.0], zone: 'reception', groups: ['int_reception'], view: 15,
    name: { en: 'Reception desk', id: 'Meja resepsionis' },
    text: { en: 'A white hexagonal desk in glossy laminate, on the axis of the aisle.', id: 'Meja heksagonal putih berlapis laminasi glossy, di sumbu lorong.' },
    mats: ['white'] },
  { id: 'logo', p: [3.21, 2.05, -13.0], zone: 'reception', groups: ['int_reception'], view: 9,
    name: { en: 'Logo wall', id: 'Dinding logo' },
    text: { en: 'The blue OO logo on a perforated plate closes the view down the aisle.', id: 'Logo OO biru di atas pelat perforasi menutup pandangan di ujung lorong.' },
    dims: '1.01 × 0.64 m', mats: ['blue', 'perf'] },
  { id: 'back', p: [3.17, 1.5, -15.0], zone: 'back', groups: ['int_back'],
    name: { en: 'Back area', id: 'Area belakang' },
    text: { en: 'The space behind the logo wall, left empty in the model.', id: 'Ruang di balik dinding logo, dibiarkan kosong di model.' } },
];

// The card: the finished design.
export const STORY = [
  { t: { en: 'Final design', id: 'Desain akhir' }, view: 2,
    why: { en: 'The Optik Seis outlet on Jl. Gajahmada: one straight aisle between white perforated walls, the blue counter at the front and the logo wall at the back, with every part open to explore.', id: 'Outlet Optik Seis di Jl. Gajahmada: satu lorong lurus di antara dinding perforasi putih, meja kasir biru di depan dan dinding logo di belakang, dengan setiap bagian terbuka untuk dijelajahi.' },
    final: true, show: ['*'] },
];
