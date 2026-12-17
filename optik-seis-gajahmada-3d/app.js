// Optik Seis Gajahmada · interactive 3D viewer (three.js). Content, D5 cameras and D5 materials live in content.js.
// Same viewer as the Optik Seis retail store (Java Supermall), set up for a shophouse on a street.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PROJECT, MODELS, ROOM, D5MAP, VIEWS, PERF, PERF_LAYER, WASHES, DIM, UI, BRIEF, PILLARS, LOOK, LOOK_DEFAULT, MATS, ZONES, HOTS, STORY } from './content.js';

{
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let lang = 'en';
try { lang = localStorage.getItem('seis-lang') || ((navigator.language || '').toLowerCase().startsWith('id') ? 'id' : 'en'); } catch (e) { /* storage blocked */ }
const L = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? (o[lang] ?? o.en) : o);
const t = (k) => UI[lang]?.[k] ?? UI.en[k] ?? k;
const nf = (v, d = 2) => Number(v).toLocaleString(lang === 'id' ? 'id-ID' : 'en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const U = PROJECT.unit, UW = U.x1 - U.x0, UD = U.z1 - U.z0, UCX = (U.x0 + U.x1) / 2, UCZ = (U.z0 + U.z1) / 2;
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
const S = { ceiling: true, zones: false, labels: true, shadows: true, refl: true, glow: true, ao: true, hq: !lowPower };
if (!S.hq) { S.refl = false; S.glow = false; S.shadows = false; S.ao = false; }
let PR = Math.min(devicePixelRatio || 1, S.hq ? 1.5 : 1.25);
renderer.setPixelRatio(PR);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 0.8;
renderer.localClippingEnabled = true;
renderer.shadowMap.enabled = S.shadows;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;
RectAreaLightUniformsLib.init();

const scene = new THREE.Scene();
scene.background = new THREE.Color('#e4e6ea');   // a plain daylight sky
const pmrem = new THREE.PMREMGenerator(renderer);
const roomEnv = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = roomEnv;          // soft fill for matte surfaces
scene.environmentIntensity = 0.6;   // chrome and gloss get their own captured reflections (captureEnv)

const cam = new THREE.PerspectiveCamera(60, 1, 0.03, 120);
const ocam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 200);
ocam.up.set(0, 0, -1);
let active = cam;
const controls = new OrbitControls(cam, canvas);
Object.assign(controls, { enableDamping: true, dampingFactor: 0.09, minDistance: 0.3, maxDistance: 12, rotateSpeed: 0.55, zoomSpeed: 0.8, panSpeed: 0.8 });
// the plan is drawn with the long side of the shop across the screen on landscape screens, and up the screen on portrait ones
let pcontrols = null, planLand = null;
function planControls() {
  const land = innerWidth >= innerHeight;
  if (land === planLand && pcontrols) return;
  planLand = land; ocam.up.set(...(land ? [-1, 0, 0] : [0, 0, -1]));
  const was = pcontrols?.enabled || false; pcontrols?.dispose();
  pcontrols = new OrbitControls(ocam, canvas);
  Object.assign(pcontrols, { enableRotate: false, enableDamping: true, screenSpacePanning: true, enabled: was, minZoom: 0.5, maxZoom: 8 });
  pcontrols.target.set(UCX, 0, UCZ); ocam.position.set(UCX, 30, UCZ); pcontrols.update();
}
planControls();

// light: D5 lit the shop with its glowing ceiling strip ([Color H01]) and 50 spot lights at the ceiling aimed at the walls.
// In real time: the strip is an area light (the only area light, since a glossy plate or a mirror shows an area light's
// shape: it has to be a real one); the rows of wall spots are six spot lights aimed at the displays; three spots along the
// strip and one in the hanging frame over the counter cast the soft shadows (drawn once, the shop does not move); the
// hemisphere's lower colour stands in for the light the bright floor throws back onto the ceiling.
const hemi = new THREE.HemisphereLight(0xffffff, 0xe6e2dc, 0.6);
const STRIP = { x0: 2.64, x1: 3.70, z0: -13.01, z1: -1.86, y: 3.10 };
const ceilLight = new THREE.RectAreaLight(0xfffaf3, 3.2, STRIP.x1 - STRIP.x0, STRIP.z1 - STRIP.z0);
ceilLight.position.set((STRIP.x0 + STRIP.x1) / 2, STRIP.y - 0.02, (STRIP.z0 + STRIP.z1) / 2); ceilLight.rotation.x = -Math.PI / 2;
const washes = WASHES.flatMap(([x, z0, z1, side]) => {
  const n = 2, out = [];
  for (let i = 0; i < n; i++) {
    const z = z0 + ((i + 0.5) / n) * (z1 - z0), l = new THREE.SpotLight(0xfff8f0, 8, 0, rad(48), 0.75, 2);
    l.position.set(side === 'L' ? x + 0.2 : x - 0.2, 3.0, z); l.target.position.set(side === 'L' ? U.x0 + 0.15 : U.x1 - 0.15, 1.0, z);
    out.push(l);
  }
  return out;
});
function shadowSpot(color, cd, x, y, z, tx, ty, tz, angle, far) {
  const l = new THREE.SpotLight(color, cd, far, angle, 0.85, 2);
  l.position.set(x, y, z); l.target.position.set(tx, ty, tz);
  l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0006; l.shadow.normalBias = 0.025;
  Object.assign(l.shadow.camera, { near: 0.2, far });
  return l;
}
const spots = [-3.2, -7.4, -11.4].map((z) => shadowSpot(0xfff6ec, 9, UCX, 3.02, z, UCX, U.floor, z - 0.01, rad(62), 7));
const counterSpot = shadowSpot(0xfffaf3, 3.2, 4.22, 1.9, -3.75, 4.22, U.floor, -3.76, rad(70), 3);   // the light frame over the counter
const sun = new THREE.DirectionalLight(0xffffff, 0.9);
sun.position.set(UCX + 8, 15, 9); sun.target.position.set(UCX, 0, 1);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 });
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02; sun.shadow.radius = 4;
scene.add(hemi, ceilLight, ...washes, sun, sun.target, ...spots, counterSpot);
for (const l of [...spots, counterSpot, ...washes]) scene.add(l.target);

const planCut = new THREE.Plane(new THREE.Vector3(0, -1, 0), U.floor + 1.4);

/* ---------- state ---------- */
let mode = 'orbit';           // orbit | plan | walk
let curStage = STORY.length - 1, selHot = null, selZone = null, selView = null;
let isolate = null, matSel = null, shadowsDirty = true, exTarget = 0, ex = 0;
const exploded = () => exTarget > 0 || ex > 0.002;
const parts = {};
const storeMeshes = [], mallMeshes = [];
let storeRoot = null, mallRoot = null;
const fx = new THREE.Group(); scene.add(fx);

/* ---------- materials from D5 ---------- */
const iorFromSpec = (s) => { const f = Math.sqrt(0.08 * clamp(s, 0.05, 1)); return (1 + f) / (1 - f); };   // UE/D5 specular → index of refraction
function noiseTex(size, oct, seed) {
  let s = seed; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); const img = g.createImageData(size, size);
  const acc = new Float32Array(size * size);
  for (let o = 0; o < oct; o++) {
    const n = 4 << o, grid = Array.from({ length: n * n }, rnd), amp = 1 / (o + 1.2);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const fx = (x / size) * n, fy = (y / size) * n, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
      const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      const a = grid[(y0 % n) * n + (x0 % n)], b = grid[(y0 % n) * n + ((x0 + 1) % n)], cc = grid[((y0 + 1) % n) * n + (x0 % n)], d = grid[((y0 + 1) % n) * n + ((x0 + 1) % n)];
      acc[y * size + x] += (a + (b - a) * sx + (cc - a) * sy + (a - b - cc + d) * sx * sy) * amp;
    }
  }
  let mn = Infinity, mx = -Infinity; for (const v of acc) { mn = Math.min(mn, v); mx = Math.max(mx, v); }
  for (let i = 0; i < acc.length; i++) { const v = ((acc[i] - mn) / (mx - mn)) * 255; img.data.set([v, v, v, 255], i * 4); }
  g.putImageData(img, 0, 0);
  const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.colorSpace = THREE.NoColorSpace;
  return tx;
}
const concreteTex = noiseTex(256, 5, 1234);

/* ---------- reflections ----------
   Floor: a planar mirror rendered every frame from a camera mirrored in the floor (y = 0.20), blurred by the floor's roughness,
   read by the floor material itself, so the reflection is glued to the tiles and has no edge.
   Chrome, mirrors and gloss: cube maps captured inside the shop and in the street, box-projected onto the real room
   walls so a reflection sits where the reflected object is, instead of floating with the camera. */
