// Optik Seis · interactive 3D — all text and project data live here.
// Edit this file to change wording, zones, hotspots, story stages, views or materials.
// Coordinates are model metres from the SketchUp file: x = frontage (0 → 10, left → right as you enter),
// y = height (store floor at 0.12), z = depth (storefront at −3.22, back wall at −11.22).

export const PROJECT = {
  name: 'Optik Seis',
  sub: { en: 'Retail redesign · Java Supermall, Semarang', id: 'Redesain ritel · Java Supermall, Semarang' },
  address: 'Java Supermall, Jl. MT. Haryono No. 992–994, 1st Floor, Unit 103, Semarang, Indonesia',
  author: 'Yafa Rakhi',
  unit: { x0: 0, x1: 10, z0: -11.22, z1: -3.22, floor: 0.12, ceil: 3.19 },
};

// Model files. On GitHub Pages keep them in assets/; the hosted preview points to its own copies.
export const MODELS = { store: 'assets/optik-seis-store.glb', mall: 'assets/optik-seis-mall.glb' };

// Inside the mall: where the camera may go. ceil = highest camera height (m) in that part.
export const ROOM = {
  box: { x0: 0.25, x1: 9.8, z0: -11.0, z1: 2.3, y0: 0.35 },   // the corridor in front of the shop only; the mall model is cut at x 0…10.05, z 2.5
  ceil: { store: 2.5, bulkhead: 3.15, hall: 3.5 },   // highest camera: inside the store, under the bulkhead over the shopfront, under the corridor ceiling
  bulkheadZ: -2.02,   // the corridor ceiling steps up from 3.40 to 3.78 m here
  cut: { x0: -0.01, x1: 10.05, z1: 2.5 },
};

// D5 → model coordinates, read from the D5 project (model placement and zero point).
// model x = D5 y/100 + 7.153117 · model y = D5 z/100 − 0.455009 · model z = −D5 x/100 − 0.453051
export const D5MAP = { x: 7.153117, y: -0.455009, z: -0.453051, aspect: 3840 / 2624 };

// Every saved D5 scene: position (cm), yaw / pitch (degrees, pitch + = down), horizontal FOV,
// two-point-perspective shift and view-plane scale. img: a larger render on the boards, full: it is the whole frame.
export const VIEWS = [
  { n: 1, d5: [47.6, 233.7, 156.7, -44.42, 0, 65.47, 0.1498, 1], img: 'entrance', name: { en: 'Entrance perspective', id: 'Perspektif pintu masuk' } },
  { n: 2, d5: [-183.1, -206.7, 166.7, 0.28, 0, 90, 0.0791, 0.6429], img: 'storefront', full: true, name: { en: 'Storefront elevation', id: 'Tampak depan' } },
  { n: 3, d5: [-477.2, 650.1, 166.7, -43.59, 0, 36.24, 0.0292, 1.9643], name: { en: 'Approach from the corridor', id: 'Dari ujung koridor' } },
  { n: 4, d5: [440.0, 41.9, 141.7, -70.55, 0, 65.47, 0.1535, 1], name: { en: 'Counter and canopy', id: 'Kasir dan kanopi' } },
  { n: 5, d5: [492.5, -252.4, 147.7, -75.29, 15.87, 90, 0, 1], name: { en: 'Try-on table from above', id: 'Meja coba dari atas' } },
  { n: 6, d5: [531.3, -97.1, 158.2, -88.99, 10.26, 65.47, 0, 1], img: 'tryon', name: { en: 'Try-on island', id: 'Meja coba' } },
  { n: 7, d5: [321.0, -167.9, 165.5, 53.11, 0, 90, 0.0657, 1], name: { en: 'Consultation and brand wall', id: 'Konsultasi dan dinding brand' } },
  { n: 9, d5: [388.7, -457.6, 176.7, -59.45, 0, 121.89, 0.0129, 1], name: { en: 'Left display wall', id: 'Dinding display kiri' } },
  { n: 10, d5: [661.8, 69.0, 155.7, 123.25, 0, 90, 0.0977, 1.8], name: { en: 'Brand lightboxes', id: 'Lightbox brand' } },
  { n: 11, d5: [355.6, 246.4, 167.9, -50.99, 0, 90, 0.0287, 1.8], img: 'consult', name: { en: 'Counter and consultation', id: 'Kasir dan konsultasi' } },
  { n: 12, d5: [265.4, -204.4, 189.2, -0.95, 0, 121.89, 0.0683, 1, 1.044], name: { en: 'Central axis', id: 'Sumbu tengah' } },
  { n: 13, d5: [593.5, 27.5, 189.2, -90.52, 0, 54.43, 0.0026, 3.5, 3.566], name: { en: 'Islands and left wall', id: 'Meja display dan dinding kiri' } },
  { n: 14, d5: [526.0, -250.6, 195.2, 90.21, 0, 54.43, 0.0105, 3.5, 4.175], name: { en: 'Right display wall', id: 'Dinding display kanan' } },
  { n: 15, d5: [-14.2, -468.0, 173.2, 0.28, 0, 54.43, 0.0248, 3.5, 3.479], name: { en: 'Into the store from the corridor', id: 'Dari koridor ke dalam toko' } },
  { n: 16, d5: [523.6, -381.4, 163.2, -44.45, 0, 90, 0.0671, 1.8, 1.913], name: { en: 'Display grid', id: 'Grid display' } },
  { n: 17, d5: [478.4, -207.9, 189.2, -0.95, 0, 121.89, 0.0683, 1, 1.044], img: 'reception', full: true, name: { en: 'Reception axis', id: 'Sumbu resepsionis' } },
];

