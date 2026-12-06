// Micro House with RUSPIN · interactive 3D viewer (three.js). Content, D5 cameras and D5 materials live in content.js.
// Same viewer system as the Optik Seis project: analysis left, inspector right, card bottom-left, tools right.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PROJECT, MODELS, SITEPLAN, D5MAP, VIEWS, LIGHTS, UI, BRIEF, PILLARS, SITE, LOOK, LOOK_DEFAULT, MATS, KINDS, ZONES, HOTS, CARD, CUTS } from './content.js';

{
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let lang = 'en';
try { lang = localStorage.getItem('mh-lang') || ((navigator.language || '').toLowerCase().startsWith('id') ? 'id' : 'en'); } catch (e) { /* storage blocked */ }
const L = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? (o[lang] ?? o.en) : o);
const t = (k) => UI[lang]?.[k] ?? UI.en[k] ?? k;
const nf = (v, d = 2) => Number(v).toLocaleString(lang === 'id' ? 'id-ID' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const LOT = PROJECT.lot, BODY = PROJECT.body, LV = PROJECT.levels;
const LW = LOT.x1 - LOT.x0, LD = LOT.z1 - LOT.z0, BW = BODY.x1 - BODY.x0, BD = BODY.z1 - BODY.z0;
const HCX = (BODY.x0 + BODY.x1) / 2, HCZ = (BODY.z0 + BODY.z1) / 2, LCX = (LOT.x0 + LOT.x1) / 2, LCZ = (LOT.z0 + LOT.z1) / 2;
// site plan → model: x = X + origin.x, z = Y + origin.z; the house of this model sits on lot SITEPLAN.main
const SP = SITEPLAN, toM = (X, Y) => [X + SP.origin.x, Y + SP.origin.z];
const lotCenter = (l) => toM(l.x + l.w / 2, l.y + l.d / 2);
const MAIN_LOT = SP.lots.find((l) => l.n === SP.main), C0 = lotCenter(MAIN_LOT);
const SITE_C = toM(SP.size[0] / 2, SP.size[1] / 2);
const f3 = (v) => v.toFixed(4);
const ease = (k) => (k <= 0 ? 0 : k >= 1 ? 1 : k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const rad = THREE.MathUtils.degToRad, deg = THREE.MathUtils.radToDeg;
const isMobile = () => innerWidth <= 900;

/* ---------- renderer, scene, cameras ---------- */
const canvas = $('#cv');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { $('#ldMsg').textContent = 'WebGL is not available in this browser.'; throw e; }
// picture quality follows the device (a phone or tablet runs Fast), not the window size, so the viewer stays sharp when embedded in a page
const lowPower = matchMedia('(pointer: coarse)').matches;
const S = { zones: false, labels: true, shadows: true, glow: true, ao: true, row: true, lights: true, hq: !lowPower };
if (!S.hq) { S.glow = false; S.ao = false; }
let PR = Math.min(devicePixelRatio || 1, S.hq ? 1.5 : 1.25);
renderer.setPixelRatio(PR);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 0.92;
renderer.localClippingEnabled = true;
renderer.shadowMap.enabled = S.shadows;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
RectAreaLightUniformsLib.init();

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);

// sky: a soft daylight dome, as in the D5 renders (bright haze near the horizon, pale blue overhead)
const SKY = { top: new THREE.Color('#8fb0d6'), mid: new THREE.Color('#dce6ef'), bottom: new THREE.Color('#c9cbc6') };
function skyMat(sunDir) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, toneMapped: true,
    uniforms: { top: { value: SKY.top }, mid: { value: SKY.mid }, bottom: { value: SKY.bottom }, sunDir: { value: sunDir }, sunK: { value: 1 } },
    vertexShader: 'varying vec3 vD; void main() { vD = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }',
    fragmentShader: `uniform vec3 top, mid, bottom, sunDir; uniform float sunK; varying vec3 vD;
      void main() { float h = vD.y; vec3 c = h > 0.0 ? mix(mid, top, pow(clamp(h, 0.0, 1.0), 0.55)) : mix(mid, bottom, clamp(-h * 6.0, 0.0, 1.0));
        float s = max(dot(normalize(vD), sunDir), 0.0); c += vec3(1.0, 0.96, 0.88) * (pow(s, 8.0) * 0.35 + pow(s, 600.0) * 6.0) * sunK;
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
}
// the sun of the D5 scenes sits high (≈66°) behind the row, a little to the left seen from the street
const SUN_DIR = new THREE.Vector3(-0.2, 0.914, -0.36).normalize();
const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), skyMat(SUN_DIR));
sky.frustumCulled = false; scene.add(sky);
{
  const envScene = new THREE.Scene(); const m = skyMat(SUN_DIR); m.uniforms.sunK.value = 0.25; envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), m));
  scene.environment = pmrem.fromScene(envScene, 0.02).texture;
}
scene.environmentIntensity = 0.8;

const cam = new THREE.PerspectiveCamera(60, 1, 0.05, 900);
const ocam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
ocam.up.set(0, 0, -1);
let active = cam;
const controls = new OrbitControls(cam, canvas);
Object.assign(controls, { enableDamping: true, dampingFactor: 0.09, minDistance: 0.3, maxDistance: 45, rotateSpeed: 0.55, zoomSpeed: 0.8, panSpeed: 0.8, maxPolarAngle: Math.PI * 0.94 });
const pcontrols = new OrbitControls(ocam, canvas);
Object.assign(pcontrols, { enableRotate: false, enableDamping: true, screenSpacePanning: true, enabled: false, minZoom: 0.08, maxZoom: 8 });

// light: daylight (sun + sky) outside; inside, the D5 rectangle lights under each ceiling and the side-stair light
const hemi = new THREE.HemisphereLight(0xe8eef6, 0xc2bdb1, 0.88);
const sun = new THREE.DirectionalLight(0xfff4e6, 2.6);
// one shadow map over the whole site
sun.position.copy(SUN_DIR).multiplyScalar(70).add(new THREE.Vector3(SITE_C[0], 0, SITE_C[1])); sun.target.position.set(SITE_C[0], 0, SITE_C[1]);
sun.castShadow = true; sun.shadow.mapSize.set(S.hq ? 4096 : 2048, S.hq ? 4096 : 2048);
Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 26, bottom: -26, near: 20, far: 130 });
sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
scene.add(hemi, sun, sun.target);
const inLights = new THREE.Group(); scene.add(inLights);
for (const [x, y, z, w, d, k] of LIGHTS.rect) {
  const l = new THREE.RectAreaLight(0xfff3e4, k, w, d); l.position.set(x, y - 0.01, z); l.rotation.x = -Math.PI / 2; inLights.add(l);
}
// the 3D cut (Lt 1 / Lt 2 / A–A′ / B–B′): one plane shared by every house material; parked far away when off
const cutPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 1e5), CLIP = [cutPlane];
const clipMat = (m) => { m.clippingPlanes = CLIP; m.clipShadows = true; return m; };
const discMat = clipMat(new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#fff6ea', emissiveIntensity: 4 }));
{
  const g = LIGHTS.spot.map(([x, y, z]) => { const c = new THREE.CircleGeometry(0.055, 24); c.rotateX(Math.PI / 2); c.translate(x, y - 0.004, z); return c; });
  const discs = new THREE.Mesh(mergeGeometries(g), discMat); discs.userData.disc = true; inLights.add(discs);
}

/* ---------- state ---------- */
let mode = 'orbit';           // orbit | plan | walk
let planLv = 1;            // 1 | 2 | 'site'
let cut = null, cutAt = 0, viewSection = false;   // 3D cut (lt1 | lt2 | A | B) and a D5 section view
let selHot = null, selZone = null, selView = null;
let isolate = null, matSel = null, shadowsDirty = true, exTarget = 0, ex = 0;
const exploded = () => exTarget > 0 || ex > 0.002;
const parts = {};
const houseMeshes = [];
let houseRoot = null;
const fx = new THREE.Group(); scene.add(fx);
const PARTS = ['site', 'lt1_floor', 'lt1_struct', 'lt1_walls', 'lt1_int', 'lt2_slab', 'lt2_struct', 'lt2_walls', 'lt2_int', 'roof', 'stair'];
const levelOf = (p) => (p?.startsWith('lt1') ? 1 : p?.startsWith('lt2') ? 2 : 0);
// exploded: ground drops, the upper floor and its Bondek slab rise, the roof rises most, the side stair slides out
const EX = { site: [0, -1.0, 0], lt2_slab: [0, 1.6, 0], lt2_struct: [0, 2.8, 0], lt2_walls: [0, 2.8, 0], lt2_int: [0, 2.8, 0], roof: [0, 4.8, 0], stair: [1.8, 0, 0] };

/* ---------- materials from D5 ---------- */
const iorFromSpec = (s) => { const f = Math.sqrt(0.08 * clamp(s, 0.05, 1)); return (1 + f) / (1 - f); };
const texLoader = new THREE.TextureLoader();
const loadTex = (url, srgb = true) => { const tx = texLoader.load(url, () => { shadowsDirty = true; }); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; tx.anisotropy = 8; return tx; };
// D5 texture files of this scene: [Cladding_Stucco_White], [Tile Limestone Large], concrete (ConcreteBare0145), the road ([Color J08]), grass
const stuccoTex = loadTex('assets/tex/stucco.webp', false), tileTex = loadTex('assets/tex/tile.webp'), concTex = loadTex('assets/tex/concrete.webp', false);

/* Reflections inside: a cube map captured in each floor, box-projected onto the room so floors and gloss
   reflect the room they are in. Outside, everything reflects the sky. */
const BOXES = {
  lt1: { min: new THREE.Vector3(7.01, LV[0].floor, -8.18), max: new THREE.Vector3(10.05, 2.70, -1.90), pos: new THREE.Vector3(8.53, 1.45, -4.9) },
  lt2: { min: new THREE.Vector3(7.01, LV[1].floor, -8.18), max: new THREE.Vector3(10.05, 5.40, -1.90), pos: new THREE.Vector3(8.0, 4.2, -5.6) },
};
const boxU = Object.fromEntries(Object.entries(BOXES).map(([k, b]) => [k, { bpMin: { value: b.min }, bpMax: { value: b.max }, bpPos: { value: b.pos } }]));
const BP_CHUNK = THREE.ShaderChunk.envmap_physical_pars_fragment;
const BP_LINE = 'vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );';
const BP_OK = BP_CHUNK.includes(BP_LINE);
// in the D5 section views (camera clip) the cut walls read as solid dark, as in the renders
const sectionU = { uSection: { value: 0 } };
/* Surface detail, all in the house's own coordinates (vHP), so a turned or mirrored copy on the site gets the same façade:
   - 'stucco': the white paint relief of [Cladding_Stucco_White] as a bump (triplanar), the [Tile Limestone Large] façade band
     as glossy ceramic (clearcoat, D5 roughness 0) with sunken grout joints
   - 'concrete': RUSPIN precast panels, faint pores and roughness changes
   - 'grain': metal, a fine roughness grain so the highlight breaks up as on real sheet
   High quality only for the bump (nine texture reads). */
const MH_COMMON = `
float tileMask = 0.0; float groutMask = 0.0; float ccMask = 1.0; vec2 mhDH = vec2(0.0);
vec3 mhPerturb(vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float fd) {
  vec3 sx = dFdx(surf_pos), sy = dFdy(surf_pos);
  vec3 R1 = cross(sy, surf_norm), R2 = cross(surf_norm, sx);
  float det = dot(sx, R1) * fd;
  vec3 g = sign(det) * (dHdxy.x * R1 + dHdxy.y * R2);
  return normalize(abs(det) * surf_norm - g);
}
float mhGrout(vec2 p) { vec2 q = abs(fract(p / 0.165 + 0.5) - 0.5) * 0.165; return min(q.x, q.y); }`;
function patchMaterial(m, f) {
  m.onBeforeCompile = (sh) => {
    let vs = sh.vertexShader, fs = sh.fragmentShader;
    Object.assign(sh.uniforms, sectionU);
    fs = fs.replace('#include <common>', '#include <common>\nuniform float uSection;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nif (uSection > 0.5 && !gl_FrontFacing) diffuseColor.rgb = vec3(0.035);');
    vs = vs.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; varying vec3 vHP; varying vec3 vHN;\n#ifdef USE_INSTANCING\nattribute vec4 aHouse; attribute vec2 aHouseB;\n#endif')
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
{ vec4 wp = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
 wp = instanceMatrix * wp;
#endif
 vWP = (modelMatrix * wp).xyz; mat3 nm = mat3(modelMatrix);
#ifdef USE_INSTANCING
 nm = nm * mat3(instanceMatrix);
#endif
 vWN = normalize(nm * objectNormal); vHP = vWP; vHN = vWN;
#ifdef USE_INSTANCING
 // copies of the house on the site: back to this house's own frame (turn, mirror) so the façade pattern follows each house
 if (dot(aHouseB, aHouseB) > 0.25) {
   mat2 Mi = mat2(aHouse.z, aHouseB.x, aHouse.w, aHouseB.y);
   vec2 d = Mi * (vWP.xz - aHouse.xy), n = Mi * vWN.xz;
   vHP = vec3(d.x + ${f3(C0[0])}, vWP.y, d.y + ${f3(C0[1])}); vHN = vec3(n.x, vWN.y, n.y);
 }
#endif
}`);
    fs = fs.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN; varying vec3 vHP; varying vec3 vHN;' + MH_COMMON);
    if (f.tex) {
      sh.uniforms.tStucco = { value: stuccoTex }; sh.uniforms.tTile = { value: tileTex }; sh.uniforms.tConc = { value: concTex };
      const T = f.tex;
      // triplanar sample of a height texture h at scale S (metres per repeat), with its screen-space differences for the bump
      const tri = (tex, S, A) => `{ vec3 w = pow(abs(nH), vec3(4.0)); w /= (w.x + w.y + w.z + 1e-4);
          vec2 pa = vHP.zy / ${S}, pb = vHP.xz / ${S}, pc = vHP.xy / ${S};
          float ha = texture2D(${tex}, pa).r, hb = texture2D(${tex}, pb).r, hc = texture2D(${tex}, pc).r;
          hgt = ha * w.x + hb * w.y + hc * w.z;
          #ifdef MH_HQ
          mhDH = ${A} * vec2(
            (texture2D(${tex}, pa + dFdx(pa)).r - ha) * w.x + (texture2D(${tex}, pb + dFdx(pb)).r - hb) * w.y + (texture2D(${tex}, pc + dFdx(pc)).r - hc) * w.z,
            (texture2D(${tex}, pa + dFdy(pa)).r - ha) * w.x + (texture2D(${tex}, pb + dFdy(pb)).r - hb) * w.y + (texture2D(${tex}, pc + dFdy(pc)).r - hc) * w.z);
          // fade the relief out where one pixel covers more than a few texels (far away, grazing): no sparkle on edges
          float fp = max(max(length(fwidth(pa)) * w.x, length(fwidth(pb)) * w.y), length(fwidth(pc)) * w.z);
          mhDH *= clamp(0.012 / max(fp, 1e-6) - 0.5, 0.0, 1.0);
          #endif
        }`;
      let body = '';
      if (T === 'stucco') {
        body = `float hgt = 0.5; ${tri('tStucco', '1.4', '0.0016')}
          diffuseColor.rgb *= mix(0.9, 1.03, smoothstep(0.35, 0.9, hgt));
          ${f.tiles ? `if (vHP.y > 2.69 && vHP.y < 3.61 && vHP.z > -1.83 && vHP.x > 6.88 && vHP.x < 10.18) tileMask = 1.0;
          if (vHP.x > 9.72 && vHP.x < 10.17 && vHP.z > -1.93 && vHP.y < 2.71 && nH.z > 0.5) tileMask = 1.0;
          vec2 tuv = abs(nH.x) > 0.5 ? vHP.zy : abs(nH.y) > 0.5 ? vHP.xz : vHP.xy;
          vec3 tc = texture2D(tTile, tuv / 0.33).rgb * 1.04;
          // grout: 3 mm joints, 1.5 mm deep with a soft arris; fades out where the joints get smaller than a pixel
          float gd = mhGrout(tuv), aa = max(fwidth(gd), 1e-5);
          groutMask = (1.0 - smoothstep(0.0015 - aa, 0.0015 + aa, gd)) * clamp(0.003 / aa, 0.0, 1.0);
          vec2 gx = dFdx(tuv), gy = dFdy(tuv);
          float g0 = smoothstep(0.0012, 0.0032, gd);
          vec2 tDH = 0.0015 * vec2(smoothstep(0.0012, 0.0032, mhGrout(tuv + gx)) - g0, smoothstep(0.0012, 0.0032, mhGrout(tuv + gy)) - g0) * clamp(0.003 / aa, 0.0, 1.0);
          diffuseColor.rgb = mix(diffuseColor.rgb, tc * mix(1.0, 0.82, groutMask), tileMask);
          mhDH = mix(mhDH, tDH, tileMask);
          ccMask = tileMask * (1.0 - groutMask);` : 'ccMask = 0.0;'}`;
      } else if (T === 'concrete') {
        body = `float hgt = 0.5; ${tri('tConc', '1.2', '0.0012')}
          diffuseColor.rgb *= mix(0.93, 1.03, hgt); ccMask = 0.0;`;
      } else if (T === 'grain') {
        body = `float hgt = 0.5; { vec3 w = pow(abs(nH), vec3(4.0)); w /= (w.x + w.y + w.z + 1e-4);
          hgt = texture2D(tConc, vHP.zy / 0.45).r * w.x + texture2D(tConc, vHP.xz / 0.45).r * w.y + texture2D(tConc, vHP.xy / 0.45).r * w.z; }
          diffuseColor.rgb *= mix(0.95, 1.03, hgt); ccMask = 0.0;`;
      }
      fs = fs.replace('#include <common>', '#include <common>\nuniform sampler2D tStucco; uniform sampler2D tTile; uniform sampler2D tConc; float hgtG = 0.5;')
        .replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 nH = normalize(vHN);
          ${body}
          hgtG = hgt; }`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        ${T === 'stucco' ? 'roughnessFactor = mix(roughnessFactor * mix(1.12, 0.9, hgtG), mix(0.05, 0.75, groutMask), tileMask);' : ''}
        ${T === 'concrete' ? 'roughnessFactor *= mix(1.15, 0.85, hgtG);' : ''}
        ${T === 'grain' ? 'roughnessFactor *= mix(1.25, 0.8, hgtG);' : ''}`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        #ifdef MH_HQ
        { vec3 pn = mhPerturb(-vViewPosition, normal, mhDH, faceDirection); normal = normalize(mix(normal, pn, step(0.35, dot(pn, normal)) * 0.9)); }
        #endif`);
    }
    if (f.clearcoat) fs = fs.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat *= ccMask;\n#endif');
    if (f.rv) {
      // roughness follows the texture's own detail (grain, pores, weave): darker than its surroundings reads rougher
      fs = fs.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        #ifdef USE_MAP
        { float lv = dot(sampledDiffuseColor.rgb - texture2D(map, vMapUv, 5.0).rgb, vec3(0.3333));
          roughnessFactor = clamp(roughnessFactor * clamp(1.0 - ${f.rv.toFixed(2)} * lv * 4.0, 0.45, 1.7), 0.03, 1.0); }
        #endif`);
    }
    if (f.glass) {
      // glass: the body fades with opacity, the reflection does not (premultiplied), so panes mirror the sky as in the renders
      fs = fs.replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb = totalDiffuse * diffuseColor.a + totalSpecular + totalEmissiveRadiance;')
        .replace('#include <premultiplied_alpha_fragment>', '');
    }
    if (f.perforated) {
      // D5 'Hexagon Perforated Aluminum Plate': holes punched through the treads (faded out where they get smaller than a pixel)
      fs = fs.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        { vec3 n = abs(normalize(vWN)); if (n.y > 0.6) { vec2 q = vWP.xz / 0.016; q.x += 0.5 * mod(floor(q.y), 2.0);
          float d = length(fract(q) - 0.5), aa = fwidth(q.x); if (aa < 0.35 && d < 0.3) discard; } }`);
    }
    if (f.box && BP_OK) {
      Object.assign(sh.uniforms, boxU[f.box]);
      fs = fs.replace('#include <envmap_physical_pars_fragment>', `uniform vec3 bpMin; uniform vec3 bpMax; uniform vec3 bpPos;
        vec3 boxProject(vec3 v) {
          vec3 a = (bpMax - vWP) / v, b = (bpMin - vWP) / v;
          vec3 t = max(a, b);
          float d = min(min(t.x, t.y), t.z);
          return d > 0.0 ? normalize(vWP + v * d - bpPos) : v;
        }
        ` + BP_CHUNK.replace(BP_LINE, 'reflectVec = boxProject( reflectVec );\n' + BP_LINE));
    }
    if (S.hq) sh.defines = { ...(sh.defines || {}), MH_HQ: '' };
    sh.vertexShader = vs; sh.fragmentShader = fs;
  };
  const key = [f.tex, f.tiles && 'l', f.perforated && 'p', f.box, f.glass && 'g', f.clearcoat && 'c', f.rv && 'r' + f.rv].filter(Boolean).join('') || 'plain';
  m.customProgramCacheKey = () => key + (S.hq ? 'H' : 'L');
}
const lookCache = new Map();
function lookFor(src, layer) {
  const name = (src.name || '').trim() || 'none';
  const rule = LOOK.find((r) => (r.exact ? name === r.m[0] : r.m.some((k) => k && name.includes(k))));
  const R = { ...LOOK_DEFAULT, ...(rule || {}) };
  const lv = levelOf(layer);
  const glossy = R.rough <= 0.3 || (R.metal ?? 0) >= 0.5;
  // indoor surfaces reflect their own floor; walls, glass and everything outside reflect the sky
  const box = lv && (layer.endsWith('_int') || layer === 'lt1_floor' || layer === 'lt2_slab') && (glossy || R.group === 'floor') ? 'lt' + lv : null;
  const key = src.uuid + ':' + (box || '-');
  if (lookCache.has(key)) return lookCache.get(key);
  const keepMap = !(R.tex || (R.metal ?? 0) >= 0.9 || R.glass != null);
  const m = new THREE.MeshPhysicalMaterial({ color: src.color.clone(), map: keepMap ? src.map || null : null, side: THREE.DoubleSide });
  if (R.color) m.color.set(R.color);
  m.roughness = R.rough; m.metalness = R.metal ?? 0; m.ior = R.ior || iorFromSpec(R.spec ?? 0.3);
  if (R.glass != null) {
    m.transparent = true; m.opacity = clamp(0.5 - 0.4 * R.glass, 0.08, 0.5); m.color.lerp(new THREE.Color('#ffffff'), 0.4); m.depthWrite = false;
    m.premultipliedAlpha = true; m.specularIntensity = 1; m.envMapIntensity = 1.25;
  }
  if (R.emissive) { m.emissive.set('#ffffff'); m.emissiveIntensity = R.emissive; }
  // lacquer and glaze: a second, sharper reflection on top (laminate, polished floor, glazed tile)
  if (R.cc) { m.clearcoat = R.cc; m.clearcoatRoughness = R.ccr ?? 0.08; }
  // cloth: a soft rim of light across the weave
  if (R.sheen != null) { m.sheen = 1; m.sheenRoughness = R.sheen; m.sheenColor = m.color.clone().lerp(new THREE.Color('#ffffff'), 0.35).multiplyScalar(0.6); }
  // relief from the D5 texture itself (wood grain, weave, the Bondek ribs)
  if (R.bump && src.map) { m.bumpMap = src.map; m.bumpScale = R.bump; }
  m.userData.box = box;
  clipMat(m);
  m.userData.glass = R.glass != null;
  patchMaterial(m, { tex: R.tex, tiles: R.tiles, perforated: R.perforated, box, glass: R.glass != null, clearcoat: !!R.cc, rv: m.map ? R.rv : 0 });
  m.name = name; m.userData.group = R.group || 'other'; m.userData.d5 = R.d5 || '';
  lookCache.set(key, m);
  return m;
}
const clayMat = new THREE.MeshStandardMaterial({ color: '#eef0f3', roughness: 0.85, metalness: 0, side: THREE.DoubleSide });
const ghostMat = new THREE.MeshBasicMaterial({ color: '#8f9ab0', transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide });

/* ---------- plan drawing: a white sheet with a fine grid, walls cut at 1.40 m in solid blue, the rest in thin blue line ---------- */
const PLAN = { poche: new THREE.Color('#1d2b8f'), fill: new THREE.Color('#ffffff'), floor: new THREE.Color('#f1f4fb'), line: new THREE.Color('#7f8dc8') };
function planMaterial(front) {
  // looking down into a cut wall you see its inside faces: those are painted as the solid section (poche)
  const m = new THREE.MeshBasicMaterial({ color: front, side: THREE.DoubleSide, toneMapped: false });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.poche = { value: PLAN.poche };
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 poche;')
      .replace('#include <color_fragment>', '#include <color_fragment>\nif (!gl_FrontFacing) diffuseColor.rgb = poche;');
  };
  m.customProgramCacheKey = () => 'plan-poche';
  return m;
}
const planFill = planMaterial(PLAN.fill), planFloor = planMaterial(PLAN.floor);
const planFurn = new THREE.MeshBasicMaterial({ color: PLAN.fill, side: THREE.DoubleSide, toneMapped: false });   // furniture stays white, drawn by its outline
const planLineMat = new THREE.LineBasicMaterial({ color: PLAN.line, toneMapped: false });
const planGrid = new THREE.Mesh(new THREE.PlaneGeometry(240, 140), new THREE.ShaderMaterial({
  uniforms: { origin: { value: new THREE.Vector2(LOT.x0, LOT.z1) } },
  vertexShader: 'varying vec2 vXZ; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vXZ = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform vec2 origin; varying vec2 vXZ;
    float grid(float s) { vec2 q = (vXZ - origin) / s; vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q); return 1.0 - min(min(g.x, g.y), 1.0); }
    void main() { vec3 c = vec3(1.0); c = mix(c, vec3(0.918, 0.932, 0.962), grid(0.25)); c = mix(c, vec3(0.835, 0.862, 0.925), grid(1.0)); gl_FragColor = vec4(c, 1.0); }`,
  toneMapped: false,
}));
planGrid.rotation.x = -Math.PI / 2; planGrid.position.set(SITE_C[0], -0.03, SITE_C[1]); planGrid.visible = false; scene.add(planGrid);
const planCut = new THREE.Plane(new THREE.Vector3(0, -1, 0), LV[0].cut);
let planEdges = null;
function buildPlanEdges() {
  planEdges = [];
  for (const m of houseMeshes) {
    const p = m.userData.part;
    if (p === 'roof' || m.userData.bush) continue;
    const n = m.geometry.index ? m.geometry.index.count / 3 : 0;
    if (n > 40000) continue;   // bedding and other dense furniture read as solid fill
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 28), planLineMat);
    e.raycast = () => {}; e.visible = false; m.add(e); planEdges.push(e);
  }
}