const BOXES = {
  store: { min: new THREE.Vector3(U.x0, U.floor, U.z0), max: new THREE.Vector3(U.x1, U.ceil, U.z1), pos: new THREE.Vector3(UCX, 1.55, -8.2) },
  hall: { min: new THREE.Vector3(ROOM.box.x0, -0.2, ROOM.porchZ), max: new THREE.Vector3(ROOM.box.x1, 12, ROOM.box.z1), pos: new THREE.Vector3(UCX, 5.5, 10) },   // the street, seen from across the road
};
const boxU = Object.fromEntries(Object.entries(BOXES).map(([k, b]) => [k, { bpMin: { value: b.min }, bpMax: { value: b.max }, bpPos: { value: b.pos } }]));
const mirror = {
  rt: new THREE.WebGLRenderTarget(512, 512, { type: THREE.HalfFloatType, samples: 4 }),
  cam: new THREE.PerspectiveCamera(),
  tex: new THREE.Matrix4(),
  on: { value: 0 },
};
const mirrorU = { tMirror: { value: mirror.rt.texture }, mirrorMat: { value: mirror.tex }, mirrorOn: mirror.on };
// the wall mirrors read the shop's capture straight (sharp), not the pre-blurred reflection map that gloss uses
const sharp = { rt: null, on: { value: 0 } };
sharp.rt = new THREE.WebGLCubeRenderTarget(S.hq ? 1024 : 512, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
const sharpU = { tSharp: { value: sharp.rt.texture }, sharpOn: sharp.on };
const BP_CHUNK = THREE.ShaderChunk.envmap_physical_pars_fragment;
const BP_LINE = 'vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );';
const BP_OK = BP_CHUNK.includes(BP_LINE);
function patchMaterial(m, f) {
  m.onBeforeCompile = (sh) => {
    let vs = sh.vertexShader, fs = sh.fragmentShader;
    vs = vs.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;' + (f.perf ? '\nattribute vec3 perfN; varying vec3 vPN;' : ''))
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec4 wp4 = vec4(transformed, 1.0); vec3 wn3 = objectNormal;
        #ifdef USE_INSTANCING
          wp4 = instanceMatrix * wp4; wn3 = mat3(instanceMatrix) * wn3;
        #endif
        vWP = (modelMatrix * wp4).xyz; vWN = normalize(mat3(modelMatrix) * wn3);` + (f.perf ? `
        vec3 pn3 = perfN;
        #ifdef USE_INSTANCING
          pn3 = mat3(instanceMatrix) * pn3;
        #endif
        vPN = mat3(modelMatrix) * pn3;` : ''));
    fs = fs.replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;');
    if (f.perf) {
      // round holes on a staggered grid (every other row shifted half a pitch), laid out in the plane of each plate (u along the plate, v up)
      // the plates are pleated: the layout follows the plate's overall direction (perfN, the normal averaged over a pleat),
      // so the rows of holes run straight across the folds
      sh.uniforms.perfP = { value: new THREE.Vector3(f.perf.r, f.perf.pitch, f.perf.rows || 0.866) }; sh.uniforms.perfS = { value: f.perf.zStretch || f.perf.stretch || 1 }; sh.uniforms.perfAll = { value: f.perf.stretch ? 1 : 0 }; sh.uniforms.perfB = { value: f.perf.backed || 0 };
      fs = fs.replace('#include <common>', '#include <common>\nuniform vec3 perfP; uniform float perfS; uniform float perfB; uniform float perfAll; varying vec3 vPN;')
        .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        float perfFar = 1.0, perfA = 1.0, perfHole = 0.0;
        { vec3 fn = normalize(cross(dFdx(vWP), dFdy(vWP))), pn = normalize(vPN);
          if (abs(dot(fn, pn)) < 0.25 || ${f.perf.flat ? 'true' : 'false'}) pn = fn;   // a piece set across its plate's plane (a return, a fold edge), or a flat sheet: its own face
          vec3 tg = vec3(pn.z, 0.0, -pn.x); float tl = length(tg);
          if (tl > 0.5 && abs(fn.y) < 0.7) {
            tg /= tl;
            float sy = (perfAll > 0.5 || abs(pn.z) > 0.9) ? perfS : 1.0;   // the pattern stretched upright: on every plate of a partition, on boards facing along the shop
            float u = dot(vWP, tg) / perfP.y, v = vWP.y / sy / (perfP.y * perfP.z);
            float row = floor(v + 0.5);
            vec2 q = vec2((fract(u + 0.5 * mod(row, 2.0) + 0.5) - 0.5) * perfP.y, (v - row) * perfP.y * perfP.z);
            // near: the real holes; where they get smaller than a few pixels, a fine screen-door with the same open share,
            // so a far plate stays see-through instead of turning solid or shimmering
            float open = 3.14159 * perfP.x * perfP.x / (perfP.y * perfP.y * perfP.z);
            float ign = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
            perfFar = smoothstep(0.12, 0.3, fwidth(u));
            float dd = length(q) - perfP.x, cov = clamp(0.5 + dd / max(fwidth(dd), 1e-5), 0.0, 1.0);
            if (perfB > 0.0 && abs(pn.x) > 0.7) {
              // a plate a hand's width in front of the wall mirror: a hole shows the plate's own unlit back in the mirror,
              // so it is drawn as a dark, matt dot rather than cut out (an average shade once the dots get too small)
              perfHole = perfFar < 0.5 ? 1.0 - cov : open;
            } else if (perfFar < 0.5) {   // the edge of each hole is anti-aliased through the multisampled coverage
              perfA = cov;
              if (perfA < 0.02) discard;
            } else if (step(ign, open) > 0.5) discard;
          } }`)
        .replace('#include <alphatest_fragment>', '#include <alphatest_fragment>\ndiffuseColor.a *= perfA; diffuseColor.rgb *= mix(1.0, perfB, perfHole);')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, 1.0, perfHole);')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor *= 1.0 - perfHole;')

    }
    if (f.dim) {
      // parts of the shop D5 leaves without a light of their own (the back area behind the logo wall) stay dimmer
      fs = fs.replace('#include <opaque_fragment>', `{ float dk = 1.0;
          ${DIM.map((d) => `if (vWP.x > ${d.x0.toFixed(3)} && vWP.x < ${d.x1.toFixed(3)}) dk = min(dk, mix(${d.k.toFixed(3)}, 1.0, smoothstep(${(d.z1 - d.fade).toFixed(3)}, ${d.z1.toFixed(3)}, vWP.z)));`).join('\n')}
          outgoingLight *= dk; }
        #include <opaque_fragment>`);
    }
    if (f.glass) {
      // glass: the body fades with opacity, the reflection does not (premultiplied), so panes read as glass, not haze
      fs = fs.replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb = totalDiffuse * diffuseColor.a + totalSpecular + totalEmissiveRadiance;')
        .replace('#include <premultiplied_alpha_fragment>', '');
    }
    if (f.concrete) {
      sh.uniforms.tConc = { value: concreteTex };
      fs = fs.replace('#include <common>', '#include <common>\nuniform sampler2D tConc;')
        .replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 bw = abs(normalize(vWN)); bw /= (bw.x + bw.y + bw.z + 1e-4);
          float c = texture2D(tConc, vWP.zy * 0.28).r * bw.x + texture2D(tConc, vWP.xz * 0.28).r * bw.y + texture2D(tConc, vWP.xy * 0.28).r * bw.z;
          float g = texture2D(tConc, vWP.xz * 2.3 + vWP.y).r;
          diffuseColor.rgb *= mix(0.80, 1.12, c) * mix(0.96, 1.03, g); }`);
    }
    if (f.box && BP_OK) {
      Object.assign(sh.uniforms, boxU[f.box]);
      if (f.sharp) Object.assign(sh.uniforms, sharpU);
      fs = fs.replace('#include <envmap_physical_pars_fragment>', `uniform vec3 bpMin; uniform vec3 bpMax; uniform vec3 bpPos;${f.sharp ? ' uniform samplerCube tSharp; uniform float sharpOn;' : ''}
        vec3 boxProject(vec3 v) {
          vec3 a = (bpMax - vWP) / v, b = (bpMin - vWP) / v;
          vec3 t = max(a, b);
          float d = min(min(t.x, t.y), t.z);
          return d > 0.0 ? normalize(vWP + v * d - bpPos) : v;
        }
        ` + BP_CHUNK.replace(BP_LINE, 'reflectVec = boxProject( reflectVec );\n' + (f.sharp
          ? 'vec4 envMapColor = sharpOn > 0.5 ? vec4( textureCube( tSharp, reflectVec ).rgb, 1.0 ) : textureCubeUV( envMap, envMapRotation * reflectVec, roughness );'
          : BP_LINE)));
    }
    if (f.mirror) {
      Object.assign(sh.uniforms, mirrorU);
      fs = fs.replace('#include <common>', '#include <common>\nuniform sampler2D tMirror; uniform mat4 mirrorMat; uniform float mirrorOn;')
        .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        if (mirrorOn > 0.5) {
          vec4 mc = mirrorMat * vec4(vWP, 1.0);
          if (mc.w > 0.0) {
            vec2 uv = mc.xy / mc.w;
            vec2 px = 1.0 / vec2(textureSize(tMirror, 0));
            float r = 1.0 + 40.0 * material.roughness;
            vec3 mr = texture2D(tMirror, uv).rgb * 0.36
              + (texture2D(tMirror, uv + vec2(r, 0.0) * px).rgb + texture2D(tMirror, uv - vec2(r, 0.0) * px).rgb
              +  texture2D(tMirror, uv + vec2(0.0, r) * px).rgb + texture2D(tMirror, uv - vec2(0.0, r) * px).rgb) * 0.16;
            vec2 e = smoothstep(vec2(0.0), vec2(0.02), uv) * smoothstep(vec2(0.0), vec2(0.02), 1.0 - uv);
            radiance = mix(radiance, mr * 0.75, e.x * e.y);
          }
        }`);
    }
    sh.vertexShader = vs; sh.fragmentShader = fs;
  };
  const key = [f.concrete && 'c', f.box && 'b', f.mirror && 'm', f.perf && 'p' + (f.perf.flat ? 'f' : ''), f.glass && 'g', f.dim && 'd', f.sharp && 's'].filter(Boolean).join('') || 'plain';   // per-pattern sizes are uniforms, so one program serves them all
  m.customProgramCacheKey = () => key;
}
const _mp = new THREE.Plane(), _q = new THREE.Vector4(), _cp = new THREE.Vector4(), _f = new THREE.Vector3(), _u = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
const BIAS = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
const floorMeshes = [];
function renderMirror() {
  mirror.on.value = 0;
  if (!S.refl || mode === 'plan' || exploded() || cam.position.y <= U.floor + 0.02) return;
  const mc = mirror.cam, h = U.floor;
  // the camera mirrored in the floor, with a plain (unshifted) lens wide enough to hold the lens-shifted view
  mc.position.set(cam.position.x, 2 * h - cam.position.y, cam.position.z);
  _f.set(0, 0, -1).applyQuaternion(cam.quaternion); _f.y = -_f.y;
  _u.set(0, 1, 0).applyQuaternion(cam.quaternion); _u.y = -_u.y;
  mc.up.copy(_u); mc.lookAt(mc.position.x + _f.x, mc.position.y + _f.y, mc.position.z + _f.z);
  mc.fov = deg(2 * Math.atan(Math.tan(rad(cam.fov) / 2) * (1 + Math.abs(shift)) * 1.06)); mc.aspect = cam.aspect;
  mc.near = cam.near; mc.far = cam.far; mc.updateProjectionMatrix(); mc.updateMatrixWorld();
  mirror.tex.copy(BIAS).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
  // oblique near plane on the floor, so nothing below it shows in the reflection
  _mp.setFromNormalAndCoplanarPoint(_up, _f.set(0, h, 0)).applyMatrix4(mc.matrixWorldInverse);
  _cp.set(_mp.normal.x, _mp.normal.y, _mp.normal.z, _mp.constant);
  const P = mc.projectionMatrix.elements;
  _q.set((Math.sign(_cp.x) + P[8]) / P[0], (Math.sign(_cp.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]);
  _cp.multiplyScalar(2 / _cp.dot(_q));
  P[2] = _cp.x; P[6] = _cp.y; P[10] = _cp.z + 1 - 0.003; P[14] = _cp.w;
  const hidden = [zoneG, measG, unitG, parts.int_glasses?.obj, ...floorMeshes].filter((o) => o?.visible); hidden.forEach((o) => (o.visible = false));   // the frames are too small to read in a blurred floor
  const prevRT = renderer.getRenderTarget();
  renderer.setRenderTarget(mirror.rt); renderer.clear(); renderer.render(scene, mc); renderer.setRenderTarget(prevRT);
  hidden.forEach((o) => (o.visible = true));
  mirror.on.value = 1;
}

// the overall direction of each perforated plate. The plates are pleated, so a vertex normal says little: the mesh is split into
// connected pieces (touching vertices count as connected), and each piece's main horizontal direction (PCA of its vertices)
// gives the plate's plane. Stored per vertex as 'perfN', in the mesh's own space, and read by the hole pattern.
function perfNormals(o) {
  const g = o.geometry; if (g.attributes.perfN) return;
  const P = g.attributes.position, n = P.count, out = new Float32Array(n * 3);
  o.updateWorldMatrix(true, false);
  const M = o.matrixWorld.clone();
  if (o.isInstancedMesh) { const I = new THREE.Matrix4(); o.getMatrixAt(0, I); M.multiply(I); }
  const w = new Float32Array(n * 3), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); w[i * 3] = v.x; w[i * 3 + 1] = v.y; w[i * 3 + 2] = v.z; }
  const up = new Int32Array(n).map((_, i) => i);
  const find = (i) => { while (up[i] !== i) { up[i] = up[up[i]]; i = up[i]; } return i; };
  const join = (a, b) => { a = find(a); b = find(b); if (a !== b) up[a] = b; };
  const ix = g.index;
  if (ix) for (let t = 0; t < ix.count; t += 3) { join(ix.getX(t), ix.getX(t + 1)); join(ix.getX(t), ix.getX(t + 2)); }
  const seen = new Map();
  for (let i = 0; i < n; i++) {
    const k = Math.round(w[i * 3] * 500) + ',' + Math.round(w[i * 3 + 1] * 500) + ',' + Math.round(w[i * 3 + 2] * 500);
    if (seen.has(k)) join(i, seen.get(k)); else seen.set(k, i);
  }
  const acc = new Map();
  for (let i = 0; i < n; i++) {
    const r = find(i); let a = acc.get(r); if (!a) acc.set(r, (a = [0, 0, 0, 0, 0, 0]));
    const x = w[i * 3], z = w[i * 3 + 2]; a[0]++; a[1] += x; a[2] += z; a[3] += x * x; a[4] += z * z; a[5] += x * z;
  }
  const Mi = new THREE.Matrix3().setFromMatrix4(M).invert(), dir = new Map();
  for (const [r, a] of acc) {
    const mx = a[1] / a[0], mz = a[2] / a[0], cxx = a[3] / a[0] - mx * mx, czz = a[4] / a[0] - mz * mz, cxz = a[5] / a[0] - mx * mz;
    const th = 0.5 * Math.atan2(2 * cxz, cxx - czz);   // the main horizontal direction of the piece
    dir.set(r, new THREE.Vector3(-Math.sin(th), 0, Math.cos(th)).applyMatrix3(Mi).normalize());   // its plane's normal, in mesh space
  }
  for (let i = 0; i < n; i++) { const d = dir.get(find(i)); out[i * 3] = d.x; out[i * 3 + 1] = d.y; out[i * 3 + 2] = d.z; }
  g.setAttribute('perfN', new THREE.BufferAttribute(out, 3));
}
const lookCache = new Map();
function lookFor(src, layer) {
  const name = (src.name || '').trim();
  const hall = !STORE_PARTS.includes(layer) || layer === 'store_facade';   // faces the street
  const rule = LOOK.find((r) => (r.exact ? name === r.m[0] : r.m.some((k) => k && name.includes(k))));
  const R = { ...LOOK_DEFAULT, ...(rule || {}) };
  if (R.perf === 'panel' && PERF_LAYER[layer]) R.perf = PERF_LAYER[layer];
  if (R.perf && layer === 'int_glasses') { R.perf = null; R.color = '#f2f2f2'; R.rough = 0.4; R.metal = 0; }   // untextured bits of the frames: plain plastic
  const key = src.uuid + (hall ? ':h' : '') + (R.perf ? ':' + R.perf : '');
  if (lookCache.has(key)) return lookCache.get(key);
  // D5 swapped metals, glass and the wall finish for its own library materials, so their SketchUp swatch textures are dropped
  const keepMap = !(R.concrete || (R.metal ?? 0) >= 0.9 || R.glass != null);
  const m = new THREE.MeshPhysicalMaterial({ color: src.color.clone(), map: keepMap ? src.map || null : null, side: R.single ? THREE.FrontSide : THREE.DoubleSide });
  if (R.color) m.color.set(R.color);
  m.roughness = R.rough; m.metalness = R.metal ?? 0; m.ior = R.ior || iorFromSpec(R.spec ?? 0.3);
  if (src.alphaTest > 0 && m.map) m.alphaTest = src.alphaTest;   // the logo is a cut-out
  if (R.front) { m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -4; }
  if (R.cc) { m.clearcoat = R.cc; m.clearcoatRoughness = 0.04; }   // lacquered finish
  if (R.perf) m.alphaToCoverage = true;
  // D5 glass 'opacity' is how clear the pane is; real-time glass has no refraction, so the tint is kept light
  if (R.glass != null) {
    m.transparent = true; m.opacity = R.alpha ?? clamp(0.5 - 0.4 * R.glass, 0.08, 0.5); m.depthWrite = false; m.premultipliedAlpha = true;
    if (R.alpha == null) m.color.lerp(new THREE.Color('#ffffff'), 0.4);
    if (R.glass >= 0.9) { m.specularIntensity = 0.35; m.userData.envK = 0.7; }   // clear panes and shelves: a light sheen, so stacked shelves seen edge-on stay clear
  }
  else if (src.transparent && src.opacity < 0.99) { m.transparent = true; m.opacity = src.opacity; m.depthWrite = false; }
  if (R.emissive) { m.emissive.set(R.ecolor || '#ffffff'); m.emissiveIntensity = R.emissive; if (R.glowMap && m.map) m.emissiveMap = m.map; }
  m.userData.mirror = (R.metal ?? 0) >= 0.5 || R.rough <= 0.05 || R.glass != null;   // these reflect the captured shop/street
  if (R.floor) m.userData.floor = true;
  m.userData.hall = hall;
  m.userData.perf = !!R.perf; m.userData.glow = !!R.emissive;
  patchMaterial(m, { concrete: R.concrete, box: m.userData.mirror ? (hall ? 'hall' : 'store') : null, mirror: R.floor, perf: R.perf ? PERF[R.perf] : null, glass: R.glass != null, dim: !hall && DIM.length > 0 && !R.emissive,
    sharp: !hall && (R.metal ?? 0) >= 0.99 && R.rough <= 0.02 });
  m.name = name; m.userData.group = R.group || 'other'; m.userData.d5 = R.d5 || '';
  lookCache.set(key, m);
  return m;
}
const clayMat = new THREE.MeshStandardMaterial({ color: '#eef0f3', roughness: 0.85, metalness: 0, side: THREE.DoubleSide });
const ghostMat = new THREE.MeshBasicMaterial({ color: '#8f9ab0', transparent: true, opacity: 0.06, depthWrite: false, side: THREE.DoubleSide });
const ledMat = new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#ffffff', emissiveIntensity: 3.2 });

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
const planLineMat = new THREE.LineBasicMaterial({ color: PLAN.line, toneMapped: false });
const planGrid = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShaderMaterial({
  uniforms: { origin: { value: new THREE.Vector2(U.x0, U.z1) } },
  vertexShader: 'varying vec2 vXZ; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vXZ = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
  fragmentShader: `uniform vec2 origin; varying vec2 vXZ;
    float grid(float s) { vec2 q = (vXZ - origin) / s; vec2 g = abs(fract(q - 0.5) - 0.5) / fwidth(q); return 1.0 - min(min(g.x, g.y), 1.0); }
    void main() { vec3 c = vec3(1.0); c = mix(c, vec3(0.918, 0.932, 0.962), grid(0.25)); c = mix(c, vec3(0.835, 0.862, 0.925), grid(1.0)); gl_FragColor = vec4(c, 1.0); }`,
  toneMapped: false,
}));
planGrid.rotation.x = -Math.PI / 2; planGrid.position.set(UCX, U.floor - 0.03, UCZ); planGrid.visible = false; scene.add(planGrid);
let planEdges = null;
function buildPlanEdges() {
  planEdges = [];
  const bb = new THREE.Box3();
  for (const m of storeMeshes) {
    const p = m.userData.part;
    if (m.userData.led || p === 'store_ceiling' || p === 'int_glasses') continue;
    if (bb.setFromObject(m, true).min.y > U.floor + 1.42) continue;   // wholly above the cut
    let g = new THREE.EdgesGeometry(m.geometry, 24);
    if (m.isInstancedMesh) {   // the same plate or shelf repeated: one set of lines per copy
      const M = new THREE.Matrix4(), list = [];
      for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M); list.push(g.clone().applyMatrix4(M)); }
      g = mergeGeometries(list);
    }
    const e = new THREE.LineSegments(g, planLineMat);
    e.raycast = () => {}; e.visible = false; m.add(e); planEdges.push(e);
  }
}

