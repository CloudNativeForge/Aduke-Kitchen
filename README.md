# Here are your Instructions

## Deploying on Northflank

The frontend is deployed as a static production build (not the dev server).

**Dockerfile build (recommended)**
- Dockerfile: `Dockerfile.frontend`, build context: `frontend`. Leave the build target empty so the final `prod` stage is used.
- The image runs nginx on port `8080` (override with the `PORT` env var). Expose port `8080` as HTTP.
- Health check path: `/healthz`.
- `REACT_APP_*` variables are baked in at build time, so set them as **build arguments**, not runtime env vars.

**Buildpack build**
- Build context: `frontend`. The buildpack runs `yarn build`; the `Procfile` (`web: yarn serve`) serves the `build` folder on `$PORT`.

**Local development**
- `docker-compose up --build` uses the `dev` stage of `Dockerfile.frontend` (hot-reloading dev server on port 3000).