function refreshMaterials() {
  for (const mesh of houseMeshes) {
    const p = mesh.userData.part;
    let m = mesh.userData.look;
    if (mode === 'plan' && planLv !== 'site') m = mesh.userData.floor ? planFloor : p.endsWith('_int') || mesh.userData.bush ? planFurn : planFill;
    else if (isolate && !isolate.has(p)) m = ghostMat;
    else if (matSel) m = mesh.userData.look.userData.group === matSel ? mesh.userData.look : ghostMat;
    mesh.material = m;
    mesh.castShadow = m !== ghostMat && !mesh.userData.look.userData.glass;
  }
  syncScene();
  shadowsDirty = true;
}

/* ---------- the site, as drawn in the site plan (Denah Lokasi): roads, paths, garden, open space, Musholla, party walls, outlines, trees ---------- */
const ctxG = new THREE.Group(); scene.add(ctxG);
const rowG = new THREE.Group(); scene.add(rowG);
const siteLines = new THREE.Group(); scene.add(siteLines); siteLines.visible = false;
const treesG = new THREE.Group(); ctxG.add(treesG);
let grassMesh = null;
const siteMats = [];
{
  const [W, D] = SP.size;
  // a flat quad over site rectangle X0..X1 × Y0..Y1 at height y, UVs from site metres
  const quad = (X0, Y0, X1, Y1, y, uvf) => {
    const [x0, z0] = toM(X0, Y0), [x1, z1] = toM(X1, Y1), g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute([x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1], 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute([...uvf(X0, Y0), ...uvf(X1, Y0), ...uvf(X1, Y1), ...uvf(X0, Y1)], 2));
    g.setIndex([0, 3, 2, 0, 2, 1]); return g;
  };
  const grassTex = loadTex('assets/tex/grass.webp'), roadTex = loadTex('assets/tex/road.webp'), pathTex = loadTex('assets/tex/path.webp');
  roadTex.wrapT = THREE.ClampToEdgeWrapping;
  // grass: the D5 [Grass Dark Green] texture, toned down (in the file) to the dry green of the renders
  const grassMat = new THREE.MeshStandardMaterial({ color: '#d9dccb', map: grassTex, bumpMap: grassTex, bumpScale: 1.2, roughness: 1 });
  const lawnMat = grassMat.clone(); lawnMat.color.set('#e6e8d8');
  const gUV = (X, Y) => [X / 1.6, Y / 1.6];
  grassMesh = new THREE.Mesh(quad(-150, -130, 210, 150, -0.02, gUV), grassMat);
  const ground = new THREE.Mesh(quad(0, 0, W, D, -0.005, gUV), lawnMat);
  // roads: the D5 road texture ([Color J08], 'damaged road', roughness 0.72). One repeat ≈ 6.4 m long, 7.1 m across;
  // the 6 m main road shows its two edge lines, the 2.5 m access road takes a band from the middle of the lane
  const roadMat = new THREE.MeshStandardMaterial({ color: '#ffffff', map: roadTex, bumpMap: roadTex, bumpScale: 1.5, roughness: 0.72 });
  const road = new THREE.Mesh(mergeGeometries([
    quad(-2, SP.road.y, W + 2, SP.road.y + SP.road.d, 0.01, (X, Y) => [X / 6.37, 0.13 + ((Y - SP.road.y) / SP.road.d) * 0.32]),
    quad(-8, -40, -2, D + 40, 0.012, (X, Y) => [Y / 6.37, 0.07 + ((X + 8) / 6) * 0.845]),   // the main road (Talok – Karang Tuang), 6 m drawn: its width is not on the plan
  ]), roadMat);
  const c = document.createElement('canvas'); c.width = 64; c.height = 16; const g2 = c.getContext('2d');
  g2.fillStyle = '#b9bbbe'; g2.fillRect(0, 0, 64, 16); g2.fillStyle = '#4b4e52'; for (let i = 0; i < 8; i++) g2.fillRect(i * 8 + 2, 3, 4, 10);
  const gt = new THREE.CanvasTexture(c); gt.wrapS = THREE.RepeatWrapping; gt.colorSpace = THREE.SRGBColorSpace; gt.anisotropy = 4;
  const grates = new THREE.Mesh(mergeGeometries([quad(-2, SP.road.y, W + 2, SP.road.y + 0.3, 0.015, (X, Y) => [(X + 2) / 0.5, (Y - SP.road.y) / 0.3]),
    quad(-2, SP.road.y + SP.road.d - 0.3, W + 2, SP.road.y + SP.road.d, 0.015, (X, Y) => [(X + 2) / 0.5, (Y - SP.road.y - SP.road.d + 0.3) / 0.3])]),
    new THREE.MeshStandardMaterial({ color: '#ffffff', map: gt, roughness: 0.55, metalness: 0.45 }));
  // garden and open space (PSU): lawn
  const taman = new THREE.Mesh(quad(SP.taman.x, SP.taman.y, SP.taman.x + SP.taman.w, SP.taman.y + SP.taman.d, 0.03, gUV), grassMat);
  const psu = new THREE.Mesh(quad(SP.psu.x, SP.psu.y, SP.psu.x + SP.psu.w, SP.psu.y + SP.psu.d, 0.02, gUV), grassMat);
  // the 1 m and 1.5 m paths between the lot groups, from the access road to the back boundary: concrete slabs, a saw-cut joint every 1.5 m
  const pathMat = new THREE.MeshStandardMaterial({ color: '#ffffff', map: pathTex, bumpMap: pathTex, bumpScale: 1, roughness: 0.82 });
  const paths = new THREE.Mesh(mergeGeometries(SP.gaps.map((gp) => quad(gp.x, SP.road.y + SP.road.d, gp.x + gp.w, D, 0.03, (X, Y) => [(X - gp.x) / 1.5, -Y / 1.5]))), pathMat);
  for (const m of [grassMesh, ground, road, grates, taman, psu, paths]) m.receiveShadow = true;
  ctxG.add(grassMesh, ground, road, grates, taman, psu, paths);
  siteMats.push(grassMat, lawnMat, roadMat, pathMat);
}
/* the Musholla (not in the model) as indicative massing, and the party walls between the mirrored stairs.
   Both stand with the other houses (Layers → Other buildings on the site). */