function refreshMaterials() {
  for (const mesh of [...storeMeshes, ...mallMeshes]) {
    const p = mesh.userData.part, P = parts[p];
    let m = mesh.userData.look;
    if (mode === 'plan') m = mesh.userData.storeFloor ? planFloor : planFill;
    else if (isolate && p && !isolate.has(p)) m = ghostMat;
    else if (isolate && !p) m = ghostMat;
    else if (matSel) m = mesh.userData.look.userData.group === matSel || (matSel === 'light' && mesh.userData.led) ? mesh.userData.look : ghostMat;
    else if (P?.clay) m = clayMat;
    mesh.material = m;
    mesh.castShadow = !!p && m !== ghostMat && p !== 'store_ceiling' && p !== 'int_glasses' && !mesh.userData.led && !mesh.userData.look?.userData.glow;
  }
  shadowsDirty = true;
}

/* ---------- procedural helpers: zones, unit outline, plan dims, measure ---------- */
const zoneG = new THREE.Group(); fx.add(zoneG);
for (const z of ZONES) {
  const [x0, x1, z0, z1] = z.r;
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - 0.06, z1 - z0 - 0.06), new THREE.MeshBasicMaterial({ color: z.color, transparent: true, opacity: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }));
  pl.rotation.x = -Math.PI / 2; pl.position.set((x0 + x1) / 2, U.floor + 0.012, (z0 + z1) / 2); pl.renderOrder = 2;
  const ln = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([[x0 + 0.03, z0 + 0.03], [x1 - 0.03, z0 + 0.03], [x1 - 0.03, z1 - 0.03], [x0 + 0.03, z1 - 0.03]].map(([x, zz]) => new THREE.Vector3(x, U.floor + 0.015, zz))), new THREE.LineBasicMaterial({ color: z.color }));
  zoneG.add(pl, ln);
  z.area = (x1 - x0) * (z1 - z0); z.c = new THREE.Vector3((x0 + x1) / 2, U.floor + 0.05, (z0 + z1) / 2);
}
zoneG.visible = false;
const unitG = new THREE.Group(); fx.add(unitG);
{
  const box = new THREE.BoxGeometry(UW, U.ceil - U.floor + 0.25, UD);
  const fill = new THREE.Mesh(box, new THREE.MeshBasicMaterial({ color: '#1f2dff', transparent: true, opacity: 0.08, depthWrite: false }));
  unitG.add(fill, new THREE.LineSegments(new THREE.EdgesGeometry(box), new THREE.LineBasicMaterial({ color: '#1f2dff' })));
  unitG.position.set(UCX, (U.ceil + U.floor) / 2 + 0.12, UCZ); unitG.userData.fill = fill; unitG.visible = false;
}
const dimG = new THREE.Group(); fx.add(dimG);
{
  const m = new THREE.LineBasicMaterial({ color: '#2f43d6', toneMapped: false }), y = U.floor + 0.02, a = U.z1 + 0.7, b = U.x0 - 0.7;
  const seg = (p) => new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(p.map(([x, z]) => new THREE.Vector3(x, y, z))), m);
  dimG.add(seg([[U.x0, a], [U.x1, a], [U.x0, a - 0.2], [U.x0, a + 0.2], [U.x1, a - 0.2], [U.x1, a + 0.2]]), seg([[b, U.z0], [b, U.z1], [b - 0.2, U.z0], [b + 0.2, U.z0], [b - 0.2, U.z1], [b + 0.2, U.z1]]));
  dimG.visible = false;
}
const measG = new THREE.Group(); fx.add(measG);
const measPts = [];
const dotGeo = new THREE.SphereGeometry(0.03, 12, 8), dotMat = new THREE.MeshBasicMaterial({ color: '#1f2dff', depthTest: false });
const measLine = new THREE.Line(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: '#1f2dff', depthTest: false }));
measLine.renderOrder = 9; measG.add(measLine);

