# HOST V34 Renewal
Game version and network protocol remain 34. Packaging is restructured while preserving V34 maps, gameplay, graphics and model bytes.

## Source of truth
Once src-v34/ is committed, edit only its source files and engine/static-http.cjs. Legacy inputs remain for provenance, not for normal builds.
- src-v34/index.html: UI shell
- src-v34/assets/client-N.js: executable browser script groups
- src-v34/assets/style-N.css: styles
- src-v34/assets/model.bin: original compressed model archive (do not ingest into chat)
- src-v34/server.js and world.js: authoritative gameplay and map rules
- engine/static-http.cjs: content-hashed asset delivery, streaming, gzip and caching
- .host-v34/: generated deployment output (do not edit)
- tools/build-v35.cjs: migration and asset packaging (legacy filename retained)

## Commands
Node 20+: npm install, npm start, npm test, npm run test:build.
One-time migration: npm run freeze:v34 (larger build-only heap). Subsequent builds use src-v34 directly.
Health: version 34, build 34.3-renewal, renewal true.
No gameplay changes intended; browser and warehouse/E-key behavior require direct playtesting. Split physics and interaction further only with regression tests.

## Shared gameplay modules
- `src-v34/assets/warehouse-physics.js`: shared crate movement, gravity, hitboxes and targeting. Browser and Node load exactly the same implementation.
- `src-v34/assets/interaction.js`: E-key dispatch, focus and interaction handlers.
- Do not read the model archive when editing these modules. `npm test` and `npm run test:build` verify the packaging and multiplayer API; `node --test tests/warehouse.test.cjs` verifies crate logic.

## 34.4 Warehouse physics
Gravity 9.81, two damped bounces, shared authoritative hitboxes and first-impact sound. Warehouse test mode spawns facing a reachable raised crate. E remains interaction for survivors and attack for infected; both roles are blocked by the landed box. Model archive unchanged.

## 34.5 Existing warehouse shelf carton physics
Replace auxiliary room test boxes with the exact existing high-bay rack cartons. Shared shelf geometry defines the original carton positions, dimensions and labels. Near/changed racks render independently while distant untouched racks retain the original batched mesh. Only activated carton IDs and positions are replicated; static rack frames stay solid. E pulls an available carton into the player's side aisle, then gravity and damped impacts apply.

## 34.6 Slide hop
Space jumps for both human roles. Hold C, move forward and release C with Space within 0.20s to boost. E remains infected attack and survivor interaction. Shared movement module enforces gravity, stamina cost, grounded jumps and collision-safe horizontal motion. Server replicates jump height and boost. Existing maps and rack collisions remain solid even while airborne.

## 34.7 Interior & vault
Landed carton collision is height-aware, with stable support on the top surface. Walls and racks remain impassable. Searchable drawers are 72% of their former height, extend by slot and use matching item positions; cafeteria searchable storage is now low. Additional room furniture uses the existing connectivity guard. Documents, temporary electrical sparks, indicators, small clutter and object movement are cosmetic client-local effects.

## 34.8 Interior layout
Equal original 0.26 drawer travel for all drawers; low height retained. Shared deterministic room planner puts main furniture against walls facing into rooms, pairs chairs and tables with anchors, and allows islands only for appropriate equipment or dining tables. Keeps fixed medical/vault fixtures, warehouse racks and protected routes.

## 34.9 Prop detail
Reusable triangulated meshes with per-surface material, normalized normals/UV, bevels, hollow cup/tray, curled paper, metal staples, indicator lenses and tapered sparks. Actual pickup items use dedicated meshes and retain their original focus/ID. Cosmetic accessories do not block E targeting. No model archive replacement.

## 34.10 Search and smooth
Deterministic per-location documents, open decorative cargo crates with packing and contents, shelf/locker/medical search trays, item reveal motion. Cosmetic contents are not additional objective pickups. Async pixel pack/fence focus, scene spatial bins, spaced reflection faces, cached HUD inventory and post uniforms. Physical rack carton E/drop unchanged.