const mush = new THREE.Group(); rowG.add(mush);
{
  const box = (X0, X1, Y0, Y1, y0, y1) => { const [x0, z0] = toM(X0, Y0), [x1, z1] = toM(X1, Y1); const b = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); b.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return b; };
  const phys = (o, f) => { const m = clipMat(new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide, ...o })); patchMaterial(m, f || {}); return m; };
  const wallM = phys({ color: '#f4f3f1', roughness: 0.4, ior: iorFromSpec(0.3) }, { tex: 'stucco' });
  const baseM = phys({ color: '#dedbd4', roughness: 0.6, ior: iorFromSpec(0.5) }, { tex: 'concrete' });
  const glassM = phys({ color: '#27313a', roughness: 0.04, clearcoat: 1, clearcoatRoughness: 0.02 }, { clearcoat: true });
  const frameM = phys({ color: '#b9bdc2', roughness: 0.32, metalness: 0.9 }, { tex: 'grain' });
  const doorM = phys({ color: '#8b6a49', roughness: 0.45, clearcoat: 0.4, clearcoatRoughness: 0.12 }, { clearcoat: true });
  const domeM = phys({ color: '#dfe3e6', roughness: 0.28, metalness: 0.65 }, { tex: 'grain' });
  const goldM = phys({ color: '#c9a24d', roughness: 0.3, metalness: 1 }, {});
  const G = { wall: [], base: [], glass: [], frame: [], door: [], dome: [], gold: [] };
  const F = 0.45, TOP = 3.75;   // floor on a 45 cm plinth, 3.3 m to the roof slab
  // a wall along X (at Y0..Y1) or along Y (at X0..X1) with openings [from, to, sill, head] along its length
  const wall = (alongX, a0, a1, t0, t1, ops) => {
    const B = (u0, u1, y0, y1) => (alongX ? box(u0, u1, t0, t1, y0, y1) : box(t0, t1, u0, u1, y0, y1));
    let u = a0;
    for (const [o0, o1, sill, head] of ops) {
      G.wall.push(B(u, o0, F, TOP)); if (sill > F) G.wall.push(B(o0, o1, F, sill)); G.wall.push(B(o0, o1, head, TOP));
      const tm = (t0 + t1) / 2;
      if (sill > F) { G.glass.push(alongX ? box(o0, o1, tm - 0.015, tm + 0.015, sill, head) : box(tm - 0.015, tm + 0.015, o0, o1, sill, head)); G.frame.push(B(o0, o1, sill - 0.04, sill), B(o0, o1, head, head + 0.04)); }
      else { const mid = (o0 + o1) / 2; G.door.push(alongX ? box(o0, mid - 0.01, tm - 0.025, tm + 0.025, F, head) : box(tm - 0.025, tm + 0.025, o0, mid - 0.01, F, head), alongX ? box(mid + 0.01, o1, tm - 0.025, tm + 0.025, F, head) : box(tm - 0.025, tm + 0.025, mid + 0.01, o1, F, head)); }
      u = o1;
    }
    G.wall.push(B(u, a1, F, TOP));
  };
  const win = (c, w = 0.8) => [c - w / 2, c + w / 2, 1.35, 2.95];
  G.base.push(box(36.3, 43.55, 16.75, 20.25, 0, F), box(43.55, 43.85, 17.9, 19.1, 0, 0.3), box(43.85, 44.0, 17.9, 19.1, 0, 0.15));   // plinth and steps down to the 1 m path
  wall(true, 36.5, 42.4, 17.0, 17.15, [37.6, 39.45, 41.3].map((c) => win(c)));     // north wall, three windows
  wall(true, 36.5, 42.4, 19.85, 20.0, [37.6, 39.45, 41.3].map((c) => win(c)));     // south wall
  wall(false, 17.15, 19.85, 36.5, 36.65, []);                                        // west (qibla) wall
  G.wall.push(box(36.2, 36.5, 18.0, 19.0, F, 3.2));                                  // mihrab niche, pushed out to the west
  wall(false, 17.15, 19.85, 42.25, 42.4, [win(17.6, 0.45), [17.9, 19.1, F, 2.75], win(19.4, 0.45)]);   // east wall: entrance between two narrow windows
  G.base.push(box(36.4, 42.5, 16.9, 20.1, TOP, TOP + 0.17));                         // roof slab
  for (const [a, b, c, d] of [[36.4, 42.5, 16.9, 17.02], [36.4, 42.5, 19.98, 20.1], [36.4, 36.52, 17.02, 19.98], [42.38, 42.5, 17.02, 19.98]]) G.wall.push(box(a, b, c, d, TOP + 0.17, TOP + 0.5));   // parapet
  G.base.push(box(42.4, 43.75, 16.95, 20.05, 3.0, 3.12));                             // terrace canopy over the entrance
  for (const Y of [17.1, 19.9]) G.frame.push(box(43.5, 43.6, Y - 0.05, Y + 0.05, F, 3.0));
  // dome on a short drum over the prayer hall
  const [dx, dz] = toM(39.45, 18.5), dy = TOP + 0.17;
  const drum = new THREE.CylinderGeometry(0.92, 0.92, 0.32, 40, 1, true); drum.translate(dx, dy + 0.16, dz); G.wall.push(drum);
  const prof = [[0.94, 0], [0.99, 0.2], [0.96, 0.46], [0.8, 0.76], [0.52, 1.0], [0.22, 1.14], [0.0, 1.18]].map(([r, h]) => new THREE.Vector2(r, h));
  const dome = new THREE.LatheGeometry(prof, 48); dome.translate(dx, dy + 0.32, dz); G.dome.push(dome);
  const ball = new THREE.SphereGeometry(0.07, 16, 10); ball.translate(dx, dy + 1.56, dz);
  const spike = new THREE.ConeGeometry(0.025, 0.42, 10); spike.translate(dx, dy + 1.82, dz); G.gold.push(ball, spike);
  // party walls between the stairs of each mirrored pair, up to just above the stair roof
  for (const pw of SP.partyWalls) G.wall.push(box(pw.x - 0.06, pw.x + 0.06, pw.y0, pw.y1, 0, 5.8));
  const M = { wall: wallM, base: baseM, glass: glassM, frame: frameM, door: doorM, dome: domeM, gold: goldM };
  for (const [k, list] of Object.entries(G)) {
    if (!list.length) continue;
    const geos = list.map((g) => (g.index ? g.toNonIndexed() : g)); geos.forEach((g) => { for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(n)) g.deleteAttribute(n); });
    const me = new THREE.Mesh(mergeGeometries(geos), M[k]); me.castShadow = me.receiveShadow = true; mush.add(me);
  }
  siteMats.push(...Object.values(M));
}
{
  const [W, D] = SP.size;
  // boundary and lot lines, drawn in the site plan only (above the roofs, so a top view shows them)
  const rectPts = (X, Y, w, d, y) => { const a = toM(X, Y), b = toM(X + w, Y + d); return [[a[0], a[1]], [b[0], a[1]], [b[0], a[1]], [b[0], b[1]], [b[0], b[1]], [a[0], b[1]], [a[0], b[1]], [a[0], a[1]]].map(([x, z]) => new THREE.Vector3(x, y, z)); };
  const lp = []; for (const l of [...SP.lots, SP.musholla, SP.taman]) lp.push(...rectPts(l.x, l.y, l.w, l.d, 6.7));
  siteLines.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lp), new THREE.LineBasicMaterial({ color: '#5d6ab8', toneMapped: false })));
  const bl = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(rectPts(0, 0, W, D, 6.72)), new THREE.LineBasicMaterial({ color: '#1d2b8f', toneMapped: false }));
  // dimension lines: 62.5 m split as on the plan, 20.5 m split 7 / 2.5 / 7 / 4
  const dl = [], yb = D + 1.6, xr = W + 1.6, tick = 0.35;
  const seg = (X0, Y0, X1, Y1) => { const a = toM(X0, Y0), b = toM(X1, Y1); dl.push(new THREE.Vector3(a[0], 6.72, a[1]), new THREE.Vector3(b[0], 6.72, b[1])); };
  seg(0, yb, W, yb); seg(xr, 0, xr, D);
  let acc = 0; seg(0, yb - tick, 0, yb + tick); for (const v of SP.dimsX) { acc += v; seg(acc, yb - tick, acc, yb + tick); }
  acc = 0; seg(xr - tick, 0, xr + tick, 0); for (const v of SP.dimsY) { acc += v; seg(xr - tick, acc, xr + tick, acc); }
  siteLines.add(bl, new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(dl), new THREE.LineBasicMaterial({ color: '#2f43d6', toneMapped: false })));
  // trees outside the site, and two in the garden
  let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const trunks = [], crowns = [];
  const tree = (X, Y, h) => {
    const [x, z] = toM(X, Y);
    const tr = new THREE.CylinderGeometry(0.08 * h / 6, 0.12 * h / 6, h * 0.55, 6); tr.translate(x, h * 0.275, z); trunks.push(tr);
    for (let i = 0; i < 4; i++) { const r = h * (0.17 + rnd() * 0.08); const cr = new THREE.IcosahedronGeometry(r, 2); cr.translate(x + (rnd() - 0.5) * h * 0.25, h * (0.62 + rnd() * 0.25), z + (rnd() - 0.5) * h * 0.25); crowns.push(cr); }
  };
  for (let i = 0; i < 18; i++) tree(-4 + rnd() * (W + 12), -5 - rnd() * 9, 7 + rnd() * 5);
  for (let i = 0; i < 16; i++) tree(-4 + rnd() * (W + 12), D + 4 + rnd() * 9, 6 + rnd() * 5);
  for (let i = 0; i < 6; i++) tree(W + 4 + rnd() * 6, rnd() * D, 6 + rnd() * 4);
  for (let i = 0; i < 6; i++) tree(-12 - rnd() * 7, -5 + rnd() * (D + 10), 6 + rnd() * 4);
  tree(1.25, 1.6, 4.2); tree(1.25, 5.2, 3.8);
  const tm = new THREE.Mesh(mergeGeometries(trunks), new THREE.MeshStandardMaterial({ color: '#6b5a48', roughness: 1 }));
  const cm = new THREE.Mesh(mergeGeometries(crowns), new THREE.MeshStandardMaterial({ color: '#94a06e', roughness: 0.95 }));
  tm.castShadow = cm.castShadow = true;
  treesG.add(tm, cm);
}