// LED strips placed in D5 (position in model metres, length, axis). They glow on the shelves as in the renders.
// [x, y, z, length, axis] in model metres, converted from the 58 D5 strip lights. axis 'z' runs along the side walls, 'x' along the back partitions.
export const STRIPS = [[0.183,1.65,-4.923,2.6,"z"],[0.179,1.49,-4.923,2.6,"z"],[0.186,1.31,-4.907,2.6,"z"],[0.19,1.14,-4.824,2.6,"z"],[0.204,0.971,-4.855,2.6,"z"],[0.181,0.808,-4.83,2.6,"z"],[0.432,2.325,-7.511,2.22,"z"],[0.442,1.986,-7.504,2.22,"z"],[0.424,1.64,-7.524,2.22,"z"],[0.318,1.31,-7.524,2.22,"z"],[0.377,0.96,-7.514,2.22,"z"],[0.434,2.15,-7.463,2.22,"z"],[0.442,1.815,-7.465,2.22,"z"],[0.442,1.479,-7.461,2.22,"z"],[0.295,1.13,-7.466,2.22,"z"],[0.391,0.798,-7.467,2.22,"z"],[1.6,2.32,-8.458,1.66,"x"],[1.443,2.15,-8.438,2.3,"x"],[1.509,1.99,-8.445,2.3,"x"],[1.444,1.816,-8.445,2.3,"x"],[1.505,1.647,-8.445,2.3,"x"],[1.467,1.475,-8.445,2.3,"x"],[1.506,1.306,-8.445,2.3,"x"],[1.466,1.13,-8.458,2.3,"x"],[1.496,0.96,-8.447,2.3,"x"],[1.47,0.79,-8.462,2.3,"x"],[8.715,2.324,-8.465,1.66,"x"],[8.558,2.154,-8.445,2.3,"x"],[8.624,1.994,-8.452,2.3,"x"],[8.56,1.82,-8.452,2.3,"x"],[8.621,1.651,-8.452,2.3,"x"],[8.583,1.479,-8.452,2.3,"x"],[8.621,1.309,-8.452,2.3,"x"],[8.582,1.134,-8.466,2.3,"x"],[8.612,0.964,-8.454,2.3,"x"],[8.585,0.794,-8.47,2.3,"x"],[9.822,1.643,-5.915,5.17,"z"],[9.818,1.483,-5.915,5.17,"z"],[9.828,1.133,-5.816,5.17,"z"],[9.826,0.978,-5.847,5.17,"z"],[9.82,0.801,-5.822,5.17,"z"],[9.825,1.303,-5.899,5.17,"z"]];
// Square light frames over the islands and the consult desk (Strip Light 1 in D5): [x0, x1, z0, z1] at y = 1.876.
export const FRAMES = [[2.199, 2.885, -5.243, -4.566], [2.182, 2.867, -7.045, -6.367], [7.077, 7.762, -7.227, -6.549], [8.175, 8.861, -7.204, -6.527]];