## 34.11 Precise collision and original model articulation
Grid remains reserved for navigation; exact rotated model footprint drives player collision. Original archive mesh triangles are partitioned at load into fixed bodies and articulated original lids, drawer fronts, handles and door leaves, preserving material indices, normals and UVs. No model.bin changes. Cosmetic opened furniture stays local; objective drawer states remain server authoritative.

## 34.12 Living equipment
Bounded, reusable active current arcs, flowing pulses, rotating vent fans, cryo bubbles and scanning bands, and animated laboratory vials. Each original drawer/door leaf opens separately; objective drawer mask is authoritative and supports old snapshots. Decorative equipment and storage are local cosmetic effects. Original model archive unchanged.

## 34.13 Facility detail & seating
Optional separate CC0 furniture pack and server-authoritative survivor-only seats. E sit/stand, Space stands, original model fallback, no invulnerability. Source geometry and textures retained but normalized to original bounds; interactive drawers and warehouse unchanged.

## 34.14 Research detail
Separate CC0 research pack, imported meshes near player and original static silhouettes at distance. Articulated storage retains original moving parts and receives clipped imported front geometry, while glass specimen chambers keep their original animated shell and gain imported equipment. Source metadata records failures. No changes to model.bin or furniture pack.

## 34.15 Containment detail
Freezer controls share door hinge transform. Existing creature LOD geometry is transformed once into a curled specimen, recolored, with translucent capsule shell and subtle float. Rack-specific cached labels and five diagnostic trace patterns. No binary asset changes; local cosmetic effects only.

## 34.16 Story campaign
Story-only 16 episodes, 48 core records + 4 optional ORIGIN records, per-episode loops, persistent memory journal, cross-check puzzles, finale with existing vaccine gameplay and 4 branching endings. Real-time camera easing, fade/letterbox, bilingual subtitles and Korean browser speech when available. No model archive changes. Playtime target 120+ minutes, not yet measured.

Story voice pack: Supertone Supertonic-3 synthetic voice styles, model license OpenRAIL-M (https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE). Generated Ogg/Opus audio only; fictional AI voices disclosed in UI. Infected speech processed with pitch shift, tremolo and delay. Browser speech fallback. Unique evidence-based puzzles, collision-safe camera dolly and FOV easing.

Expanded campaign: 64 unique field operations with equipment-specific input sequences, in addition to 52 records and 16 evidence puzzles. Seven mandatory objectives per episode, saved independently. No artificial mandatory waiting. Actual playtime still needs full user playthrough.

## 35.0 Environment
Common WebGL surface weathering, roughness variation, overhead service trays and lighting. NASA/Goddard Space Flight Center Scientific Visualization Studio imagery: Blue Marble (Reto Stockli / NASA Earth Observatory), https://svs.gsfc.nasa.gov/2915 ; Deep Star Maps (Ernie Wright), https://svs.gsfc.nasa.gov/3895/ ; SDO/HMI Growing Sunspots (Tom Bridgman), https://svs.gsfc.nasa.gov/3897/ . Images are cached on demand by a fixed-source endpoint; procedural fallback remains available. No changes to model or voice archives.

## V35.1 Architecture
Batched chamfered modular wall panels, functional service equipment, ventilation louvers, pipe flanges, exposed coolant lines, viewport frames, crew notes and tool boards, distance-limited detail geometry and subtle animated screen-space motes. Cosmetic geometry preserves existing map collision. Not a ray-traced renderer.

## V35.2 Cinematic rendering
Depth-texture SSAO, material-masked screen-space ray-marched reflections, tread microgeometry, bounded normal perturbation and approximate window light. Depth and mask framebuffers share a depth texture. Effects are disabled/reduced at low quality, blackout and adaptive performance levels. Not hardware ray tracing or physically simulated volumetrics.

## V35.3 Hybrid ray lighting
GPU fragment-shader ray/AABB visibility for nearby furniture and equipment, screen-space diffuse color bounce, existing SSR and reflection probes, material response refinements. Ray budget adapts to performance. This is approximate GPU shader ray tracing against bounding boxes, not hardware RT or full mesh path tracing. Existing geometry and collision are preserved.