/* ---------- procedural helpers: zones, lot outline, plan dims ---------- */
const zoneG = new THREE.Group(); fx.add(zoneG);
for (const z of ZONES) {
  const y = LV[z.level - 1].floor + 0.012, col = KINDS[z.kind].color;
  z.area = 0; let cx = 0, cz = 0;
  for (const [x0, x1, z0, z1] of z.r) {
    const a = (x1 - x0) * (z1 - z0); z.area += a; cx += ((x0 + x1) / 2) * a; cz += ((z0 + z1) / 2) * a;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - 0.04, z1 - z0 - 0.04), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
    pl.rotation.x = -Math.PI / 2; pl.position.set((x0 + x1) / 2, y, (z0 + z1) / 2); pl.renderOrder = 2; pl.userData.level = z.level; pl.userData.zone = z.id;
    const ln = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([[x0 + 0.02, z0 + 0.02], [x1 - 0.02, z0 + 0.02], [x1 - 0.02, z1 - 0.02], [x0 + 0.02, z1 - 0.02]].map(([x, zz]) => new THREE.Vector3(x, y + 0.003, zz))), new THREE.LineBasicMaterial({ color: col }));
    ln.userData.level = z.level;
    zoneG.add(pl, ln);
  }
  // the label sits in the largest rectangle
  const big = z.r.slice().sort((a, b) => (b[1] - b[0]) * (b[3] - b[2]) - (a[1] - a[0]) * (a[3] - a[2]))[0];
  z.c = new THREE.Vector3((big[0] + big[1]) / 2, y + 0.05, (big[2] + big[3]) / 2);
}
zoneG.visible = false;
const dimG = new THREE.Group(); fx.add(dimG);
{
  const m = new THREE.LineBasicMaterial({ color: '#2f43d6', toneMapped: false }), y = 0.02, a = LOT.z1 + 0.6, b = LOT.x0 - 0.6;
  const seg = (p) => new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(p.map(([x, z]) => new THREE.Vector3(x, y, z))), m);
  dimG.add(seg([[LOT.x0, a], [LOT.x1, a], [LOT.x0, a - 0.2], [LOT.x0, a + 0.2], [LOT.x1, a - 0.2], [LOT.x1, a + 0.2]]), seg([[b, LOT.z0], [b, LOT.z1], [b - 0.2, LOT.z0], [b + 0.2, LOT.z0], [b - 0.2, LOT.z1], [b + 0.2, LOT.z1]]));
  dimG.visible = false;
}
// section lines A–A′ and B–B′ on the floor plans (dashed, drawn over everything); the tags open the 3D cut
const secG = new THREE.Group(); fx.add(secG); secG.visible = false;
for (const C of CUTS.filter((c) => c.axis === 'x')) {
  const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(C.at, 0, LOT.z0 - 0.9), new THREE.Vector3(C.at, 0, LOT.z1 + 0.25)]),
    new THREE.LineDashedMaterial({ color: '#e3462f', dashSize: 0.22, gapSize: 0.12, depthTest: false, toneMapped: false }));
  ln.computeLineDistances(); ln.renderOrder = 8; secG.add(ln);
}

/* ---------- post-processing ---------- */
// rendered with 4× multisampling, then ambient occlusion, glow, tone mapping
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: S.hq ? 4 : 0 }));
const renderPass = new RenderPass(scene, cam); composer.addPass(renderPass);
// ambient occlusion: the soft darkening where walls meet, under furniture and along the stair, as in the D5 renders
const gtao = new GTAOPass(scene, cam, 1, 1);
gtao.updateGtaoMaterial({ radius: 0.75, distanceExponent: 1.4, thickness: 1.5, scale: 1.25, samples: 16, distanceFallOff: 1, screenSpaceRadius: false });
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 4, rings: 2, samples: 16 });
gtao.blendIntensity = 1;
// normals for the occlusion pass come from the faces as seen (flat): some SketchUp faces carry normals pointing into the wall,
// which would read as fully occluded; the 3D cut also cuts what casts occlusion
gtao.normalMaterial.side = THREE.DoubleSide; gtao.normalMaterial.flatShading = true; clipMat(gtao.normalMaterial);
{
  // glass, overlays and the sky do not occlude
  const ov = gtao.overrideVisibility.bind(gtao);
  gtao.overrideVisibility = function () { ov(); scene.traverse((o) => { if (o.isMesh && (o.material?.transparent || o.userData.noAO)) o.visible = false; }); };
}
composer.addPass(gtao);
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.2, 0.35, 2.6);
composer.addPass(bloom);
composer.addPass(new OutputPass());
sky.userData.noAO = true;

/* ---------- loading ---------- */
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const loadGLB = (url, onp) => new Promise((res, rej) => loader.load(url, res, onp, rej));
const groupBox = {};
const STATS = { tris: 0 };
const walkFloors = [], walkWalls = [];
async function boot() {
  try {
    const g = await loadGLB(MODELS.house, (e) => {
      $('#ldTxt').textContent = nf(e.loaded / 1048576, 1) + (e.total ? ' / ' + nf(e.total / 1048576, 1) : '') + ' MB';
      if (e.total) $('#ldBar').style.width = Math.round((e.loaded / e.total) * 100) + '%';
    });
    houseRoot = g.scene; scene.add(houseRoot);
    for (const name of PARTS) {
      const obj = houseRoot.getObjectByName(name);
      if (!obj) continue;
      parts[name] = { obj };
      obj.traverse((o) => {
        if (!o.isMesh) return;
        o.userData.part = name; o.userData.look = lookFor(o.material, name); o.material = o.userData.look;
        const mn = o.userData.look.name;
        o.userData.floor = name === 'lt1_floor' || name === 'lt2_slab' || (name === 'site' && !/F16|E16/.test(mn));
        o.userData.bush = /F16|E16/.test(mn);
        o.castShadow = true; o.receiveShadow = true;
        houseMeshes.push(o); STATS.tris += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
        if (o.userData.floor || name === 'stair') walkFloors.push(o);
        if (/_walls|_struct/.test(name) && !/AICA AS-13007|Translucent/.test(mn)) walkWalls.push(o);
      });
      groupBox[name] = new THREE.Box3().setFromObject(obj);
    }
    buildRow(houseRoot.getObjectByName('row_bush'));
    $('#loader').classList.add('out');
    refreshMaterials(); setQuality(S.hq, true); captureEnv(); syncScene(); hint(); renderSummary();
  } catch (e) {
    console.error(e); $('#ldMsg').textContent = 'The model could not be loaded. ' + (e?.message || '');
  }
}
// the other 31 houses of the site plan: instanced copies of this house's shell (no furniture), each turned to face its road or path
// and, for the mirrored pairs, flipped. Near ones keep every part; further ones drop the corrugated roof sheets and gratings
// for a plain roof sheet.
const ROW_PARTS = ['site', 'lt1_floor', 'lt1_struct', 'lt1_walls', 'lt2_slab', 'lt2_struct', 'lt2_walls', 'roof', 'stair'];
const LITE_SKIP = /Metal Corrugated Shiny|Metal Silver|Steel_Grating/;
const FACE = { S: 0, N: Math.PI, E: Math.PI / 2, W: -Math.PI / 2 };
// where a house stands and how it is turned: world = T(centre) · R(face) · mirror · T(−C0) · this house
function housePlace(l) {
  const rot = FACE[l.face || 'S'], s = l.mirror ? -1 : 1;
  const [cx, cz] = l.hx != null ? toM(l.hx + 3.5, l.y + l.d / 2) : lotCenter(l);
  const c = Math.round(Math.cos(rot)), sn = Math.round(Math.sin(rot));
  const m = new THREE.Matrix4().makeTranslation(cx, 0, cz).multiply(new THREE.Matrix4().makeRotationY(rot))
    .multiply(new THREE.Matrix4().makeScale(s, 1, 1)).multiply(new THREE.Matrix4().makeTranslation(-C0[0], 0, -C0[1]));
  // inverse 2×2 (world xz → house xz), for the façade shader: [s·c, −s·sn; sn, c]
  return { cx, cz, m, mirror: s < 0, inv: [s * c, -s * sn, sn, c] };
}
const flipCache = new Map();
function flippedIndex(geo) {
  // a mirrored copy turns its triangles inside out: reverse their winding so the outside still faces out
  if (flipCache.has(geo)) return flipCache.get(geo);
  const src = geo.index ? geo.index.array : Uint32Array.from({ length: geo.attributes.position.count }, (_, i) => i);
  const a = src.slice(); for (let i = 0; i < a.length; i += 3) { const t0 = a[i + 1]; a[i + 1] = a[i + 2]; a[i + 2] = t0; }
  const ix = new THREE.BufferAttribute(a, 1); flipCache.set(geo, ix); return ix;
}
function buildRow(lowBush) {
  if (lowBush) lowBush.visible = false;
  const near = [], far = [];
  for (const l of SP.lots) {
    if (!l.house || l.n === SP.main) continue;
    const P = housePlace(l);
    (S.hq && Math.hypot(P.cx - C0[0], P.cz - C0[1]) < 12.5 ? near : far).push(P);
  }
  const M = new THREE.Matrix4();
  const add = (geo, mat, all, base) => {
    for (const flip of [false, true]) {
      const lots = all.filter((P) => P.mirror === flip);
      if (!lots.length) continue;
      const g = new THREE.BufferGeometry(); g.setIndex(flip ? flippedIndex(geo) : geo.index); for (const [k, a] of Object.entries(geo.attributes)) g.setAttribute(k, a);
      const ah = new Float32Array(lots.length * 4), ab = new Float32Array(lots.length * 2), im = new THREE.InstancedMesh(g, mat, lots.length);
      lots.forEach((P, i) => { M.copy(P.m).multiply(base); im.setMatrixAt(i, M); ah.set([P.cx, P.cz, P.inv[0], P.inv[1]], i * 4); ab.set([P.inv[2], P.inv[3]], i * 2); });
      g.setAttribute('aHouse', new THREE.InstancedBufferAttribute(ah, 4)); g.setAttribute('aHouseB', new THREE.InstancedBufferAttribute(ab, 2));
      im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; rowG.add(im);
      STATS.rowTris = (STATS.rowTris || 0) + lots.length * (geo.index ? geo.index.count / 3 : 0);
    }
  };
  for (const m of houseMeshes) {
    if (!ROW_PARTS.includes(m.userData.part) || m.userData.bush) continue;
    m.updateWorldMatrix(true, false);
    add(m.geometry, m.userData.look, near, m.matrixWorld);
    if (!LITE_SKIP.test(m.userData.look.name)) add(m.geometry, m.userData.look, far, m.matrixWorld);
  }
  lowBush?.traverse((o) => { if (o.isMesh) { o.updateWorldMatrix(true, false); add(o.geometry, lookFor(o.material, 'site'), near, o.matrixWorld); } });
  // the plain sheet keeps the look of the corrugated deck from afar: a striped texture at the deck's rib spacing
  const c = document.createElement('canvas'); c.width = 64; c.height = 8; const g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 64, 0); gr.addColorStop(0, '#8f9398'); gr.addColorStop(0.5, '#e2e4e6'); gr.addColorStop(1, '#8f9398'); g.fillStyle = gr; g.fillRect(0, 0, 64, 8);
  const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
  const roofGeo = new THREE.BoxGeometry(3.64, 0.04, 6.44); roofGeo.translate(8.70, 6.34, -5.06);
  const uv = roofGeo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (3.64 / 0.19), uv.getY(i));
  const roofMat = clipMat(new THREE.MeshStandardMaterial({ color: '#d4d6d8', map: tx, roughness: 0.45, metalness: 0.6 }));
  add(roofGeo, roofMat, far, new THREE.Matrix4());
}
// reflections captured inside each floor, so polished floors and gloss mirror their own room
const envRT = {};
function captureEnv() {
  const rt = new THREE.WebGLCubeRenderTarget(S.hq ? 256 : 128, { type: THREE.HalfFloatType });
  const cc = new THREE.CubeCamera(0.05, 60, rt); scene.add(cc);
  const hide = [zoneG, fx]; const vis = hide.map((o) => o.visible); hide.forEach((o) => (o.visible = false));
  const shown = houseMeshes.map((m) => m.material); houseMeshes.forEach((m) => (m.material = m.userData.look));
  for (let pass = 0; pass < 2; pass++) {
    for (const [k, b] of Object.entries(BOXES)) { cc.position.copy(b.pos); cc.update(renderer, scene); envRT[k + pass] = pmrem.fromCubemap(rt.texture); }
    lookCache.forEach((m) => { if (m.userData.box) { m.envMap = envRT[m.userData.box + pass].texture; m.envMapIntensity = 1; m.needsUpdate = true; } });
    if (pass === 1) { envRT.lt10.dispose(); envRT.lt20.dispose(); }
  }
  houseMeshes.forEach((m, i) => (m.material = shown[i]));
  hide.forEach((o, i) => (o.visible = vis[i])); scene.remove(cc); rt.dispose(); shadowsDirty = true;
}

