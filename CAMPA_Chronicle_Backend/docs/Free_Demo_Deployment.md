# Free two-day demo deployment

This setup hosts the Angular frontend on Vercel and the Java API plus MySQL on Railway. It uses Railway's free usage credits, so usage is not guaranteed to stay within the monthly allowance; services can stop if credits run out. Free services sleep when idle. Railway Free permits only one persistent volume per project (up to 500 MB), which a MySQL service normally needs. Since this app stores uploaded files on the API filesystem, its uploads will be temporary unless you add a separate persistent file-storage service or change the app's storage design. Do not treat demo uploads as durable.

No GitHub repository is required: the Railway and Vercel CLIs can deploy the local folders directly. Sign in to both CLIs in your own browser; do not share passwords, API tokens, or private keys.

## 1. Deploy the API and database

1. Create a Railway account and project on the [Free plan](https://railway.com/pricing). Add a MySQL service named `MySQL`.
2. From `CAMPA_Chronicle_Backend`, run `railway login`, `railway init`, then `railway up`. The included `Dockerfile` builds and runs the Java 21 API.
3. Keep the MySQL data on Railway's persistent volume. The Free plan allows only one volume for the project, so you cannot also mount a separate durable uploads directory on the API. For a short-lived demo, set uploads to `/tmp/uploads`; uploaded files can disappear when the service sleeps or restarts.
4. Add these variables to the API service. In Railway's variable references, change `MySQL` if you named the database service differently:

   | Variable | Value |
   | --- | --- |
   | `DB_URL` | `jdbc:mysql://${{MySQL.MYSQLHOST}}:${{MySQL.MYSQLPORT}}/${{MySQL.MYSQLDATABASE}}?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` |
   | `DB_USERNAME` | `${{MySQL.MYSQLUSER}}` |
   | `DB_PASSWORD` | `${{MySQL.MYSQLPASSWORD}}` |
   | `UPLOAD_DIR` | `/tmp/uploads` (temporary; see note above) |
   | `DB_DDL` | `update` |
   | `JWT_SECRET` | A new random secret; generate locally with `openssl rand -base64 48` |

5. Generate a Railway public domain for the API and verify `https://<api-domain>/actuator/health` returns `{"status":"UP"}`.

## 2. Deploy the Angular frontend

1. In Vercel, create a project from `CAMPA_Chronicle_Frontend` (or use `npx vercel` from that folder and sign in when prompted).
2. Add the Vercel project environment variable `CHRONICLE_API_URL` with the full API base URL, for example `https://<api-domain>/api`. The included `vercel.json` runs a production build that uses this value.
3. Deploy to production. The generated Vercel URL is the public demo URL.

## 3. Connect the two services

Set these variables on the Railway API service to the Vercel domain:

| Variable | Value |
| --- | --- |
| `CORS_ORIGINS` | `https://<vercel-domain>` |
| `PUBLIC_BASE_URL` | `https://<vercel-domain>` |

Redeploy the API after changing them.

The public portal is seeded on first startup. Protected pages need a valid PARIVESH login and the corresponding integration configuration; this deployment does not create a demo admin account. Confirm that you have demo login access before presenting the protected area.

Delete the Railway project and Vercel project after the two-day demo if you no longer need them. Database contents and uploaded files are demo data; back them up before deleting anything you need.
