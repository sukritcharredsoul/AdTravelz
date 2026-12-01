# AdTravelz

AdTravelz is a travel booking application for browsing tours, making bookings, and writing reviews. It uses React and Vite in `frontend/`, Node.js and Express in `backend/`, MongoDB for data storage, and Stripe Checkout for payments.

## Run locally

Prerequisites: Node.js/npm, a MongoDB Atlas cluster (or another reachable MongoDB instance), and a Stripe test secret key. From the project root:

1. Configure the backend:

   ```sh
   cd backend
   npm ci
   cp .env.example .env
   ```

   In Atlas, create a database user and allow your current IP address under Network Access. Copy the application connection string from **Connect → Drivers**, then edit `backend/.env`: replace the Atlas username, password, and cluster host in `MONGO_URL`; replace the `SECRET_KEY` and `STRIPE_SECRET_KEY` placeholders as well. URL-encode special characters in the database user's password. Email credentials are optional; leave them blank to disable email notifications. Do not commit `backend/.env`.

2. Start the backend from `backend/`:

   ```sh
   npm run dev
   ```

   The backend listens on port `3050` by default and starts accepting requests only after it connects to MongoDB. If the Atlas URI, credentials, or IP access list are wrong, startup reports the connection error and exits.

3. In a second terminal, install and start the frontend:

   ```sh
   cd frontend
   npm ci
   npm run dev
   ```

   Open the Vite URL printed in the terminal (normally `http://localhost:5173`). When `VITE_API_URL` is unset, the frontend API default is `http://localhost:3050/api`; its booking component also currently uses port `3050` directly. `VITE_API_URL` is a frontend-only optional setting, not a backend variable.

### Backend environment variables

The full copyable template is [backend/.env.example](./backend/.env.example).

| Variable | Required? | Purpose |
| --- | --- | --- |
| `MONGO_URL` | Yes | MongoDB connection URI; use the Atlas `mongodb+srv://` URI |
| `SECRET_KEY` | Yes for authentication | JWT signing and verification secret |
| `STRIPE_SECRET_KEY` | Yes to start backend | Stripe secret key; use a test-mode key locally |
| `PORT` | No | API port; defaults to `3050` |
| `FRONTEND_URL` | No | Stripe return URL origin; defaults to `http://localhost:5173` |
| `EMAIL_USER` | No | Gmail account for notification email |
| `EMAIL_PASS` | No | Gmail app password; configure with `EMAIL_USER` or leave both blank |

## Host the frontend on Vercel

The frontend is a Vite single-page app, and [frontend/vercel.json](./frontend/vercel.json) already rewrites routes for client-side navigation. Deploy the backend separately on a public HTTPS host; Vercel environment variables for the frontend do not configure the backend.

1. Import the repository in Vercel and set **Root Directory** to `frontend`. Use `npm run build` as the build command and `dist` as the output directory.
2. In Vercel's project environment variables, set `VITE_API_URL` to your backend URL ending in `/api`, for example `https://your-backend.example.com/api`. This value is bundled into public frontend code, so do not put secrets in it. Redeploy after changing it.
3. In the backend hosting environment, set `FRONTEND_URL` to the exact production Vercel origin (for example `https://your-project.vercel.app`), as well as `MONGO_URL`, `SECRET_KEY`, and `STRIPE_SECRET_KEY`. The backend uses `FRONTEND_URL` for CORS and Stripe return links.

Use the production Vercel domain in `FRONTEND_URL`; Vercel preview deployments use different origins and are not automatically allowed by the backend CORS policy.

## Project report diagrams

See [PROJECT_DIAGRAMS.md](./PROJECT_DIAGRAMS.md) for editable system context, architecture, use-case, data model, sequence, activity, state, and deployment diagrams. Render and export individual diagrams as SVG or PNG using [Mermaid Live Editor](https://mermaid.live).