// UI strings
export const UI = {
  en: {
    loading: 'Loading the store model', loadingMall: 'Loading the mall around it…', ready: 'Ready',
    analysis: 'Analysis', layers: 'Layers',
    play: 'Play the design story', prev: 'Previous stage', next: 'Next stage', stage: 'Stage', of: 'of', nextUp: 'Next',
    tSummary: 'Summary', tElement: 'Element',
    v3d: 'Orbit', vPlan: 'Plan', vWalk: 'Walk', vMeasure: 'Measure', vLabels: 'Labels', vReset: 'Reset view', vFull: 'Full screen', vCompare: 'Compare with render',
    lCeiling: 'Ceiling', lZones: 'Zones on the floor', lShadows: 'Soft shadows', lRefl: 'Floor reflections', lGlow: 'Light glow', quality: 'Image quality', hi: 'High', fast: 'Fast',
    measureHint: 'Click two points on the model to measure. Esc clears.',
    walkHint: 'Drag to look · W A S D or arrows to move · double-click the floor to walk there',
    planHint: 'Plan cut at 1.40 m above the floor. Zones are planning areas drawn over the model.',
    viewHint: 'D5 camera · drag to look around',
    pick: 'Pick a numbered marker in the model, or a zone in the Analysis panel.',
    flyTo: 'Fly to', isolate: 'Isolate', showAll: 'Show all', measured: 'measured from the 3D model',
    matchView: 'Go to this view', compare: 'Compare with real-time', close: 'Close', exactCam: 'Exact D5 camera', d5preview: 'D5 viewport preview',
    wipe: 'Drag to wipe between the render and the real-time model',
    langBtn: 'ID', area: 'Area', share: 'Share of unit',
    whole: 'Whole', exploded: 'Exploded', plan: 'Plan', views: 'D5 views', vExplode: 'Explode',
    explodeHint: 'The store pulled apart into its layers: floor, interior, ceiling frame and light panels.',
    tris: 'triangles drawn in real time',
    insp: 'Inspector', clear: 'Clear', story: 'Play the story', walkIn: 'Walk inside', zonesN: 'zones', markersN: 'markers', unitArea: 'unit area', frontage: 'frontage', depth: 'depth', clearH: 'clear height', designBy: 'Design', concept: 'Concept · four keywords', zoning: 'Zoning & program', materials: 'Materials from D5', overview: 'Overview', size: 'Size', extents: 'Group extents',
    matNote: 'Roughness, metalness, specular, glass and glow values are read from the D5 project file (Render Seis Mall). Real-time light is an approximation of D5’s path tracing.',
  },
  id: {
    loading: 'Memuat model toko', loadingMall: 'Memuat mal di sekitarnya…', ready: 'Siap',
    analysis: 'Analisis', layers: 'Layer',
    play: 'Putar cerita desain', prev: 'Tahap sebelumnya', next: 'Tahap berikutnya', stage: 'Tahap', of: 'dari', nextUp: 'Berikutnya',
    tSummary: 'Ringkasan', tElement: 'Elemen',
    v3d: 'Orbit', vPlan: 'Denah', vWalk: 'Jelajah', vMeasure: 'Ukur', vLabels: 'Label', vReset: 'Atur ulang', vFull: 'Layar penuh', vCompare: 'Bandingkan dengan render',
    lCeiling: 'Plafon', lZones: 'Zona di lantai', lShadows: 'Bayangan lembut', lRefl: 'Pantulan lantai', lGlow: 'Pendar cahaya', quality: 'Kualitas gambar', hi: 'Tinggi', fast: 'Cepat',
    measureHint: 'Klik dua titik pada model untuk mengukur. Esc untuk menghapus.',
    walkHint: 'Seret untuk melihat · W A S D atau panah untuk bergerak · klik ganda lantai untuk berjalan',
    planHint: 'Denah dipotong 1,40 m di atas lantai. Zona adalah area perencanaan yang digambar di atas model.',
    viewHint: 'Kamera D5 · seret untuk melihat sekeliling',
    pick: 'Pilih penanda bernomor pada model, atau zona di panel Analisis.',
    flyTo: 'Terbang ke', isolate: 'Isolasi', showAll: 'Tampilkan semua', measured: 'diukur dari model 3D',
    matchView: 'Ke sudut pandang ini', compare: 'Bandingkan dengan real-time', close: 'Tutup', exactCam: 'Kamera D5 persis', d5preview: 'Pratinjau viewport D5',
    wipe: 'Geser untuk membandingkan render dan model real-time',
    langBtn: 'EN', area: 'Luas', share: 'Porsi unit',
    whole: 'Utuh', exploded: 'Diurai', plan: 'Denah', views: 'Sudut D5', vExplode: 'Urai',
    explodeHint: 'Toko diurai menjadi lapisannya: lantai, interior, rangka plafon, dan panel lampu.',
    tris: 'segitiga dirender real-time',
    insp: 'Inspeksi', clear: 'Hapus', story: 'Putar cerita', walkIn: 'Jelajah ke dalam', zonesN: 'zona', markersN: 'penanda', unitArea: 'luas unit', frontage: 'lebar muka', depth: 'kedalaman', clearH: 'tinggi bersih', designBy: 'Desain', concept: 'Konsep · empat kata kunci', zoning: 'Zonasi & program', materials: 'Material dari D5', overview: 'Ikhtisar', size: 'Ukuran', extents: 'Batas kelompok',
    matNote: 'Nilai roughness, metalness, specular, kaca, dan pendar diambil dari file proyek D5 (Render Seis Mall). Cahaya real-time adalah pendekatan dari path tracing D5.',
  },
};

export const BRIEF = {
  background: {
    en: 'Optik Seis is one of the first optical stores in Indonesia. As times and consumer behaviour change, especially among the younger generation, its image and appearance have started to feel less relevant, and it struggles to compete with optical brands that look more modern and have a stronger character.',
    id: 'Optik Seis adalah salah satu toko optik pertama di Indonesia. Seiring perubahan zaman dan perilaku konsumen, terutama generasi muda, citra dan tampilannya mulai terasa kurang relevan dan sulit bersaing dengan brand optik yang lebih modern dan berkarakter kuat.',
  },
  goal: {
    en: 'Not just a store and an optical service: Seis can become a lifestyle, with its own appeal, and can also attract and support local artists.',
    id: 'Bukan sekadar toko dan layanan optik: Seis bisa menjadi gaya hidup, dengan daya tarik sendiri, sekaligus menarik dan mendukung seniman lokal.',
  },
  inspiration: {
    en: 'Inspired by Gentle Monster stores in several parts of the world. Four of their qualities are applied to Optik Seis.',
    id: 'Terinspirasi dari toko Gentle Monster di berbagai belahan dunia. Empat karakternya diterapkan pada Optik Seis.',
  },
};

