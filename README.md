# Here are your Instructions

## Deploying on Northflank

If you see: **"failed to launch: determine start command: when there is no default process a command is required"**, set the start command for your service:

- **In Northflank dashboard:** Open your service → **Run** (or **Deploy**) → **Override command** → set the start command to `yarn start` (for the frontend).
- **Frontend:** Use build context `frontend` (the folder with `package.json`). A `Procfile` in `frontend` defines `web: yarn start` so buildpack-style builds get a default process. If you use a Dockerfile, use `Dockerfile.frontend` with context `frontend` so the image CMD is used.