## V35.4 Surface finish
Spatial procedural roughness masks for dust, hand contact and floor wear; cold-room-local condensation and coolant film; antialiased droplet micro-normal detail; dielectric water coat BRDF (F0 approximately 0.0204) and wet reflection masking. Existing geometry, light placements, game logic and assets unchanged. Low quality reduces wet effects. Wet regions are procedural, not fluid simulation.

## V35.5 Micro-bevel and AO
Rounded procedural box edges, multi-segment architectural panel bevels, rounded pipe end transitions, recessed button and grating surrounds, two-scale screen-space ambient occlusion with one-sided depth normals. Retains closed hull slab geometry, existing collision bounds, light placements and V35.4 finish. Imported meshes not regenerated.

## V35.6 Indirect light and exposure
Diffuse irradiance approximated from the existing environment probe, red warning-light floor bounce, depth-guided screen-space indirect color transport, center-weighted log-luminance metering with asynchronous GPU readback and asymmetric exposure adaptation (0.36 s bright, 2.1 s dark). Exposure is constrained and locked during scripted darkness and cinematics. Geometry, wetness and AO preserved. Approximate GI rather than full scene path tracing; metering operates on tone-mapped scene color.

## V35.7 Layering and decals
18 deterministic procedural RGBA decal textures (warning, serial labels, oil, scratches, tape, soot), thin wall overlays, layered main pipes and smaller conduits, wire bundles, clamps, bolts and junction housings. Geometry follows existing wall modules; decorative objects do not participate in interaction or collision. Distance-based detail culling; no large external assets. Stages 1–3 remain unchanged.

## V35.8 Performance and atmosphere
Adaptive effects before resolution reduction, conservative frustum culling for static architecture, reduced shadow/SSR/AO/GI/bloom sampling, throttled reflection probes, material classification cache, mild adaptive sharpening. Depth-clipped four-sample atmospheric single scattering, vignette, film grain and restrained depth-of-field. Prior stage effects retained with quality-dependent budgets. FPS improvement requires in-browser measurement; fog is an approximation, not shadowed full volumetric transport.

## V35.9 Instancing
WebGL2 indexed instanced rendering for repeated opaque static architecture, shared reusable instance buffer, original dynamic/picking paths retained, lower-cost reflection probes and cold-region shader gating. F8 reports per-frame saved draw calls. Actual FPS requires browser testing.

## V36 Final environment
Integrates surface finish, micro-bevel/AO, indirect lighting/exposure, decals/greebles, atmosphere/lens effects. Balanced initial quality, frame-tail budget with slow recovery, bounded reflection updates, guarded instancing with scalar fallback, archive header checks and texture fallback. FPS and visual acceptance require real-device measurements; no fixed FPS guarantee.

## V36.1 Loading optimization
Preload content-hashed main archive, streamed gzip decoding, three concurrent full-resolution texture decoders with indexed GPU uploads, optional pack downloads overlapped with main archive preparation, progress and elapsed time display. All original archives and shader effects retained; no model quality reductions, no gameplay changes. All packs complete before offline modes unlock. Cold-cache time requires browser measurement.

## V36.2 Surface clarity and anti-aliasing
Shared native 2048×2048 two-channel procedural surface detail with mipmaps and anisotropy, higher-resolution vector decal rasterization, anisotropic filtering of original and imported textures, derivative-aware procedural scratch/seam/tread filtering and edge-adaptive spatial anti-aliasing integrated in the existing post pass. No external model archive changes, no additional network textures, previous loading structure retained. Not TAA, TSR or DLSS; original imported texture resolutions are unchanged. Browser GPU validation and measured FPS are required.

## V36.3 Dramatic lighting
Deterministic 20% active overhead lighting circuits, localized downward illumination, reduced ambient fill, fog synchronized with active circuits, constrained exposure. Opening cinematic and lab inspection retain bright lighting; flashlight and alarms retained. No new render passes or model downloads. Visual coverage and actual GPU performance require browser validation.