export const PILLARS = [
  { id: 'futuristic', name: { en: 'Futuristic', id: 'Futuristik' }, view: 4,
    text: { en: 'A luminous grid ceiling and Klein-blue portals make the whole unit read as one lit object from the corridor.', id: 'Plafon grid bercahaya dan portal biru Klein membuat seluruh unit terbaca sebagai satu objek bercahaya dari koridor.' } },
  { id: 'industrial', name: { en: 'Industrial', id: 'Industrial' }, view: 1,
    text: { en: 'Mirror-chrome hangers, brushed stainless and a black-metal slatted sign band keep the structure visible.', id: 'Penggantung krom cermin, stainless brushed, dan band papan nama logam hitam bersirip membiarkan struktur terlihat.' } },
  { id: 'experimental', name: { en: 'Experimental', id: 'Eksperimental' }, view: 16,
    text: { en: 'Gridded display walls lit by LED strips turn frames into objects in a gallery rather than stock on a shelf.', id: 'Dinding display bergrid yang diterangi strip LED menjadikan frame sebagai objek galeri, bukan stok di rak.' } },
  { id: 'art', name: { en: 'Art installation', id: 'Instalasi seni' }, view: 12,
    text: { en: 'The glossy blue counter, the logo totems and the logo wall act as installations on the central axis.', id: 'Meja kasir biru glossy, totem logo, dan dinding logo berperan sebagai instalasi di sumbu tengah.' } },
];

// Materials as set in D5 (Render Seis Mall/asset/d5a/.../info.json). m: SketchUp / GLB material names it applies to.
// rough, metal, spec (D5 specular, 0.5 = default) and emissive are D5's own values; glass = D5 glass opacity
// (1 = fully clear). Colours come from D5 or from the SketchUp texture. First match wins.
export const LOOK = [
  { m: ['G557160'], d5: 'G557160 - Austin White', color: '#f4f2ee', rough: 0.02, metal: 0.67, spec: 0.3, floor: true, group: 'floor' },
  { m: ['Mirror'], d5: 'Mirror Silver', color: '#ffffff', rough: 0.0, metal: 1, group: 'chrome' },
  { m: ['Color M05'], d5: 'Silver brushed stainless steel', color: '#e6e8ea', rough: 0.03, metal: 1, spec: 1, group: 'chrome' },
  { m: ['Color M03'], d5: 'Frosted Silver', color: '#dbdbdb', rough: 0.5, metal: 0.99, group: 'chrome' },
  { m: ['Color M06'], d5: 'Black metal', color: '#2a2b2d', rough: 0.2, metal: 0.99, spec: 1, group: 'black' },
  { m: ['Color I05'], d5: '[Color I05]', color: '#0000ff', rough: 0.0, metal: 0.14, spec: 0.75, group: 'blue' },
  { m: ['Color I07'], d5: '[Color I07]', color: '#2222ff', rough: 0.0, metal: 0.21, spec: 0.3, group: 'blue' },
  { m: ['Color H01'], d5: '[Color H01] · emissive 1.2', color: '#ffffff', rough: 0.4, emissive: 1.2, group: 'light' },
  { m: ['Color L02'], d5: '[Color L02]', color: '#ffffff', rough: 0.27, metal: 0.14, spec: 0.95, group: 'white' },
  { m: ['[Translucent Glass Blue]', '[Translucent_Glass_Gray]', 'Sky_Reflection'], d5: 'Normal Glass', color: '#ffffff', rough: 0.01, glass: 1.0, group: 'glass' },
  { m: ['[Translucent Glass Gray]'], d5: '[Translucent Glass Gray]', color: '#e3e3e3', rough: 0.0, glass: 0.5, ior: 1.65, group: 'glass' },
  { m: ['[Translucent_Glass_Blue]1'], d5: '[Translucent_Glass_Blue]1', color: '#8d929d', rough: 0.0, glass: 0.54, group: 'glass' },
  { m: ['[Translucent_Glass_Blue]'], d5: '[Translucent_Glass_Blue]', color: '#6494ec', rough: 0.0, glass: 0.5, group: 'glass' },
  { m: ['glass window'], d5: 'glass window', color: '#999299', rough: 0.0, glass: 0.5, group: 'glass' },
  { m: ['Glass1'], d5: 'Glass1', color: '#ffffff', rough: 0.0, glass: 0.88, group: 'glass' },
  { m: ['*15'], d5: 'Material15', color: '#4a1e79', rough: 0.0, glass: 0.77, group: 'glass' },
  { m: ['AICA AS-13000'], d5: 'AICA AS-13000 KM Glossy Choke White', rough: 0.4, spec: 0.3, group: 'white' },
  { m: ['Metal Silver]', 'Vienna walnut'], d5: 'fluted panels', rough: 0.4, spec: 0.3, group: 'white' },
  { m: ['Diorama wall'], d5: '(crop wall)', color: '#cfd2d8', rough: 0.9, single: true, group: 'other' },
  { m: [''], exact: true, d5: 'Lightweight Concrete', color: '#bdbdbd', rough: 0.85, spec: 0.33, concrete: true, group: 'concrete' },
];
export const LOOK_DEFAULT = { rough: 0.4, metal: 0, spec: 0.3 };   // D5's value on every other SketchUp colour