/* ---------- post-processing ---------- */
// rendered with 4× multisampling, then ambient occlusion, glow and tone mapping
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: S.hq ? 4 : 0 }));
const renderPass = new RenderPass(scene, cam); composer.addPass(renderPass);
// ambient occlusion: the soft darkening where walls meet, under shelves and counters, behind the perforated plates
const gtao = new GTAOPass(scene, cam, 1, 1);
gtao.updateGtaoMaterial({ radius: 0.45, distanceExponent: 1.3, thickness: 1.2, scale: 1.15, samples: 16, distanceFallOff: 1, screenSpaceRadius: false });
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 4, rings: 2, samples: 16 });
gtao.blendIntensity = 0.9;
// normals for the occlusion pass come from the faces as seen (flat): some SketchUp faces carry normals pointing into the wall
gtao.normalMaterial.side = THREE.DoubleSide; gtao.normalMaterial.flatShading = true;
{
  // glass, the frames (a million small triangles for specks of shade) and overlays do not occlude
  const ov = gtao.overrideVisibility.bind(gtao);
  gtao.overrideVisibility = function () { ov(); scene.traverse((o) => { if (o.isMesh && (o.material?.transparent || o.userData.part === 'int_glasses')) o.visible = false; }); };
}
composer.addPass(gtao);
const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.2, 0.35, 2.6);
composer.addPass(bloom);
composer.addPass(new OutputPass());

