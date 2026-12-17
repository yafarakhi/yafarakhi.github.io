# yafarakhi — portfolio website

Static portfolio site for Yafa Rakhi (YF Studio). Plain HTML/CSS/JS, no build step. Hosted with GitHub Pages.

- `index.html` — the whole site
- `img/` — project images
- `vendor/model-viewer.min.js` — Google model-viewer, the 3D viewer used in "Explore in 3D"
- `optik-seis-3d/` — the full interactive viewer for Optik Seis Java Supermall, the mall store (three.js). It is shown inside "Explore in 3D" and also opens on its own at `/optik-seis-3d/`
- `optik-seis-gajahmada-3d/` — the full interactive viewer for Optik Seis Gajahmada, the street outlet at Jl. Gajahmada No. 34 (same viewer system). It is shown inside "Explore in 3D" and also opens on its own at `/optik-seis-gajahmada-3d/`
- `micro-house-3d/` — the full interactive viewer for Micro House with RUSPIN (same viewer system). It is shown inside "Explore in 3D" and also opens on its own at `/micro-house-3d/`

## Adding a 3D model to a project

1. Export the model as GLB (SketchUp: File > Export > 3D Model > GLTF Binary File). Keep it under about 15 MB.
2. Upload it into a `models/` folder, e.g. `models/maison.glb`.
3. In `index.html`, find the project in the `const P=[` list and add `m3d:'models/maison.glb'`.
   A project with its own viewer page uses `web3d:'folder-name/'` instead, as the two Optik Seis projects and Micro House do; `cov:` sets the text on the click-to-explore cover.