/* ---------- exploded view ---------- */
function tickParts() {
  for (const [name, P] of Object.entries(parts)) {
    const o = EX[name] || [0, 0, 0];
    P.obj.position.set(o[0] * ex, o[1] * ex, o[2] * ex);
  }
}

/* ---------- D5 cameras ---------- */
function d5cam(n) {
  const v = VIEWS.find((x) => x.n === n); if (!v) return null;
  const [x, y, z, yaw, pitch, hfov, shY, vps] = v.d5;
  const p = new THREE.Vector3(y / 100 + D5MAP.x + (v.dx || 0) * SP.d5pitch, z / 100 + D5MAP.y, -x / 100 + D5MAP.z);
  const th = rad(yaw), ph = rad(pitch);
  const f = new THREE.Vector3(Math.sin(th) * Math.cos(ph), -Math.sin(ph), -Math.cos(th) * Math.cos(ph));
  return { v, p, t: p.clone().addScaledVector(f, Math.max(2.2, (v.d5[8] || 0) + 1.5)), hfov, shift: 2 * shY * vps, clip: v.d5[8] || 0 };   // D5 'camera clip' cuts away whatever is nearer than this
}
// keep the render's full width on any screen (taller screens see more above and below, up to a 100° vertical view)
function fitD5(c) {
  const Ai = D5MAP.aspect, Ac = canvas.clientWidth / canvas.clientHeight, th = Math.tan(rad(c.hfov) / 2);
  const ho = Math.min(th / Ac, Math.tan(rad(50)));
  return { fov: deg(2 * Math.atan(ho)), shift: (c.shift * th) / Ai / ho };
}
function goView(n, dur = 1500, then) {
  const c = d5cam(n); if (!c) return;
  if (mode !== 'orbit') setMode('orbit', true);
  const f = fitD5(c); flyTo(c.p.toArray(), c.t.toArray(), f.fov, dur, f.shift, c.clip, !!c.v.section); lastView = n;
  if (fly && then) fly.done = then; else then?.();
}
let lastView = null;

/* ---------- camera: fly, lens shift, stay above the ground and near the street ---------- */
let fly = null, shift = 0;
function applyProjection() {
  cam.updateProjectionMatrix();
  if (shift) { cam.projectionMatrix.elements[9] = shift; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }
}
const NEAR = 0.05;
function flyTo(p, tg, fov, dur = 1400, sh = 0, clip = 0, section = false) {
  if (mode !== 'orbit') return;
  fly = { t0: performance.now(), dur, p0: cam.position.clone(), p1: new THREE.Vector3(...p), t0v: controls.target.clone(), t1: new THREE.Vector3(...tg), f0: cam.fov, f1: fov || cam.fov, s0: shift, s1: sh, clip, section };
  if (!dur) tickFly(performance.now() + 1);
}
function tickFly(now) {
  if (!fly) return;
  const k = fly.dur ? ease((now - fly.t0) / fly.dur) : 1;
  cam.position.lerpVectors(fly.p0, fly.p1, k); controls.target.lerpVectors(fly.t0v, fly.t1, k);
  cam.fov = lerp(fly.f0, fly.f1, k); shift = lerp(fly.s0, fly.s1, k); cam.near = fly.clip && k > 0.8 ? fly.clip : NEAR; applyProjection();
  viewSection = !!fly.section && k > 0.8; setSection();
  if (k >= 1) { const done = fly.done; fly = null; done?.(); }
}
let unshift = null;
controls.addEventListener('start', () => { fly = null; lastView = null; viewSection = false; setSection(); if (cam.near !== NEAR) { cam.near = NEAR; applyProjection(); } if (shift) unshift = { t0: performance.now(), s0: shift }; });
function tickUnshift(now) { if (!unshift) return; const k = ease((now - unshift.t0) / 700); shift = lerp(unshift.s0, 0, k); applyProjection(); if (k >= 1) unshift = null; }

// the street around the house: above the ground, inside the block, under a ceiling
const BND = { x0: -26, x1: SP.size[0] + 26, z0: SP.origin.z - 24, z1: SP.origin.z + SP.size[1] + 24, y0: 0.4, y1: 60 };
function confine(v) { v.x = clamp(v.x, BND.x0, BND.x1); v.z = clamp(v.z, BND.z0, BND.z1); v.y = clamp(v.y, BND.y0, BND.y1); return v; }
const _cv = new THREE.Vector3();
function pull(v) { _cv.copy(v); confine(_cv); const d = v.distanceTo(_cv); if (d < 1e-5) return false; if (d > 0.25) v.lerp(_cv, 0.14); else v.copy(_cv); return true; }

function setMode(m, quiet) {
  if (m === mode && !quiet) m = 'orbit';
  const was = mode; mode = m;
  viewSection = false; if (m !== 'orbit') cut = null; applyCut();
  if (m !== 'orbit' && exTarget) { exTarget = 0; ex = 0; tickParts(); }
  controls.enabled = m === 'orbit'; pcontrols.enabled = m === 'plan';
  active = m === 'plan' ? ocam : cam; renderPass.camera = active; gtao.camera = cam;
  if (m === 'plan') { resize(); framePlan(); }
  if (m === 'walk') { walk.yaw = 0; walk.pitch = -0.04; walk.feet = 0.0; shift = 0; cam.near = NEAR; cam.position.set(10.53, 1.6, 1.0); cam.fov = 70; applyProjection(); lastView = null; }
  if (was === 'walk') { cam.rotation.order = 'XYZ'; const d = new THREE.Vector3(-Math.sin(walk.yaw), 0, -Math.cos(walk.yaw)); controls.target.copy(cam.position).addScaledVector(d, 2.2); }
  syncFx(); syncScene(); refreshMaterials(); setPlanClip(); shadowsDirty = true; renderTools(); renderCard(); hint();
}
// plan levels: the two floor plans of the house, or the whole site plan seen from above
const setPlanClip = () => { renderer.clippingPlanes = mode === 'plan' && planLv !== 'site' ? [planCut] : []; if (planLv !== 'site') planCut.constant = LV[planLv - 1].cut; };
function framePlan() {
  const a = innerWidth / innerHeight;
  if (planLv === 'site') { const [x, z] = toM(33, 11); ocam.position.set(x, 40, z); pcontrols.target.set(x, 0, z); ocam.zoom = Math.min((10.4 * a) / 86, 10.4 / 32); }
  else { ocam.position.set(LCX, 30, LCZ); pcontrols.target.set(LCX, 0, LCZ); ocam.zoom = 1; }
  ocam.updateProjectionMatrix(); pcontrols.update();
}
function setPlanLevel(n) {
  const was = planLv; planLv = n;
  if (mode !== 'plan') setMode('plan', true);
  setPlanClip(); if ((was === 'site') !== (n === 'site')) framePlan();
  refreshMaterials(); syncFx(); renderCard(); hint();
}

/* ---------- 3D cuts: floor plans and sections A–A′ / B–B′ cut through the whole site, the cut faces dark ---------- */
function setSection() { sectionU.uSection.value = cut || viewSection ? 1 : 0; }
function applyCut() {
  const C = CUTS.find((c) => c.id === cut);
  if (!C) { cutPlane.normal.set(0, -1, 0); cutPlane.constant = 1e5; }
  else if (C.axis === 'y') { cutPlane.normal.set(0, -1, 0); cutPlane.constant = cutAt; }
  else { cutPlane.normal.set(C.keep, 0, 0); cutPlane.constant = -C.keep * cutAt; }
  setSection(); shadowsDirty = true;
}
function setCut(id) {
  if (cut === id) id = null;
  if (mode !== 'orbit') setMode('orbit', true);
  if (exTarget) { exTarget = 0; ex = 0; tickParts(); }
  const C = CUTS.find((c) => c.id === id);
  cut = C ? id : null; cutAt = C ? C.at : 0; applyCut(); syncScene();
  if (C?.view) { const c = d5cam(C.view), f = fitD5(c); flyTo(c.p.toArray(), c.t.toArray(), f.fov, 1500, f.shift, 0, false); lastView = C.view; }
  else if (C) { flyTo([HCX + 8.6, C.floor + 10.4, HCZ + 11.6], [HCX + 0.2, C.floor + 0.4, HCZ - 0.3], 42, 1500, 0); lastView = null; }
  renderCard(); renderTools(); hint();
}
const cutLabel = () => {
  const C = CUTS.find((c) => c.id === cut); if (!C) return '';
  return C.axis === 'y' ? `${t('cutH')} ${nf(cutAt - C.floor)} m ${t('fromFloor')}` : `${t('cutPos')} ${nf(cutAt - BODY.x0)} m ${t('fromLeft')}`;
};

/* ---------- fx visibility, quality ---------- */
function syncFx() {
  const plan = mode === 'plan';
  zoneG.visible = (S.zones || plan) && !exploded();
  zoneG.children.forEach((c) => { c.visible = !plan || c.userData.level === planLv; });
  dimG.visible = plan && planLv !== 'site'; secG.visible = plan && planLv !== 'site';
  if (secG.visible) secG.position.y = LV[planLv - 1].floor + 0.03;
  shadowsDirty = true;
}
// the street and the neighbours belong to the walk-around view; the plan is the house alone on a white sheet
const BG_PLAN = new THREE.Color('#ffffff');
function syncScene() {
  const plan = mode === 'plan', site = plan && planLv === 'site', exp = exploded();
  ctxG.visible = (!plan || site) && !exp; sky.visible = !plan; grassMesh.visible = !site;
  treesG.visible = !cut && !site; siteLines.visible = site;
  rowG.visible = S.row && (!plan || site) && !exp && !isolate && !matSel;
  inLights.visible = S.lights && !plan;
  if (parts.roof) parts.roof.obj.visible = !plan || site;
  scene.background = plan ? BG_PLAN : null;
  if (plan && !site && !planEdges && houseMeshes.length) buildPlanEdges();
  planGrid.visible = plan; planEdges?.forEach((e) => (e.visible = plan && !site));
  document.body.classList.toggle('plan', plan);
  for (const o of zoneG.children) if (o.isMesh) o.material.opacity = plan ? 0.06 : 0.3;
  controls.maxDistance = exp ? 50 : 90;
  syncFx();
}
function setExplode(on) {
  if (on) {
    if (mode !== 'orbit') setMode('orbit', true);
    cut = null; applyCut();
    exTarget = 1; selHot = null; syncScene();
    flyTo([HCX + 14.5, 14.5, HCZ + 17.5], [HCX + 0.9, 5.7, HCZ], 40, 1600, 0); lastView = null;
  } else if (exTarget) { exTarget = 0; goView(CARD.view, 1500); }
  renderCard(); renderTools(); hint();
}
function setQuality(hq, init) {
  S.hq = hq;
  if (!init) { S.glow = hq; S.shadows = hq; S.ao = hq; }
  for (const rt of [composer.renderTarget1, composer.renderTarget2]) if (rt.samples !== (hq ? 4 : 0)) { rt.samples = hq ? 4 : 0; rt.dispose(); }
  PR = Math.min(devicePixelRatio || 1, hq ? 1.5 : 1.0); renderer.setPixelRatio(PR); resize();
  bloom.enabled = S.glow;
  renderer.shadowMap.enabled = S.shadows; lookCache.forEach((m) => { m.needsUpdate = true; }); siteMats.forEach((m) => { m.needsUpdate = true; }); shadowsDirty = true;
  renderLayers();
}

