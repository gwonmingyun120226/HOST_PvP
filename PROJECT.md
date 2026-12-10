# HOST V35 — Optimization migration

Status: compatibility-first packaging branch, not production. Gameplay and network protocol remain V34. The original V34 source and patch scripts are retained until the migration has been verified.

## Build and run
- Node.js 20+: npm install, npm test, npm start.
- npm run build: prepare V34 in an isolated temporary folder, split styles, executable scripts and model payload, then emit a fingerprinted .host-v35/ build.
- npm run test:build: validate the generated files and HTTP routes (run after build).
- npm run freeze:v35: after validation, create editable src-v35/ sources. Review and commit those files on this branch. Later builds prefer src-v35/ and do not run the legacy patch chain.
- Never edit generated .host-v35/ files directly. Do not read the large original HOST_PvP.html or model.bin into a chat.

## Source boundaries
- src-v35/index.html: UI shell
- src-v35/assets/style-N.css: styles
- src-v35/assets/client-N.js: original client script groups, preserving classic script order
- src-v35/assets/model.bin: exact decoded model archive, fetched by the existing async loader
- src-v35/server.js, world.js: preserved server/game logic
- engine/static-http.cjs: streaming, gzip negotiation, immutable content-hashed assets
- tools/build-v35.cjs: migration, packaging and verification

## Follow-up refactor
After the real browser smoke test, extract shared physics/collision, warehouse crate behavior, E-key targeting, renderer, and multiplayer state into explicit modules. Do not split arbitrary top-level code into separate scripts without checking dependencies and initialization order. Maintain one authoritative collision implementation and test offline + 5-player online.
The V35 packaging alone does not fix the warehouse/E-key bug, reduce GPU mesh size, or establish an FPS improvement.

## Acceptance checks
Build with the complete V34 inputs. Verify byte equality of decoded model archive. Verify script syntax, HTTP MIME types, gzip and cache policy. Compare map and rules, offline mode, multiplayer (4 survivors + 1 infected), movement, doors, elevators, warehouse crate falling/collision, and E/V targeting on both versions. Only merge to main after review; Render auto-deploys main.

Health keeps version=34 (wire compatibility) and adds optimizationVersion=35. V35 is not a new gameplay protocol.