// Material families shown in the Analysis panel; clicking one highlights it in the model.
export const MATS = [
  { id: 'chrome', name: { en: 'Mirror chrome & stainless', id: 'Krom cermin & stainless' }, css: 'linear-gradient(100deg,#8fa7bd 0%,#f4f7fa 22%,#5d6b78 40%,#ffffff 58%,#9aa6b2 78%,#ffffff 100%)',
    d5: 'Mirror Silver · metallic 1, roughness 0 — Silver brushed stainless · metallic 1, roughness 0 — Frosted Silver · metallic 0.99, roughness 1',
    text: { en: 'Hangers, frames, display edges and the light canopy. In D5 these are true metals, so they mirror the store.', id: 'Penggantung, rangka, tepi display, dan kanopi lampu. Di D5 ini logam murni, jadi memantulkan isi toko.' } },
  { id: 'black', name: { en: 'Black metal', id: 'Logam hitam' }, css: 'linear-gradient(100deg,#111 0%,#4a4c50 35%,#141414 60%,#3a3c40 100%)',
    d5: 'Black metal · metallic 0.99, roughness 0.2, specular 1',
    text: { en: 'The slatted sign band and its fins: dark but reflective, so the slats catch the corridor light.', id: 'Band papan nama dan siripnya: gelap tapi memantul, sehingga sirip menangkap cahaya koridor.' } },
  { id: 'blue', name: { en: 'Glossy Klein blue', id: 'Biru Klein glossy' }, css: 'radial-gradient(circle at 30% 30%,#5a66ff,#0010ff 55%,#00079a)',
    d5: '[Color I05] · roughness 0, metallic 0.14, specular 0.75',
    text: { en: 'Portals, counter and totems: roughness 0, so they read like lacquer and mirror in the floor.', id: 'Portal, kasir, dan totem: roughness 0, sehingga tampak seperti lacquer dan terpantul di lantai.' } },
  { id: 'floor', name: { en: 'Mirror-gloss floor', id: 'Lantai glossy cermin' }, css: 'linear-gradient(180deg,#ffffff,#e9ecef 55%,#c9ced3)',
    d5: 'G557160 Austin White · metallic 0.67, roughness 0',
    text: { en: 'The white floor reflects almost like a mirror; this is where the blue counter and the ceiling repeat.', id: 'Lantai putih memantul hampir seperti cermin; di sinilah kasir biru dan plafon terulang.' } },
  { id: 'light', name: { en: 'Backlit ceiling & LED', id: 'Plafon menyala & LED' }, css: 'radial-gradient(circle at 50% 40%,#ffffff 0 45%,#e8eef5 70%,#c9d3de)',
    d5: '[Color H01] · emissive 1.2 · 58 LED strip lights at 30 cd',
    text: { en: 'The ceiling panels glow and LED strips line every shelf of the display walls and partitions.', id: 'Panel plafon menyala dan strip LED berjajar di setiap rak dinding display dan partisi.' } },
  { id: 'glass', name: { en: 'Clear & tinted glass', id: 'Kaca bening & berwarna' }, css: 'linear-gradient(135deg,rgba(230,240,250,.9),rgba(160,185,215,.6) 50%,rgba(240,246,252,.9))',
    d5: 'Normal Glass · roughness 0.01 — Translucent Glass Gray · opacity 0.5, IOR 1.65',
    text: { en: 'Lenses, display covers and the glass on the totems.', id: 'Lensa, penutup display, dan kaca pada totem.' } },
  { id: 'concrete', name: { en: 'Lightweight concrete', id: 'Beton ringan' }, css: 'radial-gradient(circle at 30% 30%,#d4d4d4,#b3b3b3 60%,#9a9a9a)',
    d5: 'Lightweight Concrete · specular 0.33 (D5 library material)',
    text: { en: 'Unpainted faces of the mall and the sign letters carry D5’s lightweight concrete.', id: 'Permukaan mal yang tidak bercat dan huruf papan nama memakai beton ringan dari D5.' } },
];