/* ---------- labels ---------- */
const labelsEl = $('#labels');
const labels = [];
function addLabel(el, p, vis, off) { labelsEl.appendChild(el); labels.push({ el, p, vis, off }); }
const TAGS = [
  ['tagRoof', 'roof', 6.3], ['tagUp', 'lt2_walls', 4.3], ['tagGround', 'lt1_walls', 1.5], ['tagSite', 'site', 0.2],
];
function buildLabels() {
  labelsEl.innerHTML = ''; labels.length = 0;
  HOTS.forEach((h, i) => {
    const b = document.createElement('button'); b.className = 'pin'; b.type = 'button'; b.textContent = i + 1; b.title = L(h.name); b.setAttribute('aria-label', L(h.name));
    b.addEventListener('click', (e) => { e.stopPropagation(); selectHot(h.id, true); });
    h.el = b;
    const hp = new THREE.Vector3(...h.p);
    addLabel(b, hp, () => S.labels && mode !== 'plan' && !exploded() && (!h.inside || camInside() || sectionU.uSection.value > 0.5) && keptByCut(hp));
  });
  for (const z of ZONES) {
    const b = document.createElement('button'); b.className = 'ztag'; b.type = 'button';
    b.innerHTML = `${esc(L(z.name))}<small>${z.approx ? '≈ ' : ''}${nf(z.area, 1)} m²</small>`;
    b.addEventListener('click', (e) => { e.stopPropagation(); selectZone(z.id, true); });
    addLabel(b, z.c, () => (mode === 'plan' ? z.level === planLv : S.zones) && !exploded());
  }
  const d1 = document.createElement('div'); d1.className = 'dimtag'; d1.textContent = nf(LW) + ' m';
  const housePlan = () => mode === 'plan' && planLv !== 'site', sitePlan = () => mode === 'plan' && planLv === 'site';
  addLabel(d1, new THREE.Vector3(LCX, 0, LOT.z1 + 0.6), housePlan);
  const d2 = document.createElement('div'); d2.className = 'dimtag'; d2.textContent = nf(LD) + ' m';
  addLabel(d2, new THREE.Vector3(LOT.x0 - 0.6, 0, LCZ), housePlan);
  // section marks on the floor plans: click to open that cut in 3D
  for (const C of CUTS.filter((c) => c.axis === 'x')) {
    for (const [z, nm] of [[LOT.z0 - 1.05, C.label.split('–')[0]], [LOT.z1 + 0.4, C.label.split('–')[1]]]) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'sectag'; b.textContent = nm; b.title = `${t('cut')} ${C.label}`;
      b.addEventListener('click', (e) => { e.stopPropagation(); setCut(C.id); });
      const p = new THREE.Vector3(C.at, 0, z);
      addLabel(b, p, () => { if (planLv !== 'site') p.y = LV[planLv - 1].floor; return housePlan(); });
    }
  }
  // the site plan: lot numbers and areas as on the Denah Lokasi, the garden, Musholla, roads and the dimensions
  const siteTag = (html, X, Y, y, cls = 'lottag') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = html; const [x, z] = toM(X, Y); addLabel(d, new THREE.Vector3(x, y, z), sitePlan); return d; };
  for (const l of SP.lots) siteTag(`${l.n}.<small>${nf(l.w * l.d, 0)} m²</small>`, l.x + l.w / 2, l.y + l.d / 2, l.house ? 6.75 : 0.4, l.n === SP.main ? 'lottag main' : 'lottag');
  siteTag(`${esc(t('musholla'))}<small>${nf(SP.musholla.w * SP.musholla.d, 0)} m² · ${esc(t('massing'))}</small>`, SP.musholla.x + SP.musholla.w / 2, SP.musholla.y + SP.musholla.d / 2, 6.75);
  siteTag(esc(t('taman')), SP.taman.x + SP.taman.w / 2, SP.taman.y + SP.taman.d / 2, 0.4, 'lottag soft');
  siteTag(esc(t('psu')), SP.psu.x + SP.psu.w / 2, SP.psu.y + SP.psu.d / 2, 0.4, 'lottag soft');
  siteTag(esc(t('road')), 30, SP.road.y + SP.road.d / 2, 0.4, 'lottag soft');
  siteTag(`↑ ${esc(t('toTalok'))}`, -5, -4, 0.4, 'lottag soft'); siteTag(`↓ ${esc(t('toKarang'))}`, -5, SP.size[1] + 4, 0.4, 'lottag soft');
  const [W, D] = SP.size, yb = D + 1.6, xr = W + 1.6;
  let acc = 0; for (const v of SP.dimsX) { siteTag(`${nf(v, v % 1 ? 1 : 0)} m`, acc + v / 2, yb + 0.9, 6.72, 'sdim'); acc += v; }
  acc = 0; for (const v of SP.dimsY) { siteTag(`${nf(v, v % 1 ? 1 : 0)} m`, xr + 1.6, acc + v / 2, 6.72, 'sdim'); acc += v; }
  siteTag(`${nf(W, 1)} m`, W / 2, yb + 2.6, 6.72, 'dimtag'); siteTag(`${nf(D, 1)} m`, xr + 4.2, D / 2, 6.72, 'dimtag');
  // exploded: what each layer is
  const tag = (txt, part, y, x = LOT.x0 - 0.35, z = HCZ) => {
    const d = document.createElement('div'); d.className = 'layertag'; d.innerHTML = `<i>●</i>${esc(txt)}`; d.style.transform = 'translate(-100%,-50%)';
    const p = new THREE.Vector3(x, y, z); p.userData = { part, y };
    addLabel(d, p, () => ex > 0.6 && mode === 'orbit', part);
  };
  for (const [k, part, y] of TAGS) tag(t(k), part, y);
  tag(t('tagStair'), 'stair', 1.6, LOT.x1 + 0.35, HCZ); labels[labels.length - 1].el.style.transform = 'translate(0,-50%)';
  const slabTag = document.createElement('div'); slabTag.className = 'layertag'; slabTag.innerHTML = `<i>●</i>${esc(L(HOTS.find((h) => h.id === 'slab').name))}`; slabTag.style.transform = 'translate(-100%,-50%)';
  const sp = new THREE.Vector3(LOT.x0 - 0.35, 2.85, HCZ); sp.userData = { part: 'lt2_slab', y: 2.85 };
  addLabel(slabTag, sp, () => ex > 0.6 && mode === 'orbit', 'lt2_slab');
}
// a marker on the part a 3D cut has taken away is hidden
function keptByCut(p) { const C = cut && CUTS.find((c) => c.id === cut); if (!C) return true; return C.axis === 'y' ? p.y <= cutAt + 0.25 : C.keep * (p.x - cutAt) >= -0.05; }
// interior markers only make sense from inside the house (or when a section view cuts it open)
const camInside = () => cam.position.x > BODY.x0 && cam.position.x < BODY.x1 + 0.8 && cam.position.z > BODY.z0 && cam.position.z < BODY.z1 && cam.position.y < 6.2;
const _v = new THREE.Vector3();
function tickLabels() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  for (const l of labels) {
    if (!l.vis()) { if (l.el.style.display !== 'none') l.el.style.display = 'none'; continue; }
    _v.copy(l.p);
    if (l.off) { const o = EX[l.off] || [0, 0, 0]; _v.x += o[0] * ex; _v.y += o[1] * ex; }
    _v.project(active);
    if (_v.z > 1 || _v.z < -1 || Math.abs(_v.x) > 1.15 || Math.abs(_v.y) > 1.15) { l.el.style.display = 'none'; continue; }
    l.el.style.display = '';
    l.el.style.left = ((_v.x * 0.5 + 0.5) * w).toFixed(1) + 'px'; l.el.style.top = ((-_v.y * 0.5 + 0.5) * h).toFixed(1) + 'px';
  }
}

/* ---------- selection ---------- */
function hotCam(h) { const [x, y, z] = h.p; return [[x + 2.6, y + 1.4, z + 4.2], [x, y, z], 55]; }
function selectHot(id, go) {
  const h = HOTS.find((x) => x.id === id); if (!h) return;
  if (exTarget) { exTarget = 0; syncScene(); renderCard(); }
  selHot = id; selZone = null; selView = null;
  HOTS.forEach((x) => x.el?.setAttribute('aria-pressed', x.id === id));
  if (go) { if (mode === 'plan' && h.level) setPlanLevel(h.level); else { if (mode !== 'orbit') setMode('orbit', true); if (h.view) goView(h.view); else { const c = hotCam(h); flyTo(c[0], c[1], c[2], 1400, 0); } } }
  showRight('el');
}
function selectZone(id, go) {
  const z = ZONES.find((x) => x.id === id); if (!z) return;
  if (exTarget) { exTarget = 0; syncScene(); renderCard(); }
  selZone = id; selHot = null; selView = null;
  // a zone reads best on the plan of its own floor
  if (go) { if (mode !== 'plan') setMode('plan', true); setPlanLevel(z.level); }
  showRight('el'); renderAcc();
}
function selectView(n) {
  selView = n; selHot = null; selZone = null;
  if (exTarget) { exTarget = 0; syncScene(); }
  if (cut) { cut = null; applyCut(); syncScene(); }
  goView(n); showRight('el'); renderCard();
}
function setIsolate(groups) { isolate = groups ? new Set(groups) : null; matSel = null; refreshMaterials(); renderRight(); renderAcc(); }
function setMat(id) { matSel = matSel === id ? null : id; isolate = null; refreshMaterials(); renderAcc(); }
function dimsOf(groups) {
  const b = new THREE.Box3(); for (const g of groups) if (groupBox[g] && !groupBox[g].isEmpty()) b.union(groupBox[g]);
  if (b.isEmpty()) return null; const s = b.getSize(new THREE.Vector3());
  return `${nf(s.x)} × ${nf(s.z)} m · ${nf(s.y)} m`;
}

