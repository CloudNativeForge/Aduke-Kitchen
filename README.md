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

Run the tests with:

```bash
cd frontend
CI=true corepack yarn test
```

To run the frontend, backend and MongoDB together with Docker, see [README.docker.md](README.docker.md):

```bash
docker-compose up --build
```

## Sending forms (Web3Forms)

Order Requests and contact-form Enquiries are emailed to Aduke through [Web3Forms](https://web3forms.com) (free plan: 250 submissions a month). The forms don't use the backend (see `docs/adr/0001-order-requests-without-online-payment.md`): the browser sends each form straight to Web3Forms with an access key. The key is meant to be public, so it is fine for it to end up in the website's code.

**One-time setup**

1. Go to https://web3forms.com and enter the email address that should receive the forms (Aduke's inbox) to create an access key. Web3Forms emails the key to that address, so it must be done by someone who can read that inbox.
2. Copy the access key from that email.
3. In Northflank, open the frontend service's build settings and add a **build argument** `REACT_APP_WEB3FORMS_ACCESS_KEY` with the key as its value (for buildpack builds, add it as a build-time environment variable). Rebuild and redeploy.
4. On the live site, send a test message from the Contact page and check it arrives.

Until the key is set, both forms show an error asking the Customer to call instead.

To try sending locally, create `frontend/.env.local` (git-ignored) containing `REACT_APP_WEB3FORMS_ACCESS_KEY=<your key>` and restart `yarn start`.

## Deploying on Northflank

The frontend is deployed as a static production build.

**Dockerfile build (recommended)**
- Dockerfile: `Dockerfile.frontend`, build context: `frontend`. Leave the build target empty so the final `prod` stage is used.
- The image runs nginx on port `8080` (override with the `PORT` env var). Expose port `8080` as HTTP.
- Health check path: `/healthz`.
- `REACT_APP_*` variables are baked in at build time, so set them as **build arguments**, not runtime env vars. `REACT_APP_WEB3FORMS_ACCESS_KEY` is required for forms to send (see above).

**Buildpack build**
- Build context: `frontend`. The buildpack runs `yarn build`; the `Procfile` (`web: yarn serve`) serves the `build` folder on `$PORT`.