/* ---------- loading ---------- */
const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
const loadGLB = (url, onp) => new Promise((res, rej) => loader.load(url, res, onp, rej));
const STORE_PARTS = ['store_floor', 'store_facade', 'int_shell', 'int_wall_L', 'int_wall_R', 'int_partitions', 'int_counter', 'int_reception', 'int_back', 'int_misc', 'int_glasses', 'store_ceiling'];
const groupBox = {};
const STATS = { tris: 0 };
async function boot() {
  try {
    const g = await loadGLB(MODELS.store, (e) => {
      $('#ldTxt').textContent = nf(e.loaded / 1048576, 1) + (e.total ? ' / ' + nf(e.total / 1048576, 1) : '') + ' MB';
      if (e.total) $('#ldBar').style.width = Math.round((e.loaded / e.total) * 100) + '%';
    });
    storeRoot = g.scene; scene.add(storeRoot);
    for (const name of STORE_PARTS) {
      const obj = storeRoot.getObjectByName(name);
      if (!obj) continue;
      parts[name] = { obj, k: 1, k0: 1, k1: 1, t0: 0, mode: 'grow', clay: false, dl: 0 };
      obj.traverse((o) => {
        if (!o.isMesh) return;
        o.userData.part = name; o.userData.look = lookFor(o.material, name); o.material = o.userData.look;
        if (o.userData.look.userData.perf) perfNormals(o);
        if (o.userData.look.userData.floor) { floorMeshes.push(o); o.userData.storeFloor = true; }
        o.userData.panel = name === 'store_ceiling' && (o.userData.look.name || '').includes('Color H01');
        o.userData.by = o.position.y;
        o.castShadow = name !== 'store_ceiling' && name !== 'int_glasses'; o.receiveShadow = name !== 'int_glasses';
        storeMeshes.push(o); STATS.tris += ((o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1);
      });
      groupBox[name] = new THREE.Box3().setFromObject(obj, true);
    }
    $('#loader').classList.add('out');
    applyStage(STORY.length - 1, false, true);
    hint(t('loadingMall'));
    const m = await loadGLB(MODELS.street);
    mallRoot = m.scene; scene.add(mallRoot);
    mallRoot.traverse((o) => {
      if (!o.isMesh) return;
      let p = o; while (p.parent && p.parent !== mallRoot) p = p.parent;
      o.userData.layer = p.name; o.userData.look = lookFor(o.material, p.name); o.material = o.userData.look;
      if (o.userData.look.userData.perf) perfNormals(o);
      if (o.userData.look.userData.floor) floorMeshes.push(o);
      o.receiveShadow = true; o.castShadow = false;
      mallMeshes.push(o); STATS.tris += ((o.geometry.index ? o.geometry.index.count : 0) / 3) * (o.isInstancedMesh ? o.count : 1);
    });
    refreshMaterials(); setQuality(S.hq, true); captureEnv(); syncScene(); hint(); renderSummary();
  } catch (e) {
    console.error(e); $('#ldMsg').textContent = 'The model could not be loaded. ' + (e?.message || '');
  }
}
// reflections captured from inside the finished shop and from the street, so mirrors, metal and gloss show the real surroundings
const envRT = {};
function captureEnv() {
  const rt = new THREE.WebGLCubeRenderTarget(S.hq ? 512 : 256, { type: THREE.HalfFloatType });
  const cc = new THREE.CubeCamera(0.05, 60, rt); scene.add(cc);
  const hide = [zoneG, unitG, measG]; const vis = hide.map((o) => o.visible); if (mallRoot) mallRoot.visible = true; hide.forEach((o) => (o.visible = false)); mirror.on.value = 0;
  const saved = {}; for (const [n, P] of Object.entries(parts)) { saved[n] = [P.obj.visible, P.obj.scale.y, P.obj.position.y]; P.obj.visible = n !== 'int_glasses'; P.obj.scale.y = 1; P.obj.position.y = 0; }   // the frames are left out: a million small triangles for specks
  const shown = storeMeshes.map((m) => m.material); storeMeshes.forEach((m) => (m.material = m.userData.look));
  // the two side walls are mirrors facing each other: before the first capture they reflect nothing (instead of the bright
  // default room), and three rounds let each mirror pick up the other. The last round of the shop includes the frames.
  const looks = new Set([...storeMeshes, ...mallMeshes].map((m) => m.userData.look).filter((m) => m?.userData.mirror));
  looks.forEach((m) => { m.envMapIntensity = 0; m.needsUpdate = true; });
  const frames = parts.int_glasses?.obj, ROUNDS = 3;
  sharp.on.value = 0;
  const ccSharp = new THREE.CubeCamera(0.05, 60, sharp.rt); scene.add(ccSharp);
  for (let pass = 0; pass < ROUNDS; pass++) {
    for (const [k, b] of Object.entries(BOXES)) {
      const last = pass === ROUNDS - 1 && k === 'store';
      if (frames) frames.visible = last;
      // the shop's last round goes into the full-size capture the mirrors read directly
      const c = last ? ccSharp : cc; c.position.copy(b.pos); c.update(renderer, scene);
      envRT[k + pass] = pmrem.fromCubemap((last ? sharp.rt : rt).texture);
    }
    looks.forEach((m) => { m.envMap = envRT[(m.userData.hall ? 'hall' : 'store') + pass].texture; m.envMapIntensity = m.userData.floor && !STORY[curStage].show.includes('*') ? 0.25 : (m.userData.envK ?? 1); m.needsUpdate = true; });
    if (pass > 0) { envRT['store' + (pass - 1)].dispose(); envRT['hall' + (pass - 1)].dispose(); }
  }
  storeMeshes.forEach((m, i) => (m.material = shown[i]));
  for (const [n, P] of Object.entries(parts)) { [P.obj.visible, P.obj.scale.y, P.obj.position.y] = saved[n]; }
  hide.forEach((o, i) => (o.visible = vis[i])); scene.remove(cc, ccSharp); rt.dispose(); sharp.on.value = 1; shadowsDirty = true; syncScene();
}

/* ---------- parts, stages ---------- */
function stageShows(st, name) {
  if (name === 'store_ceiling' && st.noCeiling) return false;
  return name === 'store_floor' || st.show.includes('*') || st.show.includes(name);
}
function partTarget(name) {
  let on = stageShows(STORY[curStage], name);
  if (name === 'store_ceiling' && mode === 'plan') on = false;
  return on;
}
function setParts(animate, arrive = {}) {
  let i = 0; const now = performance.now();
  for (const name of STORE_PARTS) {
    const P = parts[name]; if (!P) continue;
    const on = partTarget(name) ? 1 : 0;
    if (P.k1 === on) continue;
    P.k0 = P.k; P.k1 = on; P.t0 = now; P.mode = arrive[name] || P.mode || 'grow'; P.dl = animate ? (i++) * 90 : 0; P.anim = animate;
    if (on) P.obj.visible = true;
  }
}
function tickParts(now) {
  let moving = false;
  for (const name of STORE_PARTS) {
    const P = parts[name]; if (!P) continue;
    if (P.k !== P.k1) { const k = P.anim ? ease((now - P.t0 - P.dl) / 900) : 1; P.k = lerp(P.k0, P.k1, k); if (k >= 1) P.k = P.k1; moving = true; }
    const o = P.obj, k = Math.max(P.k, 0.0001);
    if (P.mode === 'drop') { o.scale.y = 1; o.position.y = 2.2 * (1 - P.k); }
    else { o.scale.y = k; o.position.y = U.floor * (1 - k); }
    o.position.y += (name === 'store_ceiling' ? 3.4 : name === 'store_floor' ? -1.5 : 0) * ex;   // the ceiling goes high enough to look in under it
    o.position.x = (name === 'int_wall_L' ? -1.4 : name === 'int_wall_R' ? 1.4 : 0) * ex;   // the side walls step out
    o.visible = P.k > 0.001 && !(name === 'int_shell' && ex > 0.02);   // the bare party walls would hide the interior
  }
  // exploded view: floor down, ceiling up, the light strip further up, the side walls out
  for (const m of storeMeshes) if (m.userData.panel) m.position.y = m.userData.by + 1.5 * ex;
  zoneG.position.y = -1.5 * ex;
  if (moving) shadowsDirty = true;
}

function d5cam(n) {
  const v = VIEWS.find((x) => x.n === n); if (!v) return null;
  const [x, y, z, yaw, pitch, hfov, shY, vps] = v.d5;
  const p = new THREE.Vector3(y / 100 + D5MAP.x, z / 100 + D5MAP.y, -x / 100 + D5MAP.z);
  const th = rad(yaw), ph = rad(pitch) * (D5MAP.pitchUp ? -1 : 1);   // this project's D5 file stores pitch + = looking up
  const f = new THREE.Vector3(Math.sin(th) * Math.cos(ph), -Math.sin(ph), -Math.cos(th) * Math.cos(ph));
  return { v, p, t: p.clone().addScaledVector(f, 2.2), hfov, shift: 2 * shY * vps, clip: v.d5[8] || 0 };   // D5 'camera clip' cuts away whatever is nearer than this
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
  const f = fitD5(c); flyTo(c.p.toArray(), c.t.toArray(), f.fov, dur, f.shift, c.clip); lastView = n;
  if (fly && then) fly.done = then; else then?.();
}
let lastView = null;

function applyStage(n, animate = true, first = false) {
  n = clamp(n, 0, STORY.length - 1);
  const st = STORY[n]; curStage = n;
  if (mode !== 'orbit') setMode('orbit', true);
  isolate = null; matSel = null; selZone = null; exTarget = 0;
  S.zones = !!st.fx?.includes('zones');
  unitG.visible = !!st.fx?.includes('unit');
  for (const name of STORE_PARTS) if (parts[name]) parts[name].clay = st.clay?.includes('*') || st.clay?.includes(name) || false;
  setParts(animate && !first, st.arrive || {});
  if (first) for (const P of Object.values(parts)) P.k = P.k0 = P.k1;
  refreshMaterials(); syncFx();
  // the cube reflections were captured from the finished store, so the floor plays them down while it is still being built
  lookCache.forEach((m) => { if (m.userData.floor) m.envMapIntensity = st.show.includes('*') ? 1 : 0.25; });
  if (st.view) goView(st.view, first ? 0 : 1600);
  else { const c = st.cam; flyTo([c[0], c[1], c[2]], [c[3], c[4], c[5]], c[6], first ? 0 : 1600, 0); lastView = null; }
  renderCard(); renderLayers(); renderAcc(); hint();
}
function ensureFinal() { if (curStage !== STORY.length - 1) { const keep = { p: cam.position.clone(), t: controls.target.clone(), f: cam.fov, s: shift }; applyStage(STORY.length - 1, true); flyTo(keep.p.toArray(), keep.t.toArray(), keep.f, 0, keep.s); } }

/* ---------- camera: fly, lens shift, stay inside the mall ---------- */
let fly = null, shift = 0;
function applyProjection() {
  cam.updateProjectionMatrix();
  if (shift) { cam.projectionMatrix.elements[9] = shift; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); }
}
const NEAR = 0.03;
function flyTo(p, tg, fov, dur = 1400, sh = 0, clip = 0) {
  if (mode !== 'orbit') return;
  glide.v = 0;
  fly = { t0: performance.now(), dur, p0: cam.position.clone(), p1: new THREE.Vector3(...p), t0v: controls.target.clone(), t1: new THREE.Vector3(...tg), f0: cam.fov, f1: fov || cam.fov, s0: shift, s1: sh, clip };
  if (!dur) tickFly(performance.now() + 1);
}
function tickFly(now) {
  if (!fly) return;
  const k = fly.dur ? ease((now - fly.t0) / fly.dur) : 1;
  cam.position.lerpVectors(fly.p0, fly.p1, k); controls.target.lerpVectors(fly.t0v, fly.t1, k);
  cam.fov = lerp(fly.f0, fly.f1, k); shift = lerp(fly.s0, fly.s1, k); cam.near = fly.clip && k > 0.8 ? fly.clip : NEAR; applyProjection();
  if (k >= 1) { const done = fly.done; fly = null; done?.(); }
}
let unshift = null;
controls.addEventListener('start', () => { fly = null; lastView = null; if (cam.near !== NEAR) { cam.near = NEAR; applyProjection(); } if (shift) unshift = { t0: performance.now(), s0: shift }; });
function tickUnshift(now) { if (!unshift) return; const k = ease((now - unshift.t0) / 700); shift = lerp(unshift.s0, 0, k); applyProjection(); if (k >= 1) unshift = null; }

const B = ROOM.box;
// inside the shop and under its sign band the camera keeps to the shop's width; in the street it may go up to the façade
function ceilAt(x, z) {
  if (z < U.z1) return ROOM.ceil.store;
  return z < ROOM.porchZ ? ROOM.ceil.porch : ROOM.ceil.street;
}
function confine(v) {
  v.z = clamp(v.z, B.z0, B.z1);
  v.x = v.z < ROOM.porchZ ? clamp(v.x, U.x0 + 0.25, U.x1 - 0.25) : clamp(v.x, B.x0, B.x1);
  v.y = clamp(v.y, B.y0, ceilAt(v.x, v.z)); return v;
}
// a hard stop at walls and ceiling; a camera left outside by a D5 view glides back in instead of jumping
const _cv = new THREE.Vector3();
function pull(v) { _cv.copy(v); confine(_cv); const d = v.distanceTo(_cv); if (d < 1e-5) return false; if (d > 0.25) v.lerp(_cv, 0.14); else v.copy(_cv); return true; }

function setMode(m, quiet) {
  if (m === mode && !quiet) m = 'orbit';
  const was = mode; mode = m;
  if (m !== 'orbit' && exTarget) { exTarget = 0; ex = 0; tickParts(performance.now()); }
  controls.enabled = m === 'orbit'; pcontrols.enabled = m === 'plan';
  active = m === 'plan' ? ocam : cam; renderPass.camera = active; gtao.camera = cam;
  if (m === 'plan') { resize(); ocam.position.set(UCX, 30, UCZ); pcontrols.target.set(UCX, 0, UCZ); ocam.zoom = 1; ocam.updateProjectionMatrix(); pcontrols.update(); }
  if (m === 'walk') { walk.yaw = 0; walk.pitch = -0.04; shift = 0; cam.near = NEAR; cam.position.set(UCX, U.floor + 1.6, U.z1 - 0.5); cam.fov = 70; applyProjection(); }
  if (was === 'walk') { cam.rotation.order = 'XYZ'; const d = new THREE.Vector3(-Math.sin(walk.yaw), 0, -Math.cos(walk.yaw)); controls.target.copy(cam.position).addScaledVector(d, 2.2); controls.target.y = 1.2; }
  setParts(false); syncFx(); syncScene(); refreshMaterials(); renderer.clippingPlanes = m === 'plan' ? [planCut] : []; shadowsDirty = true; renderTools(); renderCard(); hint();
}

