# Aduke's Kitchen

Website for Aduke's Kitchen, serving authentic Nigerian food: jollof rice, soups, finger foods and party trays.

- **Frontend:** React (Create React App + craco), Tailwind CSS, shadcn/ui
- **Backend:** FastAPI + MongoDB

Menu items, categories and testimonials currently live in `frontend/src/mockData.js`.

## Running locally

```bash
cd frontend
corepack yarn install
corepack yarn start
```

The site runs at http://localhost:3000.

To run the frontend, backend and MongoDB together with Docker, see [README.docker.md](README.docker.md):

```bash
docker-compose up --build
```

## Deploying on Northflank

The frontend is deployed as a static production build.

**Dockerfile build (recommended)**
- Dockerfile: `Dockerfile.frontend`, build context: `frontend`. Leave the build target empty so the final `prod` stage is used.
- The image runs nginx on port `8080` (override with the `PORT` env var). Expose port `8080` as HTTP.
- Health check path: `/healthz`.
- `REACT_APP_*` variables are baked in at build time, so set them as **build arguments**, not runtime env vars.

**Buildpack build**
- Build context: `frontend`. The buildpack runs `yarn build`; the `Procfile` (`web: yarn serve`) serves the `build` folder on `$PORT`.
