# Deploy MDesk on Vercel

The repository contains a Vite frontend and an Express API, so deploy them as two Vercel projects from the same GitHub repository.

## 1. Deploy the API

1. In Vercel, import the repository and set **Root Directory** to `mdesk-backend`.
2. Use Node.js 22 (the repository includes `.nvmrc`).
3. Create or connect a MySQL database that accepts connections from Vercel. Run `mdesk-backend/database/schema.sql` against it once.
4. Create a **public** Vercel Blob store and connect it to the backend project. Vercel will provide the Blob credentials to the project.
5. Add these backend environment variables for Production (and Preview if needed):

   | Variable | Value |
   | --- | --- |
   | `DB_HOST` | Hostname from your managed MySQL provider |
   | `DB_USER` | Database username |
   | `DB_PASSWORD` | Database password |
   | `DB_NAME` | Database name |
   | `JWT_SECRET` | A long, random secret used to sign login tokens |
   | `ADMIN_SIGNUP_CODE` | Private code required when creating an admin account |
   | `FRONTEND_ORIGIN` | Exact deployed frontend origin, for example `https://mdesk-store.vercel.app` |

6. Deploy. The API routes are served under `/api/*`.

## 2. Deploy the storefront

1. Create a second Vercel project from the same repository and set **Root Directory** to `mdesk-frontend`.
2. Add `VITE_API_BASE` with the backend URL ending in `/api`, for example `https://mdesk-api.vercel.app/api`.
3. Deploy. After the first deployment, copy the frontend's production origin into the backend's `FRONTEND_ORIGIN` variable and redeploy the backend.

## 3. Initialize store data

Run `mdesk-backend/database/seed.js` against the production database only if you want the sample records and sample accounts. Change any seeded credentials immediately. Never put database credentials, JWT secrets, or the admin signup code in frontend variables (`VITE_*`) or commit them to GitHub.

Product images uploaded after deployment are stored in the connected public Blob store. Existing local `/uploads/...` files are not part of Git and must be uploaded again after deployment.

## Local development

Leave `VITE_API_BASE` unset locally. Vite continues to proxy `/api` to `http://localhost:4000`.