// Zones: planning rectangles drawn over the model [x0, x1, z0, z1]. Areas are computed from these.
export const ZONES = [
  { id: 'entrance', color: '#1f2dff', r: [1.0, 9.0, -4.6, -3.62], groups: ['int_totems', 'store_facade'], hot: 'totems',
    name: { en: 'Threshold & totems', id: 'Ambang & totem' },
    text: { en: 'An open front with no glazing. Three blue logo totems mark the threshold and split the flow left and right.', id: 'Muka toko terbuka tanpa kaca. Tiga totem logo biru menandai ambang dan membagi arus ke kiri dan kanan.' } },
  { id: 'wallL', color: '#5b6cff', r: [0, 1.0, -8.57, -3.62], groups: ['int_wall_L'], hot: 'wallL',
    name: { en: 'Display wall, left', id: 'Dinding display kiri' },
    text: { en: 'Gridded white shelving with LED-lit shelves along the left party wall, with brand lightboxes above.', id: 'Rak putih bergrid dengan rak berlampu LED di sepanjang dinding kiri, dengan lightbox brand di atasnya.' } },
  { id: 'islands', color: '#8a96ff', r: [1.0, 3.6, -8.57, -4.6], groups: ['int_islands'], hot: 'islands',
    name: { en: 'Try-on islands', id: 'Meja coba' },
    text: { en: 'Two fluted islands with plinths for featured frames, under square light frames.', id: 'Dua meja bergerigi dengan plint untuk frame unggulan, di bawah rangka lampu persegi.' } },
  { id: 'counter', color: '#1f2dff', r: [3.6, 6.4, -7.0, -4.6], groups: ['int_counter'], hot: 'counter',
    name: { en: 'Signature counter', id: 'Meja kasir ikonik' },
    text: { en: 'The glossy Klein-blue counter with the logo sits on the central axis, the first object you meet.', id: 'Meja kasir biru Klein glossy dengan logo berada di sumbu tengah, objek pertama yang ditemui.' } },
  { id: 'consult', color: '#8a96ff', r: [6.4, 9.0, -8.57, -4.6], groups: ['int_consult'], hot: 'consult',
    name: { en: 'Consultation', id: 'Konsultasi' },
    text: { en: 'A fluted desk with chairs for fitting and advice, on the way to the eye test room.', id: 'Meja bergerigi dengan kursi untuk fitting dan konsultasi, searah menuju ruang periksa mata.' } },
  { id: 'wallR', color: '#5b6cff', r: [9.0, 10, -8.57, -3.62], groups: ['int_wall_R'], hot: 'wallR',
    name: { en: 'Display wall, right', id: 'Dinding display kanan' },
    text: { en: 'The mirror of the left wall: LED-lit shelving and four brand lightboxes.', id: 'Cerminan dinding kiri: rak berlampu LED dan empat lightbox brand.' } },
  { id: 'reception', color: '#0b17a8', r: [3.65, 6.35, -10.75, -7.0], groups: ['int_reception', 'int_partition'], hot: 'reception',
    name: { en: 'Reception & logo wall', id: 'Resepsionis & dinding logo' },
    text: { en: 'A white reception desk framed by a fluted portal and a hanging light canopy closes the central axis.', id: 'Meja resepsionis putih dibingkai portal bergerigi dan kanopi lampu gantung menutup sumbu tengah.' } },
  { id: 'staff', color: '#7b8088', r: [0, 3.65, -11.22, -8.57], groups: ['int_staff'], hot: 'staff', approx: true,
    name: { en: 'Staff only', id: 'Khusus staf' },
    text: { en: 'Back-of-house room behind the left partition, entered beside the reception.', id: 'Ruang belakang di balik partisi kiri, dimasuki dari samping resepsionis.' } },
  { id: 'eyetest', color: '#0b17a8', r: [6.35, 10, -11.22, -8.57], groups: ['int_eyetest'], hot: 'eyetest', approx: true,
    name: { en: 'Eye test room', id: 'Ruang periksa mata' },
    text: { en: 'The optical service at the back right, with the refraction set-up and stools.', id: 'Layanan optik di belakang kanan, dengan perangkat refraksi dan kursi.' } },
];