## V36.4 PBR and contact occlusion
Reuses the mipmapped 2K surface detail channels for spatial roughness variation; material-specific painted metal and exposed steel response, wet dielectric specular layer, roughness-driven reflection mip selection and derivative-based specular antialiasing. Panel seam, tread and contact AO enhanced together with existing depth-based micro AO. Dark overhead circuits retained. No additional network textures or render passes. Real-device visual and frame-time validation remains necessary.

## V36.5 Abandoned maintenance atmosphere
Seeded asymmetric maintenance clusters with low-poly toolbox, loose tools, bent vent grille, coiled cable, one-sided warning/tape/oil decals and irregular reflective coolant puddles. Cosmetic placement checks walkable tiles and avoids doors, lifts and interaction spots. Existing distance-culling and material batching retained. Depth-dependent haze and height-biased scattering reuse the existing post pass. No new external model downloads or physics changes. Specific ramp geometry is not altered; fog is depth/height based, not ramp-tagged. Actual GPU and visual validation remain necessary.

## V37 Parasitic Evolution
Existing five infected models and LODs retained, with stage-dependent asymmetric limb deformation, attached shell/fiber clusters, workwear ID and belt details, biological palette, wet dielectric coat and approximate subsurface response, subtle tissue pulsation and low pursuit posture blending. Existing 24-bone rig, hitboxes, networking, attack mechanics and environment unchanged. This is a procedural visual renewal, not newly sculpted AAA assets or a true four-contact IK quadruped animation. Browser GLSL compilation, actual visual fit, animation contacts and FPS require device validation.

## V37.1 Full procedural creature mesh replacement
Replaces the rendered five infected models and their four LODs with new anatomical procedural meshes, independent jaw, asymmetric chest and arm structures, workwear and exoskeleton. Existing 24-bone rig, original archive, game hitboxes and environment retained. This is a procedural model replacement, not a photogrammetry or artist-sculpted AAA model; original archive still downloads, and visual quality, rig fit and performance require browser testing.

## V37.2 Creature finish
Restores detailed anatomical archive mesh rather than primitive replacement, applies continuous procedural sculpt brush displacement to biological vertices, retains PBR wetness and asymmetry, integrates forelimb two-link IK and rear limb IK into existing 24-bone rig. Layered synthesized creature breathing, roar, contact and joint sounds use distance attenuation, stereo pan and wall muffling. Not artist-sculpted replacement or recorded creature Foley. Browser fit, sound and contact quality need validation.

## V37.3 Creature final polish candidate
Analytic brush normal correction, LOD-dependent detail, smooth asymmetry, bounded quadruped joint angles and wrist compensation, creature audio compression, probe floor change fix. Existing anatomical meshes, WebGL2 renderer and gameplay retained. Not a verified commercial-ready art asset: browser visual, audio, performance and gameplay regression validation remain required.

## V37.4 Quadruped correction
Lower activation threshold for stages 3–5, lab walk activation, substantially increased forward spinal flexion, lowered wrist targets, rear stance offset and rig blending priority. Actual rendered ground contact remains unverified.

## V37.5 Dedicated beast morphology
Stages 3–5 use separate horizontal alien quadruped meshes in normal gameplay and lab, four LODs per stage, independent two-segment limb solver and tail motion. Stage 1–2 and legacy scare cinematic meshes retained. Procedural art, not artist-sculpted assets. Actual browser shader compilation, rendered contact and appearance not verified.

## V37.6 Beast selection hotfix
Remove silent material dependency abort, alias all stage 3–5 canonical meshes and LODs directly to beast geometry, select beast shader for both names, include scare path and suppress incompatible humanoid secondary mouth overlay. F8 reports selected morphology. Browser visual validation remains outstanding.

## V37.7 Beast speed and detail
Player walk 2.3, sprint 3.6; infected base speed 2 / 2.65 / 2.85 / 3.05 / 4.25, consistent in offline AI and online hunter. Stage 2 running arm and leg pose, stages 3–5 shorter stance and higher swing, distinct rib armor, shoulder growths, teeth and stage 5 lateral horns; close LOD increased. Stage 5 intentionally retains prior advantage over sprint. Browser visual and performance testing remains outstanding.