/* ---------- right panel ---------- */
let rtab = 'sum';
function showRight(tab) { rtab = tab; $('#right').classList.remove('hide'); renderRight(); }
function renderRight() {
  $('#tabSum').setAttribute('aria-selected', rtab === 'sum'); $('#tabEl').setAttribute('aria-selected', rtab === 'el'); $('#tabLay').setAttribute('aria-selected', rtab === 'lay');
  if (rtab === 'sum') renderSummary(); else if (rtab === 'el') renderElement(); else renderLayers();
}
function renderSummary() {
  if (rtab !== 'sum') return;
  $('#rbody').innerHTML = `<div class="el"><div class="z">${esc(L(CARD.n))}</div><h3>${esc(PROJECT.full)}</h3><p>${esc(PROJECT.address)}</p></div>
  <div class="kv"><div><b>${nf(LW * LD, 1)} m²</b><span>${esc(t('lot'))}</span></div><div><b>${nf(LW)} × ${nf(LD)} m</b><span>${esc(t('lotSize'))}</span></div>
  <div><b>${nf(BW)} × ${nf(BD)} m</b><span>${esc(t('footprint'))}</span></div><div><b>${LV.length}</b><span>${esc(t('floors'))} · ${LV.map((l) => l.label).join(' / ')}</span></div>
  <div><b>${nf(PROJECT.roofTop)} m</b><span>${esc(t('height'))}</span></div><div><b>${VIEWS.length}</b><span>${esc(t('views'))}</span></div></div>
  <p class="note">${esc(t('measured'))}${STATS.tris ? ' · ' + Math.round(STATS.tris / 1000) + 'k ' + esc(t('tris')) : ''}</p>
  <p class="note"><b>${esc(t('designBy'))}:</b> ${esc(PROJECT.author)}<br><b>${esc(t('course'))}:</b> ${esc(L(PROJECT.course))}<br><b>${esc(t('lect'))}:</b> ${esc(PROJECT.lecturer)}</p>
  <p class="note">${esc(t('pick'))}</p>`;
}
function matChips(ids = []) { return `<div class="chips">${ids.map((id) => { const m = MATS.find((x) => x.id === id); return m ? `<button type="button" class="chip" data-mat="${m.id}" aria-pressed="${matSel === m.id}"><i style="background:${m.css}"></i>${esc(L(m.name))}</button>` : ''; }).join('')}</div>`; }
function viewImg(v, big) { return v.img ? `assets/renders/${v.img}${big ? '' : '-t'}.webp` : `assets/views/scene-${v.n}.webp`; }
function renderElement() {
  if (rtab !== 'el') return;
  const body = $('#rbody');
  if (!selHot && !selZone && !selView) { body.innerHTML = `<p class="note">${esc(t('pick'))}</p>`; return; }
  if (selView) {
    const v = VIEWS.find((x) => x.n === selView), c = d5cam(v.n);
    body.innerHTML = `<div class="el"><div class="z">D5 · Scene ${v.n}</div><h3>${esc(L(v.name))}</h3></div>
    <img class="thumb" src="${viewImg(v, true)}" alt="${esc(L(v.name))}" data-open="${v.n}">
    <p class="note">${esc(v.img ? (v.full ? t('exactCam') : t('boardImg')) : t('d5preview'))}</p>
    <div class="d5">pos ${c.p.toArray().map((x) => x.toFixed(2)).join(', ')} m<br>yaw ${v.d5[3]}° · pitch ${v.d5[4]}° · FOV ${v.d5[5]}°<br>2-pt shift ${c.shift.toFixed(3)}${c.clip ? ` · clip ${nf(c.clip)} m` : ''}</div>
    <div class="btns"><button class="btn" type="button" id="goBtn">${esc(t('matchView'))}</button></div>`;
    $('#goBtn').addEventListener('click', () => goView(v.n));
    body.querySelector('[data-open]').addEventListener('click', () => openLB(v.n));
    return;
  }
  if (selHot) {
    const h = HOTS.find((x) => x.id === selHot), z = ZONES.find((x) => x.id === h.zone);
    const live = h.groups.length ? dimsOf(h.groups) : null, v = h.view ? VIEWS.find((x) => x.n === h.view) : null;
    body.innerHTML = `<div class="el"><div class="z">${HOTS.indexOf(h) + 1} · ${esc(z ? L(z.name) : L(PROJECT.full))}</div><h3>${esc(L(h.name))}</h3><p>${esc(L(h.text))}</p></div>
    <div class="facts">${h.dims ? `<div><span>${esc(t('size'))}</span><b>${esc(h.dims)}</b></div>` : ''}${live ? `<div><span>${esc(t('extents'))}</span><b>${esc(live)}</b></div>` : ''}</div>
    ${h.mats ? matChips(h.mats) : ''}
    ${v ? `<img class="thumb" src="${viewImg(v)}" alt="${esc(L(v.name))}" data-view="${v.n}">` : ''}
    <div class="btns">${h.groups.length ? `<button class="btn" type="button" id="isoBtn">${esc(isolate ? t('showAll') : t('isolate'))}</button>` : ''}<button class="btn" type="button" id="flyBtn">${esc(t('flyTo'))}</button></div>
    <p class="note" style="margin-top:10px">${esc(t('measured'))}</p>`;
    $('#isoBtn')?.addEventListener('click', () => setIsolate(isolate ? null : h.groups));
    $('#flyBtn').addEventListener('click', () => { if (mode !== 'orbit') setMode('orbit', true); if (h.view) goView(h.view); else { const c = hotCam(h); flyTo(c[0], c[1], c[2], 1400, 0); } });
  } else {
    const z = ZONES.find((x) => x.id === selZone), lvArea = ZONES.filter((x) => x.level === z.level).reduce((a, x) => a + x.area, 0);
    body.innerHTML = `<div class="el"><div class="z">${esc(t('zoning'))} · ${esc(L(LV[z.level - 1].name))} · ${esc(L(KINDS[z.kind].name))}</div><h3>${esc(L(z.name))}</h3><p>${esc(L(z.text))}</p></div>
    <div class="facts"><div><span>${esc(t('area'))}</span><b>${z.approx ? '≈ ' : ''}${nf(z.area, 1)} m²</b></div><div><span>${esc(t('share'))}</span><b>${nf((z.area / lvArea) * 100, 0)}%</b></div></div>
    <div class="btns"><button class="btn" type="button" id="isoBtn">${esc(isolate ? t('showAll') : t('isolate'))}</button>${z.hot ? `<button class="btn" type="button" id="hotBtn">${esc(L(HOTS.find((h) => h.id === z.hot)?.name))}</button>` : ''}</div>
    <p class="note" style="margin-top:10px">${esc(t('planHint'))}</p>`;
    $('#isoBtn').addEventListener('click', () => setIsolate(isolate ? null : z.groups));
    $('#hotBtn')?.addEventListener('click', () => { setMode('orbit', true); selectHot(z.hot, true); });
  }
  body.querySelectorAll('[data-mat]').forEach((b) => b.addEventListener('click', () => { setMat(b.dataset.mat); renderElement(); }));
  body.querySelector('[data-view]')?.addEventListener('click', (e) => selectView(+e.target.dataset.view));
}
function tg(id, label, on) { return `<label class="tg"><span>${esc(label)}</span><input class="sw2" type="checkbox" id="${id}" ${on ? 'checked' : ''}></label>`; }
function renderLayers() {
  if (rtab !== 'lay') return;
  $('#rbody').innerHTML = `<div class="tg" style="display:block;border:0"><span>${esc(t('quality'))}</span><div class="seg" style="margin-top:6px"><button type="button" data-q="1" aria-pressed="${S.hq}">${esc(t('hi'))}</button><button type="button" data-q="0" aria-pressed="${!S.hq}">${esc(t('fast'))}</button></div></div>`
    + tg('lShadows', t('lShadows'), S.shadows) + tg('lAO', t('lAO'), S.ao) + tg('lGlow', t('lGlow'), S.glow) + tg('lRow', t('lRow'), S.row) + tg('lLights', t('lLights'), S.lights)
    + tg('lZones', t('lZones'), S.zones) + tg('lLabels', t('vLabels'), S.labels);
  const on = (id, fn) => $('#' + id).addEventListener('change', (e) => fn(e.target.checked));
  $('#rbody').querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => setQuality(b.dataset.q === '1')));
  on('lShadows', (v) => { S.shadows = v; renderer.shadowMap.enabled = v; lookCache.forEach((m) => { m.needsUpdate = true; }); shadowsDirty = true; });
  on('lGlow', (v) => { S.glow = v; bloom.enabled = v; });
  on('lAO', (v) => { S.ao = v; });
  on('lRow', (v) => { S.row = v; syncScene(); });
  on('lLights', (v) => { S.lights = v; syncScene(); });
  on('lZones', (v) => { S.zones = v; syncFx(); });
  on('lLabels', (v) => { S.labels = v; renderTools(); });
}
$('#tabSum').addEventListener('click', () => showRight('sum'));
$('#tabEl').addEventListener('click', () => showRight('el'));
$('#tabLay').addEventListener('click', () => showRight('lay'));
$('#rightClose').addEventListener('click', () => { $('#right').classList.add('hide'); renderTools(); });

/* ---------- left panel ---------- */
const openSecs = new Set(['ov']);
function sec(id, title, sub, body) { return `<details data-s="${id}" ${openSecs.has(id) ? 'open' : ''}><summary><span>${esc(title)}${sub != null ? ` <small>· ${esc(sub)}</small>` : ''}</span></summary><div class="sec">${body}</div></details>`; }
function zoneRow(z) {
  const lvArea = ZONES.filter((x) => x.level === z.level).reduce((a, x) => a + x.area, 0), col = KINDS[z.kind].color;
  return `<button type="button" class="row" data-zone="${z.id}" aria-pressed="${selZone === z.id}"><span class="sw" style="background:${col};opacity:.85;border-radius:8px"></span><span style="flex:1"><b>${esc(L(z.name))}</b><span class="zbar"><i style="width:${((z.area / lvArea) * 100).toFixed(1)}%;background:${col}"></i></span></span><span class="num">${z.approx ? '≈ ' : ''}${nf(z.area, 1)} m²</span></button>`;
}
function renderAcc() {
  $('#acc').innerHTML = [
    sec('ov', t('overview'), null, `<p>${esc(L(BRIEF.background))}</p><p><b>${esc(L(BRIEF.goal))}</b></p>
      <div class="kv"><div><b>${nf(LW * LD, 1)} m²</b><span>${esc(t('lot'))}</span></div><div><b>${nf(LW)} × ${nf(LD)} m</b><span>${esc(t('lotSize'))}</span></div></div>
      <div class="btns"><button class="btn pri" type="button" data-act="walk">${esc(t('walkIn'))}</button><button class="btn" type="button" data-act="ex">${esc(t('exploded'))}</button></div>`),
    sec('co', t('concept'), PILLARS.length, `<p>${esc(L(BRIEF.inspiration))}</p>` + PILLARS.map((p, i) => `<button type="button" class="row" data-pill="${p.id}"><span class="sw" style="background:var(--blue);display:grid;place-items:center;color:#fff;font-weight:700">${i + 1}</span><span><b>${esc(L(p.name))}</b><span>${esc(L(p.text))}</span></span></button>`).join('')),
    sec('si', t('site'), null, `<div class="kv">${SITE.map((s) => `<div><b>${esc(lang === 'en' ? s.v.replace(/(\d),(\d)/g, '$1.$2').replace(/(\d)\.(\d{3})/g, '$1,$2') : s.v)}</b><span>${esc(L(s.k))}</span></div>`).join('')}</div>
      <button type="button" class="planthumb" data-plan="1"><img src="assets/renders/siteplan-t.webp" alt="${esc(t('openPlan'))}" loading="lazy"></button><p class="note">${esc(t('siteNote'))}</p><div class="btns"><button class="btn pri" type="button" data-act="site">${esc(t('showSite'))}</button></div>`),
    sec('zo', t('zoning'), ZONES.length + ' ' + t('zonesN'), LV.map((l) => `<div class="lvh">${esc(L(l.name))} <small>${esc(l.label)}</small></div>` + ZONES.filter((z) => z.level === l.id).map(zoneRow).join('')).join('')
      + `<div class="legend">${Object.values(KINDS).map((k) => `<span><i style="background:${k.color}"></i>${esc(L(k.name))}</span>`).join('')}</div><p class="note">${esc(t('planHint'))}</p>`),
    sec('vw', t('views'), VIEWS.length, `<div class="gal">${VIEWS.map((v) => `<button type="button" data-view="${v.n}" aria-pressed="${selView === v.n}"><img src="${viewImg(v)}" alt="${esc(L(v.name))}" loading="lazy"><span>${v.n} · ${esc(L(v.name))}</span></button>`).join('')}</div>`),
  ].join('');
  const acc = $('#acc'), closeMob = () => { if (isMobile()) $('#left').classList.add('hide'); };
  acc.querySelectorAll('details').forEach((d) => d.addEventListener('toggle', () => { if (d.open) openSecs.add(d.dataset.s); else openSecs.delete(d.dataset.s); }));
  acc.querySelectorAll('[data-zone]').forEach((b) => b.addEventListener('click', () => { selectZone(b.dataset.zone, true); closeMob(); }));
  acc.querySelectorAll('[data-pill]').forEach((b) => b.addEventListener('click', () => {
    const p = PILLARS.find((x) => x.id === b.dataset.pill);
    if (p.act === 'ex') setExplode(true); else if (p.hot) selectHot(p.hot, true); else if (p.view) selectView(p.view);
    closeMob();
  }));
  acc.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => { selectView(+b.dataset.view); closeMob(); }));
  acc.querySelector('[data-plan]')?.addEventListener('click', () => openImg('assets/renders/siteplan.webp', L({ en: 'Site plan · Denah Lokasi', id: 'Siteplan · Denah Lokasi' })));
  acc.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => {
    const a = b.dataset.act;
    if (a === 'ex') setExplode(true);
    if (a === 'walk') setMode('walk', true);
    if (a === 'site') setPlanLevel('site');
    closeMob();
  }));
}
$('#leftClose').addEventListener('click', () => { $('#left').classList.add('hide'); document.body.classList.add('lefthid'); });
$('#leftOpen').addEventListener('click', () => { $('#left').classList.remove('hide'); document.body.classList.remove('lefthid'); });
$('#mobL').addEventListener('click', () => { $('#right').classList.add('hide'); $('#left').classList.toggle('hide'); });
$('#mobR').addEventListener('click', () => { $('#left').classList.add('hide'); if ($('#right').classList.contains('hide')) showRight('lay'); else $('#right').classList.add('hide'); });