// Numbered markers. view: the D5 scene that shows it best.
export const HOTS = [
  { id: 'facade', p: [5, 3.3, -3.18], zone: 'entrance', groups: ['store_facade'], view: 2,
    name: { en: 'Storefront', id: 'Fasad toko' },
    text: { en: 'Two glossy Klein-blue portals frame a black-metal slatted band carrying the "OPTIK SEIS" letters. The front stays open to the corridor.', id: 'Dua portal biru Klein glossy membingkai band logam hitam bersirip dengan huruf "OPTIK SEIS". Bagian depan terbuka ke koridor.' },
    dims: '10.00 × 3.30 m', mats: ['blue', 'black', 'concrete'] },
  { id: 'totems', p: [5.1, 1.5, -3.75], zone: 'entrance', groups: ['int_totems'], view: 1,
    name: { en: 'Logo totems', id: 'Totem logo' },
    text: { en: 'Three blue glass totems on brushed stainless bases. They display frames and carry the logo at eye level.', id: 'Tiga totem kaca biru di atas alas stainless brushed. Memajang frame dan membawa logo setinggi mata.' },
    dims: '3 × ≈0.29 × 0.28 m, 1.20 m', mats: ['blue', 'chrome', 'glass'] },
  { id: 'counter', p: [5.05, 1.1, -5.8], zone: 'counter', groups: ['int_counter'], view: 12,
    name: { en: 'Signature counter', id: 'Meja kasir ikonik' },
    text: { en: 'Glossy Klein-blue counter with the logo, mirrored in the floor.', id: 'Meja kasir biru Klein glossy dengan logo, terpantul di lantai.' },
    dims: '2.32 × 0.90 m, 0.75 m', mats: ['blue', 'floor'] },
  { id: 'islands', p: [2.54, 1.1, -5.8], zone: 'islands', groups: ['int_islands'], view: 6,
    name: { en: 'Try-on islands', id: 'Meja coba' },
    text: { en: 'Fluted white islands with plinths that lift featured frames to hand height.', id: 'Meja putih bergerigi dengan plint yang mengangkat frame unggulan setinggi tangan.' },
    dims: '2 × 0.90 × 0.90 m, 0.75 m', mats: ['light', 'chrome'] },
  { id: 'wallL', p: [0.4, 1.75, -6.0], zone: 'wallL', groups: ['int_wall_L'], view: 9,
    name: { en: 'Display wall, left', id: 'Dinding display kiri' },
    text: { en: 'Open grid shelving with an LED strip under every shelf: each frame is shown face-on, like a collection.', id: 'Rak grid terbuka dengan strip LED di bawah setiap rak: setiap frame tampil menghadap depan, seperti koleksi.' },
    mats: ['light', 'chrome'] },
  { id: 'wallR', p: [9.6, 1.75, -5.8], zone: 'wallR', groups: ['int_wall_R'], view: 14,
    name: { en: 'Display wall, right', id: 'Dinding display kanan' },
    text: { en: 'The same system on the right, ending at the consultation desk.', id: 'Sistem yang sama di sisi kanan, berakhir di meja konsultasi.' },
    mats: ['light', 'chrome'] },
  { id: 'lightbox', p: [9.7, 2.6, -5.2], zone: 'wallR', groups: [], need: ['int_wall_R'], view: 10,
    name: { en: 'Brand lightboxes', id: 'Lightbox brand' },
    text: { en: 'Six brand panels set in a row above the display walls.', id: 'Enam panel brand berderet di atas dinding display.' },
    dims: '6 × 0.70 × 0.30 m' },
  { id: 'consult', p: [7.85, 1.1, -6.86], zone: 'consult', groups: ['int_consult'], view: 11,
    name: { en: 'Consultation desk', id: 'Meja konsultasi' },
    text: { en: 'Fitting and advice at a fluted desk, with chairs on both sides.', id: 'Fitting dan konsultasi di meja bergerigi, dengan kursi di kedua sisi.' },
    dims: '1.78 × 0.90 m, 0.75 m', mats: ['light'] },
  { id: 'reception', p: [5.0, 2.7, -9.62], zone: 'reception', groups: ['int_reception', 'int_partition'], view: 17,
    name: { en: 'Reception & logo wall', id: 'Resepsionis & dinding logo' },
    text: { en: 'The glossy blue logo sits in a fluted white portal between the "Staff only" and "Eye test" signs.', id: 'Logo biru glossy berada di portal putih bergerigi di antara papan "Staff only" dan "Eye test".' },
    dims: '1.15 × 0.72 m', mats: ['blue'] },
  { id: 'canopy', p: [5.0, 2.85, -7.4], zone: 'reception', groups: [], need: ['store_ceiling'], view: 4,
    name: { en: 'Light canopy', id: 'Kanopi lampu' },
    text: { en: 'A frosted-silver canopy with a glowing edge hangs over the approach to reception.', id: 'Kanopi frosted silver dengan tepi menyala menggantung di jalur menuju resepsionis.' },
    dims: '1.30 × 2.12 m', mats: ['chrome', 'light'] },
  { id: 'eyetest', p: [8.2, 1.5, -10.2], zone: 'eyetest', groups: ['int_eyetest'],
    name: { en: 'Eye test room', id: 'Ruang periksa mata' },
    text: { en: 'Refraction unit, stools and control panel behind the right partition.', id: 'Unit refraksi, kursi, dan panel kontrol di balik partisi kanan.' } },
  { id: 'staff', p: [1.6, 1.5, -10.0], zone: 'staff', groups: ['int_staff'],
    name: { en: 'Staff only', id: 'Khusus staf' },
    text: { en: 'Back-of-house room behind the left partition.', id: 'Ruang belakang di balik partisi kiri.' } },
  { id: 'ceiling', p: [5.0, 3.1, -6.2], zone: null, groups: ['store_ceiling'], view: 4,
    name: { en: 'Backlit grid ceiling', id: 'Plafon grid menyala' },
    text: { en: 'A field of glowing panels (emissive 1.2 in D5) in a stainless grid gives even, shadow-free light for choosing frames.', id: 'Hamparan panel menyala (emissive 1,2 di D5) dalam grid stainless memberi cahaya merata tanpa bayangan untuk memilih frame.' },
    dims: '+3.07 m', mats: ['light', 'chrome'] },
];