/* ---------- fx visibility, quality ---------- */
function syncFx() { zoneG.visible = S.zones || mode === 'plan'; dimG.visible = mode === 'plan'; shadowsDirty = true; }
// the street only belongs to the walk-around view; the plan and the exploded view show the shop alone
const BG = new THREE.Color('#e4e6ea'), BG_PLAN = new THREE.Color('#ffffff');
function syncScene() {
  const show = mode !== 'plan' && !exploded();
  if (mallRoot) mallRoot.visible = show;
  const plan = mode === 'plan';
  scene.background = plan ? BG_PLAN : BG;
  if (plan && !planEdges && storeMeshes.length) buildPlanEdges();
  planGrid.visible = plan; planEdges?.forEach((e) => (e.visible = plan));
  document.body.classList.toggle('plan', plan);
  for (const o of zoneG.children) if (o.isMesh) o.material.opacity = plan ? 0.035 : 0.3;
  controls.maxDistance = exploded() ? 40 : 24;
}
function setExplode(on) {
  if (on) {
    if (mode !== 'orbit') setMode('orbit', true);
    exTarget = 1; selHot = null; syncScene();
    flyTo([UCX + 9, 9, UCZ + 11], [UCX, 0.5, UCZ], 45, 1600, 0);
  } else if (exTarget) { exTarget = 0; goView(PROJECT.home, 1500); }
  renderCard(); renderTools(); hint();
}
function setQuality(hq, init) {
  S.hq = hq;
  if (!init) { S.refl = hq; S.glow = hq; S.shadows = hq; S.ao = hq; }
  PR = Math.min(devicePixelRatio || 1, hq ? 1.5 : 1.0); renderer.setPixelRatio(PR); resize();
  bloom.enabled = S.glow; gtao.enabled = S.ao;
  renderer.shadowMap.enabled = S.shadows; lookCache.forEach((m) => { m.needsUpdate = true; }); clayMat.needsUpdate = true; shadowsDirty = true;
  renderLayers();
}

/* ---------- labels ---------- */
const labelsEl = $('#labels');
const labels = [];
function addLabel(el, p, vis) { labelsEl.appendChild(el); labels.push({ el, p, vis }); }
// markers inside the shop are hidden from the street (except right at the window), the façade markers from inside
function sideOK(p) {
  const out = active.position.z > U.z1 + 0.2, pin = p[2] < U.z1;
  if (out && pin) return active.position.z < ROOM.porchZ + 3 && Math.abs(active.position.x - UCX) < 3;
  return out || pin;
}
function buildLabels() {
  labelsEl.innerHTML = ''; labels.length = 0;
  HOTS.forEach((h, i) => {
    const b = document.createElement('button'); b.className = 'pin'; b.type = 'button'; b.textContent = i + 1; b.title = L(h.name); b.setAttribute('aria-label', L(h.name));
    b.addEventListener('click', (e) => { e.stopPropagation(); selectHot(h.id, true); });
    h.el = b;
    const need = h.need || h.groups;
    addLabel(b, new THREE.Vector3(...h.p), () => S.labels && mode !== 'plan' && !exploded() && sideOK(h.p) && (need.length === 0 || need.some((g) => parts[g]?.obj.visible && parts[g].k > 0.9)));
  });
  for (const z of ZONES) {
    const b = document.createElement('button'); b.className = 'ztag'; b.type = 'button';
    b.innerHTML = `${esc(L(z.name))}<small>${z.approx ? '≈ ' : ''}${nf(z.area, 1)} m²</small>`;
    b.addEventListener('click', (e) => { e.stopPropagation(); selectZone(z.id, true); });
    addLabel(b, z.c, () => (S.zones || mode === 'plan') && !exploded());
  }
  const d1 = document.createElement('div'); d1.className = 'dimtag'; d1.textContent = nf(UW) + ' m';
  addLabel(d1, new THREE.Vector3(UCX, U.floor, U.z1 + 0.7), () => mode === 'plan');
  const d2 = document.createElement('div'); d2.className = 'dimtag'; d2.textContent = nf(UD) + ' m';
  addLabel(d2, new THREE.Vector3(U.x0 - 0.7, U.floor, UCZ), () => mode === 'plan');
  const ml = document.createElement('div'); ml.className = 'dimtag'; ml.style.background = '#1f2dff'; ml.id = 'measLbl';
  addLabel(ml, new THREE.Vector3(), () => measPts.length === 2);
  const u = document.createElement('div'); u.className = 'dimtag'; u.style.background = '#1f2dff'; u.textContent = PROJECT.short + ' · ' + nf(UW) + ' × ' + nf(UD) + ' m';
  addLabel(u, new THREE.Vector3(UCX, U.ceil + 0.1, U.z1), () => unitG.visible);
}
const _v = new THREE.Vector3();
function tickLabels() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  for (const l of labels) {
    if (!l.vis()) { if (l.el.style.display !== 'none') l.el.style.display = 'none'; continue; }
    _v.copy(l.p).project(active);
    if (_v.z > 1 || _v.z < -1 || Math.abs(_v.x) > 1.15 || Math.abs(_v.y) > 1.15) { l.el.style.display = 'none'; continue; }
    l.el.style.display = '';
    l.el.style.left = ((_v.x * 0.5 + 0.5) * w).toFixed(1) + 'px'; l.el.style.top = ((-_v.y * 0.5 + 0.5) * h).toFixed(1) + 'px';
  }
}