## V37.8 Concept art integration
Actual beast mesh material assignments changed to preserve pale human skin and ivory cranial armor at stage 3, asymmetric reddish shoulder ridges and green uniform remnants on limbs at stages 3–4. Stage 5 retains advanced alien armor. Existing locomotion and speed retained. Procedural approximation of concept art; actual browser appearance remains unverified.

## V37.9 Sculpt pass 1
Stages 3–5 quadruped meshes use interpolated organic sweep topology, transported ring frames and derivative surface normals. Added gum/teeth junctions, rib roots, asymmetric muscle bundles, tendon accents and derivative-based procedural fiber and bone detail. Build validates all 12 LOD meshes, indices, normal lengths, descending triangle counts, canonical aliases and a 50k near-LOD cap. No Blender sculpt, UV retopology, offline normal bake or Roblox export was performed; WebGL2 procedural geometry and bump approximation only. Actual browser shader/visual performance remains to be tested.

## V38.0 Material pass 2
Four requested creature material areas implemented in the existing WebGL2 renderer, with independent keratin, claw and tissue-edge material IDs. Linearized palette colors, per-region procedural roughness and normal/height detail, wet dielectric coat, specular anti-aliasing, and material-region checks for generated LOD meshes. Stages 1–2 retain existing shaders, 3–5 retain sculpt and locomotion. No Roblox SurfaceAppearance object, new offline texture maps or Blender bake; equivalent procedural PBR fields in HOST. Browser shader and appearance validation outstanding.

## V38.1 — Reference pass 3
### Neutral studio reference prompt
Photorealistic 3D creature production reference sheet, original eyeless quadrupedal sci-fi horror predator, full-body front, left side, right side, rear and three-quarter orthographic views of the exact same creature at consistent scale, low horizontal torso, four weight-bearing limbs with anatomically coherent joints, pale ivory eyeless cranial exoskeleton, integrated jaw and irregular teeth, asymmetric left forelimb with crimson striated muscle and tendon bundles, pale grey skin on right forelimb and hind limbs, rib-shaped bony protrusions on both flanks with organic skin transition, dark keratin ankles and curved claws, restrained faded dark green crew fabric remnants, dark red parasitic carapace on upper back, neutral 5600K soft studio key and fill lighting, neutral grey background, clear material separation, visible surface microstructure, physically based shading, sharp focus, no dramatic shadow, no perspective exaggeration, no text, no labels, no extra limbs, no humanoid stance.
### In-game atmosphere prompt
Photorealistic first-person survival horror in-engine screenshot, original eyeless quadrupedal alien predator inside a dark octagonal industrial spaceship corridor, grounded low animal silhouette and four planted claws, pale ivory skull, red asymmetric muscle forelimb, rib-like flank armor, pale grey skin and dark keratin ankles, subtle torn green crew uniform remnants, physically based dielectric materials, cold white-blue handheld flashlight illuminating the skull and moist organic surfaces, restrained red emergency practical lights grazing the sides, wet specular highlights with varied roughness, metallic grated deck, deep corridor shadows, subtle volumetric haze, cinematic contrast with readable anatomy, realistic scale, believable contact shadows, sharp focal subject, restrained bloom, no extra limbs, no stylized cartoon rendering.
### Runtime integration
F7 cycles default / neutral studio creature lighting / horror lighting in lab. Normal gameplay receives cold flashlight and localized red corridor lighting outside blackout and bright intro. No generated concept image, actual studio reference sheet render or Blender export produced. Browser shader and visual verification remain outstanding.

## V38.2 Environment pass 4
Horror-mode lower ambient, 24-degree outer flashlight half-angle and 12-degree inner half-angle, cold dielectric highlights, selective skull/muscle rim, approximate existing ray-occlusion shadows, denser distance haze and restrained bloom/color grading. Survivor-facing presentation heading and smooth head yaw/pitch, including quadrupeds. Beast model scales 1.58/1.77/1.96 with doorway/lift compression; existing collision and attack distances remain unchanged, no new authoritative hitbox. Online rendering faces the local survivor, not a server-authoritative gaze target. No Roblox Studio project; implemented in WebGL2. Browser shader and gameplay verification outstanding.

