# HOST external asset storage (V41.7 preparation)

The game server stays on Render. Only fingerprinted public .bin and .glb assets are eligible for direct browser downloads from an external HTTPS origin. No gameplay, rig, texture, geometry, or multiplayer changes are made. The original Render delivery remains the default until explicitly enabled.

## Setup
1. Resolve the existing Render workspace billing suspension in the Dashboard. This code cannot clear a billing suspension.
2. Create a dedicated R2 bucket for public game assets. Configure CORS to allow GET and HEAD from https://host-pvp.onrender.com; expose Content-Length and Content-Encoding. Enable public delivery using a custom domain (r2.dev is for development only).
3. On an authenticated local checkout, run npm install, npm run build, npm run export:r2. This exports only hashed public binary routes and upload metadata to .host-r2-export. Set HOST_R2_BUCKET and HOST_R2_ENDPOINT locally. Configure the AWS CLI with R2 bucket-scoped credentials in your local credential store; never commit them. Run npm run upload:r2. The script preserves Content-Encoding for compressed objects and the original identity hash.
4. Before enabling external delivery, verify all URLs in upload-manifest.json on the actual public origin, including browser CORS and decoded SHA-256. Keep old hashed objects available during deployment.
5. Set HOST_ASSET_ORIGIN to that HTTPS origin in Render environment settings (no path or trailing route). Deploy. Check /health, model loading and multiplayer. If verification fails, clear HOST_ASSET_ORIGIN and redeploy. No automatic bandwidth-heavy fallback is attempted in external mode.

Each asset-changing release requires uploading its new immutable objects before switching the live deployment. A dedicated bucket must contain only publicly deliverable game assets, not source or private files.