/* ---------- selection ---------- */
function hotCam(h) {
  const [x, y, z] = h.p;
  if (x < U.x0 + 0.7) return [[x + 2.4, 1.6, z + 1.4], [x, 1.35, z], 60];
  if (x > U.x1 - 0.7) return [[x - 2.4, 1.6, z + 1.4], [x, 1.35, z], 60];
  return [[x + (x < UCX ? 1.2 : -1.2), clamp(y + 0.7, 1.5, 2.5), z + 2.6], [x, Math.min(y, 1.2), z], 60];
}
function selectHot(id, go) {
  const h = HOTS.find((x) => x.id === id); if (!h) return;
  if (exTarget) { exTarget = 0; syncScene(); renderCard(); }
  if ((h.need || h.groups).some((g) => parts[g] && parts[g].k1 === 0)) ensureFinal();
  selHot = id; selZone = null; selView = null;
  HOTS.forEach((x) => x.el?.setAttribute('aria-pressed', x.id === id));
  if (go && mode === 'orbit') { if (h.view) goView(h.view); else { const c = hotCam(h); flyTo(c[0], c[1], c[2], 1400, 0); } }
  showRight('el');
}
function selectZone(id, go) {
  const z = ZONES.find((x) => x.id === id); if (!z) return;
  ensureFinal(); if (exTarget) { exTarget = 0; syncScene(); renderCard(); } selZone = id; selHot = null; selView = null;
  if (go && mode === 'orbit') { const [x0, x1, z0, z1] = z.r, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; flyTo(confine(new THREE.Vector3(cx + 1.6, 2.6, cz + 2.8)).toArray(), [cx, 0.6, cz], 58, 1400, 0); }
  showRight('el');
}
function selectView(n) {
  ensureFinal(); selView = n; selHot = null; selZone = null;
  if (exTarget) { exTarget = 0; syncScene(); renderCard(); }
  goView(n); showRight('el');
}
function setIsolate(groups) { isolate = groups ? new Set(groups) : null; matSel = null; refreshMaterials(); renderRight(); renderAcc(); }
function setMat(id) { matSel = matSel === id ? null : id; isolate = null; if (matSel) ensureFinal(); refreshMaterials(); renderAcc(); }
function dimsOf(groups) {
  const b = new THREE.Box3(); for (const g of groups) if (groupBox[g] && !groupBox[g].isEmpty()) b.union(groupBox[g]);
  if (b.isEmpty()) return null; const s = b.getSize(new THREE.Vector3());
  return `${nf(s.x)} × ${nf(s.z)} m · ${nf(Math.max(0, b.max.y - U.floor))} m`;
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
  $('#rbody').innerHTML = `<div class="el"><div class="z">${esc(PROJECT.short)}</div><h3>${esc(PROJECT.name)}</h3><p>${esc(PROJECT.address)}</p></div>
  <div class="kv"><div><b>${nf(UW * UD, 1)} m²</b><span>${esc(t('unitArea'))}</span></div><div><b>${nf(UW)} m</b><span>${esc(t('frontage'))}</span></div>
  <div><b>${nf(UD)} m</b><span>${esc(t('depth'))}</span></div><div><b>${nf(U.ceil - U.floor)} m</b><span>${esc(t('clearH'))}</span></div>
  <div><b>${ZONES.length}</b><span>${esc(t('zonesN'))}</span></div><div><b>${VIEWS.length}</b><span>${esc(t('views'))}</span></div></div>
  <p class="note">${esc(t('measured'))}${STATS.tris ? ' · ' + Math.round(STATS.tris / 1000) + 'k ' + esc(t('tris')) : ''}</p>
  <p class="note"><b>${esc(t('designBy'))}:</b> ${esc(PROJECT.author)}</p>
  <p class="note">${esc(t('pick'))}</p>`;
}
function matChips(ids = []) { return `<div class="chips">${ids.map((id) => { const m = MATS.find((x) => x.id === id); return m ? `<button type="button" class="chip" data-mat="${m.id}"><i style="background:${m.css}"></i>${esc(L(m.name))}</button>` : ''; }).join('')}</div>`; }
function viewImg(v, big) { return v.img ? `assets/renders/${v.img}${big ? '' : '-t'}.webp` : `assets/views/scene-${v.n}.webp`; }
function renderElement() {
  if (rtab !== 'el') return;
  const body = $('#rbody');
  if (!selHot && !selZone && !selView) { body.innerHTML = `<p class="note">${esc(t('pick'))}</p>`; return; }
  if (selView) {
    const v = VIEWS.find((x) => x.n === selView), c = d5cam(v.n);
    body.innerHTML = `<div class="el"><div class="z">D5 · Scene ${v.n}</div><h3>${esc(L(v.name))}</h3></div>
    <img class="thumb" src="${viewImg(v, true)}" alt="${esc(L(v.name))}" data-open="${v.n}">
    <p class="note">${esc(v.img ? (v.full ? t('exactCam') : 'Board render') : t('d5preview'))}</p>
    <div class="d5">pos ${c.p.toArray().map((x) => x.toFixed(2)).join(', ')} m<br>yaw ${v.d5[3]}° · pitch ${v.d5[4]}° · FOV ${v.d5[5]}°<br>2-pt shift ${c.shift.toFixed(3)}${c.clip ? ` · clip ${nf(c.clip)} m` : ''}</div>
    <div class="btns"><button class="btn" type="button" id="goBtn">${esc(t('matchView'))}</button></div>`;
    $('#goBtn').addEventListener('click', () => goView(v.n));
    body.querySelector('[data-open]').addEventListener('click', () => openLB(v.n));
    return;
  }
  if (selHot) {
    const h = HOTS.find((x) => x.id === selHot), z = ZONES.find((x) => x.id === h.zone);
    const live = h.groups.length ? dimsOf(h.groups) : null, v = h.view ? VIEWS.find((x) => x.n === h.view) : null;
    body.innerHTML = `<div class="el"><div class="z">${HOTS.indexOf(h) + 1} · ${esc(z ? L(z.name) : L(HOTS.find((x) => x.id === 'ceiling').name))}</div><h3>${esc(L(h.name))}</h3><p>${esc(L(h.text))}</p></div>
    <div class="facts">${h.dims ? `<div><span>${esc(t('size'))}</span><b>${esc(h.dims)}</b></div>` : ''}${live ? `<div><span>${esc(t('extents'))}</span><b>${esc(live)}</b></div>` : ''}</div>
    ${h.mats ? matChips(h.mats) : ''}
    ${v ? `<img class="thumb" src="${viewImg(v)}" alt="${esc(L(v.name))}" data-view="${v.n}">` : ''}
    <div class="btns">${h.groups.length ? `<button class="btn" type="button" id="isoBtn">${esc(isolate ? t('showAll') : t('isolate'))}</button>` : ''}<button class="btn" type="button" id="flyBtn">${esc(t('flyTo'))}</button></div>
    <p class="note" style="margin-top:10px">${esc(t('measured'))}</p>`;
    $('#isoBtn')?.addEventListener('click', () => setIsolate(isolate ? null : h.groups));
    $('#flyBtn').addEventListener('click', () => { if (mode !== 'orbit') setMode('orbit', true); if (h.view) goView(h.view); else { const c = hotCam(h); flyTo(c[0], c[1], c[2], 1400, 0); } });
  } else {
    const z = ZONES.find((x) => x.id === selZone); const live = dimsOf(z.groups);
    body.innerHTML = `<div class="el"><div class="z">${esc(t('zoning'))}</div><h3>${esc(L(z.name))}</h3><p>${esc(L(z.text))}</p></div>
    <div class="facts"><div><span>${esc(t('area'))}</span><b>${z.approx ? '≈ ' : ''}${nf(z.area, 1)} m²</b></div><div><span>${esc(t('share'))}</span><b>${nf((z.area / (UW * UD)) * 100, 0)}%</b></div>${live ? `<div><span>${esc(t('extents'))}</span><b>${esc(live)}</b></div>` : ''}</div>
    <div class="btns"><button class="btn" type="button" id="isoBtn">${esc(isolate ? t('showAll') : t('isolate'))}</button>${z.hot ? `<button class="btn" type="button" id="hotBtn">${esc(L(HOTS.find((h) => h.id === z.hot)?.name))}</button>` : ''}</div>
    <p class="note" style="margin-top:10px">${esc(t('planHint'))}</p>`;
    $('#isoBtn').addEventListener('click', () => setIsolate(isolate ? null : z.groups));
    $('#hotBtn')?.addEventListener('click', () => selectHot(z.hot, true));
  }
  body.querySelectorAll('[data-mat]').forEach((b) => b.addEventListener('click', () => setMat(b.dataset.mat)));
  body.querySelector('[data-view]')?.addEventListener('click', (e) => selectView(+e.target.dataset.view));
}
function tg(id, label, on) { return `<label class="tg"><span>${esc(label)}</span><input class="sw2" type="checkbox" id="${id}" ${on ? 'checked' : ''}></label>`; }
function renderLayers() {
  if (rtab !== 'lay') return;
  $('#rbody').innerHTML = `<div class="tg" style="display:block;border:0"><span>${esc(t('quality'))}</span><div class="seg" style="margin-top:6px"><button type="button" data-q="1" aria-pressed="${S.hq}">${esc(t('hi'))}</button><button type="button" data-q="0" aria-pressed="${!S.hq}">${esc(t('fast'))}</button></div></div>`
    + tg('lRefl', t('lRefl'), S.refl) + tg('lGlow', t('lGlow'), S.glow) + tg('lShadows', t('lShadows'), S.shadows) + tg('lAO', t('lAO'), S.ao)
    + tg('lZones', t('lZones'), S.zones) + tg('lLabels', t('vLabels'), S.labels);
  const on = (id, fn) => $('#' + id).addEventListener('change', (e) => fn(e.target.checked));
  $('#rbody').querySelectorAll('[data-q]').forEach((b) => b.addEventListener('click', () => setQuality(b.dataset.q === '1')));
  on('lRefl', (v) => { S.refl = v; });
  on('lGlow', (v) => { S.glow = v; bloom.enabled = v; });
  on('lAO', (v) => { S.ao = v; gtao.enabled = v; });
  on('lShadows', (v) => { S.shadows = v; renderer.shadowMap.enabled = v; lookCache.forEach((m) => { m.needsUpdate = true; }); shadowsDirty = true; });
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
function renderAcc() {
  const total = UW * UD;
  $('#acc').innerHTML = [
    sec('ov', t('overview'), null, `<p>${esc(L(BRIEF.background))}</p><p><b>${esc(L(BRIEF.goal))}</b></p>
      <div class="kv"><div><b>${nf(total, 1)} m²</b><span>${esc(t('unitArea'))}</span></div><div><b>${nf(UW)} × ${nf(UD)} m</b><span>${esc(t('frontage'))} × ${esc(t('depth'))}</span></div></div>
      <div class="btns"><button class="btn pri" type="button" data-act="walk">${esc(t('walkIn'))}</button><button class="btn" type="button" data-act="ex">${esc(t('exploded'))}</button></div>`),
    sec('co', t('concept'), 4, `<p>${esc(L(BRIEF.inspiration))}</p>` + PILLARS.map((p) => `<button type="button" class="row" data-pview="${p.view}"><span class="sw" style="background:var(--blue);display:grid;place-items:center;color:#fff;font-weight:700">${esc(L(p.name)[0])}</span><span><b>${esc(L(p.name))}</b><span>${esc(L(p.text))}</span></span></button>`).join('')),
    sec('zo', t('zoning'), ZONES.length + ' ' + t('zonesN'), ZONES.map((z) => `<button type="button" class="row" data-zone="${z.id}" aria-pressed="${selZone === z.id}"><span class="sw" style="background:${z.color};opacity:.85;border-radius:8px"></span><span style="flex:1"><b>${esc(L(z.name))}</b><span class="zbar"><i style="width:${((z.area / total) * 100).toFixed(1)}%;background:${z.color}"></i></span></span><span class="num">${z.approx ? '≈ ' : ''}${nf(z.area, 1)} m²</span></button>`).join('') + `<p class="note">${esc(t('planHint'))}</p>`),
    sec('vw', t('views'), VIEWS.length, `<div class="gal">${VIEWS.map((v) => `<button type="button" data-view="${v.n}" aria-pressed="${selView === v.n}"><img src="${viewImg(v)}" alt="${esc(L(v.name))}" loading="lazy"><span>${v.n} · ${esc(L(v.name))}</span></button>`).join('')}</div>`),
  ].join('');
  const acc = $('#acc'), closeMob = () => { if (isMobile()) $('#left').classList.add('hide'); };
  acc.querySelectorAll('details').forEach((d) => d.addEventListener('toggle', () => { if (d.open) openSecs.add(d.dataset.s); else openSecs.delete(d.dataset.s); }));
  acc.querySelectorAll('[data-zone]').forEach((b) => b.addEventListener('click', () => { selectZone(b.dataset.zone, true); closeMob(); }));
  acc.querySelectorAll('[data-pview]').forEach((b) => b.addEventListener('click', () => { selectView(+b.dataset.pview); closeMob(); }));
  acc.querySelectorAll('[data-mat]').forEach((b) => b.addEventListener('click', () => setMat(b.dataset.mat)));
  acc.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', () => { selectView(+b.dataset.view); closeMob(); }));
  acc.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => {
    const a = b.dataset.act;
    if (a === 'ex') setExplode(true);
    if (a === 'walk') { ensureFinal(); setMode('walk', true); }
    closeMob();
  }));
}
$('#leftClose').addEventListener('click', () => { $('#left').classList.add('hide'); document.body.classList.add('lefthid'); });
$('#leftOpen').addEventListener('click', () => { $('#left').classList.remove('hide'); document.body.classList.remove('lefthid'); });
$('#mobL').addEventListener('click', () => { $('#right').classList.add('hide'); $('#left').classList.toggle('hide'); });
$('#mobR').addEventListener('click', () => { $('#left').classList.add('hide'); if ($('#right').classList.contains('hide')) showRight('lay'); else $('#right').classList.add('hide'); });

/* ---------- story card + ticks ---------- */
function renderCard() {
  const st = STORY[STORY.length - 1], c = $('#card');
  const view = mode === 'plan' ? 'plan' : exTarget ? 'ex' : 'whole';
  c.innerHTML = `<button class="x cmin" type="button" aria-label="Minimise">${c.classList.contains('min') ? '▴' : '▾'}</button><div class="n">${esc(PROJECT.tag)}</div><h2>${esc(L(st.t))}</h2><p>${esc(L(st.why))}</p>
    <div class="vbtns" role="group">${[['whole', t('whole')], ['ex', t('exploded')], ['plan', t('plan')]].map(([k, l]) => `<button type="button" data-v="${k}" aria-pressed="${view === k}">${esc(l)}</button>`).join('')}</div>`;
  c.querySelector('.cmin').addEventListener('click', () => { c.classList.toggle('min'); renderCard(); });
  c.querySelectorAll('[data-v]').forEach((b) => b.addEventListener('click', () => setView(b.dataset.v)));
}
function setView(v) {
  if (v === 'plan') { if (exTarget) { exTarget = 0; ex = 0; tickParts(performance.now()); } setMode('plan', true); }
  else if (v === 'ex') setExplode(true);
  else { if (mode !== 'orbit') setMode('orbit', true); if (exTarget) setExplode(false); else goView(PROJECT.home); }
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
  if (k === 'plan') { ensureFinal(); setMode(mode === 'plan' ? 'orbit' : 'plan', true); }
  if (k === 'walk') { ensureFinal(); setMode(mode === 'walk' ? 'orbit' : 'walk', true); }
  if (k === 'ex') setExplode(!exTarget);
  if (k === 'labels') { S.labels = !S.labels; renderLayers(); }
  if (k === 'insp') { if ($('#right').classList.contains('hide')) showRight(rtab); else $('#right').classList.add('hide'); }
  if (k === 'reset') { exTarget = 0; setMode('orbit', true); isolate = null; matSel = null; refreshMaterials(); applyStage(STORY.length - 1); syncScene(); }
  renderTools(); renderCard(); hint();
}
function hint(msg) {
  const h = $('#hint'); let m = msg || '';
  if (!m) { if (exTarget) m = t('explodeHint'); else if (mode === 'walk') m = t('walkHint'); else if (mode === 'plan') m = t('planHint'); else if (!mallRoot && storeRoot) m = t('loadingMall'); }
  h.hidden = !m; h.textContent = m;
}