// Design story (top bar), seen from inside the mall. view: D5 scene number for the camera.
export const STORY = [
  { t: { en: 'The site', id: 'Lokasi' }, view: 3,
    why: { en: 'Unit 103 sits on the ground floor of Java Supermall, Semarang: a 10 m frontage between two tenants, facing the corridor under the atrium.', id: 'Unit 103 berada di lantai dasar Java Supermall, Semarang: muka 10 m di antara dua tenant, menghadap koridor di bawah atrium.' },
    nx: { en: 'What the brand needs.', id: 'Kebutuhan brand.' },
    show: [], clay: [], fx: ['unit'] },
  { t: { en: 'The brief', id: 'Brief' }, view: 15,
    why: { en: 'One of the first optical stores in Indonesia, now losing younger shoppers to brands with a stronger character. The aim: a store that works as a lifestyle place.', id: 'Salah satu toko optik pertama di Indonesia, kini kehilangan pembeli muda ke brand yang lebih berkarakter. Tujuannya: toko yang menjadi tempat gaya hidup.' },
    nx: { en: 'The unit is divided into zones.', id: 'Unit dibagi menjadi zona.' },
    show: ['int_partition', 'int_staff', 'int_eyetest', 'int_reception'], clay: ['*'], fx: ['unit'] },
  { t: { en: 'Zoning', id: 'Zonasi' }, cam: [5.05, 2.95, -2.9, 5.05, 0.1, -7.6, 62],
    why: { en: 'Selling in front, service behind. Displays line both party walls; the counter holds the centre; consultation, reception and the eye test room step back toward the rear.', id: 'Penjualan di depan, layanan di belakang. Display di kedua dinding; kasir di tengah; konsultasi, resepsionis, dan ruang periksa mata mundur ke belakang.' },
    nx: { en: 'The storefront goes up.', id: 'Fasad dibangun.' },
    show: ['int_partition', 'int_staff', 'int_eyetest', 'int_reception'], clay: ['*'], fx: ['zones'], noCeiling: true },
  { t: { en: 'Storefront', id: 'Fasad' }, view: 1,
    why: { en: 'Glossy Klein-blue portals and a black-metal slatted band: a strong, simple sign that reads from far down the corridor.', id: 'Portal biru Klein glossy dan band logam hitam bersirip: penanda kuat dan sederhana yang terbaca dari ujung koridor.' },
    nx: { en: 'Display walls along both sides.', id: 'Dinding display di kedua sisi.' },
    show: ['store_facade', 'int_totems', 'int_partition', 'int_staff', 'int_eyetest', 'int_reception'], clay: ['int_partition', 'int_staff', 'int_eyetest', 'int_reception'], arrive: { store_facade: 'grow', int_totems: 'grow' } },
  { t: { en: 'Display walls', id: 'Dinding display' }, view: 14,
    why: { en: 'Grid shelving with an LED strip under every shelf runs the full depth of both walls, topped by a row of brand lightboxes.', id: 'Rak grid dengan strip LED di bawah setiap rak sepanjang kedua dinding, dengan deretan lightbox brand di atasnya.' },
    nx: { en: 'Objects in the middle.', id: 'Objek di tengah.' },
    show: ['store_facade', 'int_totems', 'int_wall_L', 'int_wall_R', 'int_partition', 'int_staff', 'int_eyetest', 'int_reception'], clay: ['int_staff', 'int_eyetest', 'int_reception'], arrive: { int_wall_L: 'grow', int_wall_R: 'grow', int_partition: 'grow' } },
  { t: { en: 'Counter & islands', id: 'Kasir & meja display' }, view: 12,
    why: { en: 'The glossy blue counter is placed on the axis like an installation; fluted islands and the consult desk sit either side of it.', id: 'Meja kasir biru glossy diletakkan di sumbu seperti instalasi; meja display bergerigi dan meja konsultasi di kedua sisinya.' },
    nx: { en: 'Light from above.', id: 'Cahaya dari atas.' },
    show: ['store_facade', 'int_totems', 'int_wall_L', 'int_wall_R', 'int_partition', 'int_counter', 'int_islands', 'int_consult', 'int_staff', 'int_eyetest', 'int_reception'], clay: ['int_staff', 'int_eyetest'], arrive: { int_counter: 'drop', int_islands: 'drop', int_consult: 'drop' } },
  { t: { en: 'Ceiling & light', id: 'Plafon & cahaya' }, view: 4,
    why: { en: 'A backlit grid ceiling at +3.07 m lights the store evenly; a stainless canopy marks the reception.', id: 'Plafon grid menyala di +3,07 m menerangi toko secara merata; kanopi stainless menandai resepsionis.' },
    nx: { en: 'The back of house.', id: 'Area belakang.' },
    show: ['*'], clay: ['int_staff', 'int_eyetest'], arrive: { store_ceiling: 'drop', int_overhead: 'drop' } },
  { t: { en: 'Service at the back', id: 'Layanan di belakang' }, view: 17,
    why: { en: 'Reception closes the central axis under its logo wall, with the staff room on the left and the eye test room on the right.', id: 'Resepsionis menutup sumbu tengah di bawah dinding logo, dengan ruang staf di kiri dan ruang periksa mata di kanan.' },
    nx: { en: 'The finished store.', id: 'Toko selesai.' },
    show: ['*'] },
  { t: { en: 'Final design', id: 'Desain akhir' }, view: 2,
    why: { en: 'The redesigned Optik Seis in its mall: one bright, blue-framed object on the corridor, with every part open to explore.', id: 'Optik Seis hasil redesain di dalam mal: satu objek terang berbingkai biru di koridor, dengan setiap bagian terbuka untuk dijelajahi.' },
    nx: null, final: true, show: ['*'] },
];