/* ---------- card ---------- */
function renderCard() {
  const c = $('#card');
  const view = mode === 'plan' ? 'plan' : exTarget ? 'ex' : 'whole';
  c.innerHTML = `<button class="x cmin" type="button" aria-label="Minimise">${c.classList.contains('min') ? '▴' : '▾'}</button><div class="n">${esc(L(CARD.n))}</div><h2>${esc(L(CARD.t))}</h2><p>${esc(L(CARD.why))}</p>
    <div class="vbtns" role="group">${[['whole', t('whole')], ['ex', t('exploded')], ['plan', t('plan')]].map(([k, l]) => `<button type="button" data-v="${k}" aria-pressed="${view === k}">${esc(l)}</button>`).join('')}</div>
    ${mode === 'plan' ? `<div class="vbtns lv" role="group">${LV.map((l) => `<button type="button" data-lv="${l.id}" aria-pressed="${planLv === l.id}">${esc(l.short)} · ${esc(l.label)}</button>`).join('')}<button type="button" data-lv="site" aria-pressed="${planLv === 'site'}">${esc(t('sitePlan'))}</button></div>` : ''}
    ${mode === 'orbit' && !exTarget ? `<div class="cutrow"><span>${esc(t('cut'))}</span><div class="vbtns cut" role="group">${CUTS.map((k) => `<button type="button" data-cut="${k.id}" aria-pressed="${cut === k.id}">${esc(k.label)}</button>`).join('')}</div></div>` : ''}
    ${mode === 'orbit' && cut ? (() => { const C = CUTS.find((k) => k.id === cut); return `<label class="cutsl"><span id="cutLbl">${esc(cutLabel())}</span><input type="range" id="cutRange" min="${C.min}" max="${C.max}" step="0.01" value="${cutAt}"></label>`; })() : ''}`;
  c.querySelector('.cmin').addEventListener('click', () => { c.classList.toggle('min'); renderCard(); });
  c.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.v)));
  c.querySelectorAll('[data-lv]').forEach((b) => b.addEventListener('click', () => setPlanLevel(b.dataset.lv === 'site' ? 'site' : +b.dataset.lv)));
  c.querySelectorAll('[data-cut]').forEach((b) => b.addEventListener('click', () => setCut(b.dataset.cut)));
  c.querySelector('#cutRange')?.addEventListener('input', (e) => { cutAt = +e.target.value; applyCut(); $('#cutLbl').textContent = cutLabel(); });
}
function setView(v) {
  if (v === 'plan') { if (exTarget) { exTarget = 0; ex = 0; tickParts(); } setMode('plan', true); }
  else if (v === 'ex') setExplode(true);
  else { if (mode !== 'orbit') setMode('orbit', true); cut = null; applyCut(); syncScene(); if (exTarget) setExplode(false); else goView(CARD.view); }
  renderCard(); renderLayers(); renderTools();
}

/* ---------- tools ---------- */
const ICON = {
  orbit: '<path d="M9 1.5 2 5v8l7 3.5 7-3.5V5zM2 5l7 3.5L16 5M9 8.5v8"/>',
  plan: '<rect x="2" y="2" width="14" height="14" rx="1"/><path d="M2 9h7V2M9 13v3"/>',
  walk: '<circle cx="9" cy="3" r="1.6"/><path d="M9 6v5l-2 5M9 11l2 5M6 8.5l3-2 3 2"/>',
  ex: '<path d="M9 1.5 2 5l7 3.5L16 5zM2 9l7 3.5L16 9M2 13l7 3.5 7-3.5"/>',
  labels: '<path d="M9 16s5-4.6 5-8.5A5 5 0 0 0 4 7.5C4 11.4 9 16 9 16z"/><circle cx="9" cy="7.5" r="1.8"/>',
  insp: '<circle cx="9" cy="9" r="7"/><path d="M9 8v5M9 5v.5"/>',
  reset: '<path d="M3 9a6 6 0 1 0 2-4.5M3 2v4h4"/>',
};
function renderTools() {
  const items = [['orbit', t('v3d'), mode === 'orbit' && !exTarget], ['plan', t('vPlan'), mode === 'plan'], ['walk', t('vWalk'), mode === 'walk'], ['ex', t('vExplode'), !!exTarget], '-', ['labels', t('vLabels'), S.labels], ['insp', t('insp'), !$('#right').classList.contains('hide')], ['reset', t('vReset'), false]];
  $('#tools').innerHTML = items.map((it) => (it === '-' ? '<hr>' : `<button type="button" data-tool="${it[0]}" aria-pressed="${it[2]}" aria-label="${esc(it[1])}"><svg width="19" height="19" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round">${ICON[it[0]]}</svg><span>${esc(it[1])}</span></button>`)).join('');
  $('#tools').querySelectorAll('[data-tool]').forEach((b) => b.addEventListener('click', () => tool(b.dataset.tool)));
}
function tool(k) {
  if (k === 'orbit') { if (exTarget) setExplode(false); setMode('orbit', true); }
  if (k === 'plan') setMode(mode === 'plan' ? 'orbit' : 'plan', true);
  if (k === 'walk') setMode(mode === 'walk' ? 'orbit' : 'walk', true);
  if (k === 'ex') setExplode(!exTarget);
  if (k === 'labels') { S.labels = !S.labels; renderLayers(); }
  if (k === 'insp') { if ($('#right').classList.contains('hide')) showRight(rtab); else $('#right').classList.add('hide'); }
  if (k === 'reset') { exTarget = 0; setMode('orbit', true); cut = null; applyCut(); isolate = null; matSel = null; selHot = selZone = selView = null; refreshMaterials(); goView(CARD.view); renderAcc(); }
  renderTools(); renderCard(); hint();
}
function hint(msg) {
  const h = $('#hint'); let m = msg || '';
  if (!m) {
    if (exTarget) m = t('explodeHint'); else if (mode === 'walk') m = t('walkHint');
    else if (mode === 'plan') m = planLv === 'site' ? t('siteHint') : `${L(LV[planLv - 1].name)} ${LV[planLv - 1].label} · ${t('planHint')}`;
    else if (cut) m = `${t('cut')} ${CUTS.find((c) => c.id === cut).label} · ${t('cutHint')}`;
  }
  h.hidden = !m; h.textContent = m;
}

/* ---------- picking ---------- */
const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
function visibleChain(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
function pick(ev, objs) {
  const r = canvas.getBoundingClientRect(); ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, active); ray.near = active === cam ? cam.near : 0; ray.far = Infinity;
  for (const h of ray.intersectObjects(objs, false)) {
    if (!visibleChain(h.object) || h.object.material === ghostMat) continue;
    return h;
  }
  return null;
}

/* ---------- walk: feet follow the ground, the floors and the stair treads; walls stop you (doors and glass let you through) ---------- */
const walk = { yaw: 0, pitch: 0, keys: {}, glide: null, feet: 0 };
const EYE = 1.6;
const _o = new THREE.Vector3(), _d = new THREE.Vector3(), DOWN = new THREE.Vector3(0, -1, 0);
let groundMesh = null;
function floorUnder(x, z, feet) {
  _o.set(x, feet + 0.55, z); ray.set(_o, DOWN); ray.near = 0; ray.far = 4;
  const objs = groundMesh ? [...walkFloors, groundMesh] : walkFloors;
  const h = ray.intersectObjects(objs, false)[0];
  return h ? h.point.y : 0;
}
function blocked(from, dx, dz, feet) {
  const len = Math.hypot(dx, dz); if (len < 1e-6) return false;
  _d.set(dx / len, 0, dz / len);
  for (const hgt of [0.6, 1.4]) {
    _o.set(from.x, feet + hgt, from.z); ray.set(_o, _d); ray.near = 0; ray.far = len + 0.22;
    if (ray.intersectObjects(walkWalls, false).length) return true;
  }
  return false;
}
let down = null, lastTap = 0;
canvas.addEventListener('pointerdown', (e) => { down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, moved: false }; });
canvas.addEventListener('pointermove', (e) => {
  if (!down) return;
  if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) down.moved = true;
  if (mode === 'walk') { walk.yaw -= (e.clientX - down.lx) * 0.0045; walk.pitch = clamp(walk.pitch - (e.clientY - down.ly) * 0.0045, -1.2, 1.2); }
  down.lx = e.clientX; down.ly = e.clientY;
});
canvas.addEventListener('pointerup', (e) => {
  if (down && !down.moved && mode === 'walk' && e.pointerType !== 'mouse') { const now = performance.now(); if (now - lastTap < 320) walkTo(e); lastTap = now; }
  down = null;
});
function walkTo(e) {
  const h = pick(e, groundMesh ? [...walkFloors, groundMesh] : walkFloors); if (!h) return;
  walk.glide = { t0: performance.now(), from: cam.position.clone(), to: new THREE.Vector3(h.point.x, h.point.y + EYE, h.point.z), feet0: walk.feet, feet1: h.point.y };
}
canvas.addEventListener('dblclick', (e) => { if (mode === 'walk') walkTo(e); });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (!$('#lb').hidden) closeLB(); else if (exTarget) setExplode(false); else if (mode !== 'orbit') setMode('orbit', true); }
  if (e.target.closest?.('input,textarea,select')) return;
  walk.keys[e.key.toLowerCase()] = true;
});
addEventListener('keyup', (e) => { walk.keys[e.key.toLowerCase()] = false; });
function tickWalk(dt, now) {
  if (mode !== 'walk') return;
  const k = walk.keys, f = (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0), r = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0), sp = 1.5 * dt;
  if (f || r) {
    walk.glide = null;
    const dx = (-Math.sin(walk.yaw) * f + Math.cos(walk.yaw) * r) * sp, dz = (-Math.cos(walk.yaw) * f - Math.sin(walk.yaw) * r) * sp;
    if (!blocked(cam.position, dx, dz, walk.feet)) { cam.position.x += dx; cam.position.z += dz; }
    else if (!blocked(cam.position, dx, 0, walk.feet)) cam.position.x += dx;
    else if (!blocked(cam.position, 0, dz, walk.feet)) cam.position.z += dz;
  }
  if (walk.glide) { const g = walk.glide, kk = ease((now - g.t0) / 1300); cam.position.lerpVectors(g.from, g.to, kk); walk.feet = lerp(g.feet0, g.feet1, kk); if (kk >= 1) walk.glide = null; }
  else {
    const fy = floorUnder(cam.position.x, cam.position.z, walk.feet);
    walk.feet = lerp(walk.feet, fy, Math.min(1, dt * 10));
  }
  confine(cam.position); cam.position.y = walk.feet + EYE;
  cam.rotation.order = 'YXZ'; cam.rotation.set(walk.pitch, walk.yaw, 0);
}

/* ---------- renders: lightbox ---------- */
let lbN = null;
function openLB(n) { const v = VIEWS.find((x) => x.n === n); if (!v) return; openImg(viewImg(v, true), `Scene ${v.n} · ${L(v.name)}`, n); }
function openImg(src, title, n = null) {
  lbN = n; $('#lbImg').src = src; $('#lbImg').alt = title; $('#lbTitle').textContent = title;
  $('#lbMatch').textContent = t('matchView'); $('#lbMatch').hidden = n == null; $('#lbClose').textContent = t('close');
  $('#lb').hidden = false; $('#lbClose').focus();
}
function closeLB() { $('#lb').hidden = true; }
$('#lbClose').addEventListener('click', closeLB);
$('#lbMatch').addEventListener('click', () => { closeLB(); if (lbN) selectView(lbN); });
$('#lb').addEventListener('click', (e) => { if (e.target.id === 'lb') closeLB(); });

/* ---------- static text, language ---------- */
function renderStatic() {
  document.documentElement.lang = lang;
  $('#brandSub').textContent = L(PROJECT.sub);
  document.querySelectorAll('[data-t]').forEach((el) => { el.textContent = t(el.dataset.t); });
  $('#lang').textContent = t('langBtn'); $('#lang').setAttribute('aria-label', lang === 'id' ? 'English' : 'Bahasa Indonesia');
}
function renderAll() { renderStatic(); renderCard(); renderTools(); renderAcc(); renderRight(); buildLabels(); hint(); }
$('#lang').addEventListener('click', () => { lang = lang === 'id' ? 'en' : 'id'; try { localStorage.setItem('mh-lang', lang); } catch (e) { /* ignore */ } renderAll(); });
$('#full').addEventListener('click', () => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch (e) { /* not allowed */ } });

/* ---------- resize + loop ---------- */
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); composer.setPixelRatio(PR); composer.setSize(w, h);
  cam.aspect = w / h;
  if (lastView != null && !fly) { const f = fitD5(d5cam(lastView)); cam.fov = f.fov; shift = f.shift; }
  applyProjection();
  const half = 5.2, a = w / h; ocam.left = -half * a; ocam.right = half * a; ocam.top = half; ocam.bottom = -half; ocam.updateProjectionMatrix();
}
addEventListener('resize', resize);
if (isMobile()) { $('#left').classList.add('hide'); $('#right').classList.add('hide'); document.body.classList.add('lefthid'); }

let last = performance.now(), fpsN = 0, fpsT = 0;
renderer.setAnimationLoop((now) => {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (ex !== exTarget) { ex += (exTarget - ex) * Math.min(1, dt * 3.2); if (Math.abs(ex - exTarget) < 0.002) { ex = exTarget; syncScene(); } tickParts(); shadowsDirty = true; }
  tickFly(now); tickUnshift(now); tickWalk(dt, now);
  if (mode === 'orbit') {
    controls.update();
    if (!fly && lastView == null && !exploded()) { const a = pull(cam.position), b = pull(controls.target); if (a || b) cam.lookAt(controls.target); }
  } else if (mode === 'plan') pcontrols.update();
  if (shadowsDirty && S.shadows) { renderer.shadowMap.needsUpdate = true; shadowsDirty = false; }
  gtao.enabled = S.ao; bloom.enabled = S.glow;
  if ((S.glow || S.ao) && mode !== 'plan') composer.render(); else renderer.render(scene, active);
  tickLabels();
  fpsN++; fpsT += dt;
  if (fpsT > 2.5) { const fps = fpsN / fpsT; if (fps < 26 && PR > 1) { PR = Math.max(1, PR - 0.25); renderer.setPixelRatio(PR); resize(); } fpsN = 0; fpsT = 0; }
});

groundMesh = grassMesh;
resize(); renderAll();
cam.position.set(HCX + 9, 4.2, 12); controls.target.set(HCX, 2.6, HCZ); controls.update();
goView(CARD.view, 0);
boot();
}