/* ---------- measuring + picking ---------- */
const ray = new THREE.Raycaster(); const ndc = new THREE.Vector2();
function visibleChain(o) { while (o) { if (!o.visible) return false; o = o.parent; } return true; }
function pick(ev, objs) {
  const r = canvas.getBoundingClientRect(); ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, active); ray.near = active === cam ? cam.near : 0;
  for (const h of ray.intersectObjects(objs, false)) {
    if (!visibleChain(h.object) || h.object.material === ghostMat) continue;
    if ((renderer.clippingPlanes || []).some((p) => p.distanceToPoint(h.point) < 0)) continue;
    return h;
  }
  return null;
}
function clearMeasure() { measPts.length = 0; measG.children.filter((c) => c.isMesh).forEach((c) => measG.remove(c)); measLine.geometry.setFromPoints([]); }
function addMeasure(p) {
  if (measPts.length === 2) clearMeasure();
  measPts.push(p.clone()); const d = new THREE.Mesh(dotGeo, dotMat); d.position.copy(p); d.renderOrder = 10; measG.add(d);
  if (measPts.length === 2) {
    measLine.geometry.setFromPoints(measPts);
    const lb = labels.find((l) => l.el.id === 'measLbl'); lb.p.copy(measPts[0]).lerp(measPts[1], 0.5); lb.el.textContent = nf(measPts[0].distanceTo(measPts[1])) + ' m';
  }
}

/* ---------- walk ---------- */
const walk = { yaw: 0, pitch: 0, keys: {}, glide: null };
const floorObjs = () => [...mallMeshes.filter((m) => m.userData.layer === 'ctx'), ...storeMeshes.filter((m) => m.userData.part === 'store_floor')];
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
function walkTo(e) { const h = pick(e, floorObjs()); if (h) walk.glide = { t0: performance.now(), from: cam.position.clone(), to: confine(new THREE.Vector3(h.point.x, U.floor + 1.6, h.point.z)) }; }
canvas.addEventListener('dblclick', (e) => { if (mode === 'walk') walkTo(e); });
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (!$('#lb').hidden) closeLB(); else if (exTarget) setExplode(false); else if (mode !== 'orbit') setMode('orbit', true); }
  if (e.target.closest?.('input,textarea,select')) return;
  walk.keys[e.key.toLowerCase()] = true;
});
addEventListener('keyup', (e) => { walk.keys[e.key.toLowerCase()] = false; });
function tickWalk(dt, now) {
  if (mode !== 'walk') return;
  const k = walk.keys, f = (k.w || k.arrowup ? 1 : 0) - (k.s || k.arrowdown ? 1 : 0), r = (k.d || k.arrowright ? 1 : 0) - (k.a || k.arrowleft ? 1 : 0), sp = 1.6 * dt;
  if (f || r) { walk.glide = null; cam.position.x += (-Math.sin(walk.yaw) * f + Math.cos(walk.yaw) * r) * sp; cam.position.z += (-Math.cos(walk.yaw) * f - Math.sin(walk.yaw) * r) * sp; }
  if (walk.glide) { const g = walk.glide, kk = ease((now - g.t0) / 1300); cam.position.lerpVectors(g.from, g.to, kk); if (kk >= 1) walk.glide = null; }
  cam.position.y = U.floor + 1.6; confine(cam.position);
  cam.rotation.order = 'YXZ'; cam.rotation.set(walk.pitch, walk.yaw, 0);
}

/* ---------- scroll to walk: wheel up goes forward, wheel down goes back, with momentum ---------- */
// In the orbit view the camera and its pivot travel together along the floor, in the direction the camera faces; in the walk
// view it moves along the walking direction. The exploded view and the plan keep the usual zoom.
const glide = { v: 0 };   // speed along the floor, m/s (+ = forward)
const GLIDE = { perPx: 0.018, max: 5, damp: 4 };   // one wheel notch (100 px) ≈ 0.45 m
canvas.parentElement.addEventListener('wheel', (e) => {
  if (!(e.target === canvas || e.target.closest?.('#labels')) || !(mode === 'walk' || (mode === 'orbit' && !exploded()))) return;   // over the model or its markers
  e.preventDefault(); e.stopPropagation();   // keep it from the orbit controls' zoom
  const px = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
  if (mode === 'orbit' && Math.abs(glide.v) < 0.01) controls.dispatchEvent({ type: 'start' });   // leaves a D5 view like any other move
  glide.v = clamp(glide.v - px * GLIDE.perPx, -GLIDE.max, GLIDE.max);
}, { capture: true, passive: false });
const _gd = new THREE.Vector3(), _gp = new THREE.Vector3();
function tickGlide(dt) {
  if (Math.abs(glide.v) < 0.005 || !(mode === 'walk' || (mode === 'orbit' && !exploded()))) { glide.v = 0; return; }
  const step = glide.v * dt; glide.v *= Math.exp(-GLIDE.damp * dt);
  if (mode === 'walk') { walk.glide = null; cam.position.x += -Math.sin(walk.yaw) * step; cam.position.z += -Math.cos(walk.yaw) * step; return; }   // tickWalk keeps it inside
  _gd.subVectors(controls.target, cam.position); _gd.y = 0;
  if (_gd.lengthSq() < 1e-6) { cam.getWorldDirection(_gd); _gd.y = 0; }
  if (_gd.lengthSq() < 1e-6) { glide.v = 0; return; }
  _gd.normalize().multiplyScalar(step);
  // inside the bounds the walls stop it; a camera still outside (a D5 section view) moves freely and the bounds pull it in
  const inside = _gp.copy(cam.position).distanceToSquared(confine(_gp.copy(cam.position))) < 1e-6;
  if (inside) {
    confine(_gp.copy(cam.position).add(_gd)).sub(cam.position);
    if (_gp.lengthSq() < _gd.lengthSq() * 0.09) glide.v = 0;   // ran into a wall
    _gd.copy(_gp);
  }
  cam.position.add(_gd); controls.target.add(_gd);
}

/* ---------- renders: lightbox + compare ---------- */
let lbN = null;
function openLB(n) {
  const v = VIEWS.find((x) => x.n === n); if (!v) return; lbN = n;
  $('#lbImg').src = viewImg(v, true); $('#lbImg').alt = L(v.name); $('#lbTitle').textContent = `Scene ${v.n} · ${L(v.name)}`;
  $('#lbMatch').textContent = t('matchView'); $('#lbClose').textContent = t('close');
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
$('#lang').addEventListener('click', () => { lang = lang === 'id' ? 'en' : 'id'; try { localStorage.setItem('seis-lang', lang); } catch (e) { /* ignore */ } renderAll(); });
$('#full').addEventListener('click', () => { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); } catch (e) { /* not allowed */ } });

/* ---------- resize + loop ---------- */
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); composer.setPixelRatio(PR); composer.setSize(w, h);
  cam.aspect = w / h;
  if (lastView != null && !fly) { const f = fitD5(d5cam(lastView)); cam.fov = f.fov; shift = f.shift; }
  applyProjection();
  // the whole shop and its dimension lines fit the plan, whichever way round it is drawn
  planControls();
  const a = w / h, across = (planLand ? UD : UW) + 2.8, upDown = (planLand ? UW : UD) + 2.8, half = Math.max(upDown / 2, across / 2 / a);
  ocam.left = -half * a; ocam.right = half * a; ocam.top = half; ocam.bottom = -half; ocam.updateProjectionMatrix();
  mirror.rt.setSize(Math.max(256, Math.round(w * PR * (S.hq ? 0.75 : 0.5))), Math.max(256, Math.round(h * PR * (S.hq ? 0.75 : 0.5))));
}
addEventListener('resize', resize);
if (isMobile()) { $('#left').classList.add('hide'); $('#right').classList.add('hide'); document.body.classList.add('lefthid'); }

let last = performance.now(), fpsN = 0, fpsT = 0;
renderer.setAnimationLoop((now) => {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (ex !== exTarget) { ex += (exTarget - ex) * Math.min(1, dt * 3.2); if (Math.abs(ex - exTarget) < 0.002) { ex = exTarget; syncScene(); } shadowsDirty = true; }
  tickFly(now); tickUnshift(now); tickParts(now); tickGlide(dt); tickWalk(dt, now);
  if (unitG.visible) unitG.userData.fill.material.opacity = 0.05 + 0.05 * (0.5 + 0.5 * Math.sin(now / 500));
  if (mode === 'orbit') {
    controls.update();
    if (!fly && lastView == null && !exploded()) { const a = pull(cam.position), b = pull(controls.target); if (a || b) cam.lookAt(controls.target); }
  } else if (mode === 'plan') pcontrols.update();
  if (shadowsDirty && S.shadows) { renderer.shadowMap.needsUpdate = true; shadowsDirty = false; }
  renderMirror();
  gtao.enabled = S.ao; bloom.enabled = S.glow;
  if ((S.glow || S.ao) && mode !== 'plan') composer.render(); else renderer.render(scene, active);
  tickLabels();
  fpsN++; fpsT += dt;
  if (fpsT > 2.5) { const fps = fpsN / fpsT;  if (fps < 26 && PR > 1) { PR = Math.max(1, PR - 0.25); renderer.setPixelRatio(PR); resize(); } fpsN = 0; fpsT = 0; }
});

resize(); renderAll();
cam.position.set(UCX + 6, 2.2, 9); controls.target.set(UCX, 1.6, -4); controls.update();
boot();
}