## V38.3 Black screen hotfix
V38.2 introduced three JavaScript clamp calls in render3D/selectInfectedLOD outside rigV26's local helper scope. Replace with finite-safe renderer-level clampV383. Regression executes actual LOD and gaze code for all five stages and three door compression poses during build. Lighting, size and gaze retained. Browser validation outstanding.

## V38.4 Head-only tracking and clearance
Body uses locomotion heading only. Head yaw limited to ±55 degrees for humanoids, ±35 for beasts; upward/downward pitch 25/35 and 20/30 degrees respectively. Smooth bounded interpolation. Measured conservative mesh height envelope across all LODs controls independent vertical scale, target 1.60 m above floor and 1.26 m near doors; subtract jump displacement. Width/length scale and original gameplay collision unchanged. Regression checks finite gaze, fixed heading and limits; physical browser clearance not yet verified.

## V38.5 Creature motion pass 5
Asymmetric injured forelimb stride/stance/lift, chase crouch and longer strides, rib/chest idle breathing and limited idle head scan. Solo story patrol speed is 70% of existing chase speed with smooth acceleration; multiplayer authoritative speed unchanged. Local fixture flicker within 12 world units, shared with atmospheric lighting, respects blackout and intro. Contact-phase claw/organic scraping sounds and breath cycle using Web Audio HRTF with distance and wall attenuation. Procedural sounds, not recorded samples; no Roblox Luau runtime. Existing mesh, neck limits and height caps retained. Browser playback/visual verification outstanding.

## V38.6 production polish
Original procedural oral components: recessed throat and palate, open silhouette, independent lower jaw, upper/lower gum and teeth groups, asymmetrical hinge tissue. Exposed limb bundles retained in all beast stages, injured forelimb uncovered. Shell roughness .50–.75 and muscle .08–.18 with separate wet response. Reduced tessellation and enforced 20k near LOD cap. Prior gaze limits, breathing, gait and ceiling envelope retained; recalculated jaw-inclusive bounds. External asset candidates researched only, NOT imported: Poly Haven Dark Rock (CC0) https://polyhaven.com/a/dark_rock ; Sketchfab Human Mouth Teeth Gum Eyes LowPoly by 00amza (CC BY) https://sketchfab.com/3d-models/human-mouth-teeth-gum-eyes-lowpoly-d37c957828dc4a2cb3d9b49587b1d866 ; Anatomy Arm free download by Bjørnar Aarset (CC BY) https://sketchfab.com/3d-models/anatomy-arm-free-download-6b61ece29a0041eaae3920c678d2a93a . No external files imported, Blender unavailable, no UV bake/Roblox export. This is a WebGL procedural refinement, not a verified commercial-grade asset or release certification.

## V38.7 Actual external kitbash
Imported six real BodyParts3D anatomical mesh files through the public STL-format mirror (Kevin-Mattheus-Moerman/BodyParts3D, source version 3.0): FMA55799 canine, FMA59763 upper gingiva, FMA59764 lower gingiva, FMA37687 biceps long head, FMA37669 brachialis, FMA34683 acromial deltoid. Source STL bytes were fetched, decoded, normalized, cluster-decimated and vendored as indexed geometry with source IDs and blob SHAs in creature-kit-v387.js. Current data provider license CC BY 4.0 https://dbarchive.biosciencedbc.jp/update_histories/180 (legacy mirror text retains earlier CC BY-SA notice; mirror describes format conversion only). BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. Adapted mesh pieces warped into existing head, mandible, left limb, back motion groups; regenerated normals and conservative height envelope. Poly Haven Bark Brown 02 CC0 source 1K height and roughness JPEGs acquired via OmniTender-Systems/game-visual-assets attribution and source map mirror, included in build offline and repacked to RG8 for triplanar shell bump/roughness. No Sketchfab account download, Blender or Roblox export; actual imported meshes and texture data integrated into HOST WebGL2. Visible menu credits. Browser visual validation outstanding.
