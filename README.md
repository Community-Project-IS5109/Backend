# Forest Hill Tea Backend

Backend services for the Forest Hill Tea dashboard:

- `node-api` - Express REST API with Firebase Authentication and Firestore.
- `python-ml` - FastAPI yield forecasting service.

## Repository structure

````text
Backend/
├── node-api/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── utils/
│   │   └── server.js
`GET /` returns the API route index. `GET /health` is public.
│   └── package.json
The following auth routes are public unless noted. Login/signup/refresh use Firebase Authentication; set `FIREBASE_WEB_API_KEY` in `node-api/.env` to the Web API key from the same Firebase project.

| Method and route | Access | Purpose |
| --- | --- | --- |
| `POST /api/v1/auth/signup` | Public | Create a pending account; JSON: `name`, `email`, `password`, `requestedRole` (`manager` or `data_entry`) |
| `POST /api/v1/auth/login` | Public | Sign in an approved account; returns ID and refresh tokens |
| `POST /api/v1/auth/refresh` | Public | Exchange a refresh token; rechecks approval |
| `GET /api/v1/auth/me` | Approved users | Return current profile and role |
| `GET /api/v1/admin/pending-users` | Admin | List pending signup requests |
| `POST /api/v1/admin/users/:uid/approve` | Admin | Approve a pending account and assign `manager` or `data_entry` |
| `POST /api/v1/admin/users/:uid/reject` | Admin | Reject a pending account |
| `GET /api/v1/dashboard/summary` | Admin, Manager | Read dashboard totals |
| `GET /api/v1/farmers` and `/api/v1/farmers/:id` | Approved users | List or read farmer records |
| `POST /api/v1/farmers` | Approved users | Create a farmer record |
| `PATCH /api/v1/farmers/:id`, `DELETE /api/v1/farmers/:id` | Data Entry, Manager, Admin | Update or delete a farmer record |
| `GET /api/v1/employees` and `/api/v1/employees/:id` | Approved users | List or read employee records |
| `POST /api/v1/employees` | Approved users | Create an employee record |
| `PATCH /api/v1/employees/:id`, `DELETE /api/v1/employees/:id` | Data Entry, Manager, Admin | Update or delete an employee record |
| `GET /api/v1/production` and `/api/v1/production/:id` | Approved users | List or read production records |
| `POST /api/v1/production` | Approved users | Create a production record |
| `PATCH /api/v1/production/:id`, `DELETE /api/v1/production/:id` | Data Entry, Manager, Admin | Update or delete a production record |
| `GET /api/v1/sales` and `/api/v1/sales/:id` | Approved users | List or read sales records |
| `POST /api/v1/sales` | Approved users | Create a sales record |
| `PATCH /api/v1/sales/:id`, `DELETE /api/v1/sales/:id` | Data Entry, Manager, Admin | Update or delete a sales record |
    ├── app/
All protected Node routes require `Authorization: Bearer <Firebase ID token>`. Resource list routes accept `?limit=<number>`.
    │   ├── routers/
Data Entry users, managers, and admins can list, view, create, update, and delete resource records. Admin-only account review routes cannot promote a user to admin.
### Environment variables

| Variable                        | Default                 | Description                                          |
| ------------------------------- | ----------------------- | ---------------------------------------------------- |
| `PORT`                          | `4000`                  | Node API listening port                              |
| `CORS_ORIGIN`                   | Localhost and deployed Vercel origin | Comma-separated allowed browser origins |
| `FIREBASE_SERVICE_ACCOUNT`      | -                       | Full Firebase Admin service-account JSON (backend only) |
| `FIREBASE_PROJECT_ID`           | -                       | Firebase project used by Admin SDK                   |
| `FIREBASE_WEB_API_KEY`          | -                       | Firebase web API key used by backend auth endpoints  |
| `INITIAL_ADMIN_EMAIL`           | -                       | Initial admin email for the one-time bootstrap       |
| `INITIAL_ADMIN_PASSWORD`        | -                       | Initial admin password for Firebase Authentication   |
| `INITIAL_ADMIN_NAME`            | `Forest Hill Admin`     | Display name for the initial admin                   |
| `ML_API_URL`                    | `http://localhost:8000` | URL of the Python forecast service                   |

Set `FIREBASE_SERVICE_ACCOUNT` to the full service-account JSON in each backend's environment, or use Google Application Default Credentials. Keep this admin credential backend-only; do not add it to Vercel's frontend environment, commit it, or share it publicly. `FIREBASE_WEB_API_KEY` is a different Firebase setting used by the Node API's Authentication calls.

### Firebase project setup

1. In the [Firebase Console](https://console.firebase.google.com/), create a project or select the project you will use for this application.
2. Open **Firestore Database**, create a database, and choose a location. Use production mode; the backend connects with Firebase Admin credentials.
3. Open **Authentication > Sign-in method** and enable **Email/Password**.
4. From **Project settings > General**, copy the project ID into `FIREBASE_PROJECT_ID` and the Web API key into `FIREBASE_WEB_API_KEY` in `node-api/.env`. The Web API key is Firebase project configuration, not the Admin private key; keep both values configured only on the backend for this architecture.
5. For local development, create a service-account key from **Project settings > Service accounts** and set `FIREBASE_SERVICE_ACCOUNT` to the full JSON contents in the backend's ignored `.env`. In a Google Cloud deployment, prefer Application Default Credentials attached to the backend's service identity instead of a downloaded key.
6. Set `CORS_ORIGIN` to the frontend origin, start the API with `npm run dev`, and confirm `http://localhost:4000/health` responds.

The frontend calls this Node API for signup and login. The backend uses `FIREBASE_WEB_API_KEY` to communicate with Firebase Authentication; the browser does not need Firebase credentials or the Firebase client SDK. The Admin service-account JSON and its private key must remain backend-only.

Run `npm run seed:admin` once from `node-api` to create the initial admin in Firebase Authentication and write its `users/{uid}` profile with role `admin` and status `approved`. Configure `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_PASSWORD`, and optionally `INITIAL_ADMIN_NAME` first. The password is handled by Firebase Authentication and is never stored in Firestore. If the email already exists, the script enables that Firebase user and promotes its profile without changing its existing password.

Public signups can request only `manager` or `data_entry`. They are recorded in the Firestore `users` collection with `status: pending`, receive no API token, and cannot access protected endpoints. An admin reviews requests through the admin endpoints below and chooses the final non-admin role. Only approved accounts receive API tokens. Existing application records remain in the `farmers`, `employees`, `production`, and `sales` collections. All resource access is authorized in the Node API because the Admin SDK bypasses Firestore Security Rules.

### Create Firestore and add mock data

1. In Firebase Console, open **Firestore Database** and click **Create database**. Choose a location near your users. Production mode is appropriate because the backend uses its Admin SDK credentials.
2. Make sure `node-api/.env` has the correct `FIREBASE_PROJECT_ID` and `FIREBASE_SERVICE_ACCOUNT` JSON for local seeding. The service account needs permission to access Firestore in that project.
3. In a terminal, run:

```powershell
cd node-api
npm install
npm run seed:mock -- --dry-run
````

Review the listed `mock-*` document IDs. The dry run does not connect to Firebase or write data.

4. When the project ID and document list look right, seed the database:

```powershell
npm run seed:mock
```

This creates two farmers, two employees, two production records, and two sales records. The script uses fixed `mock-*` document IDs and merge writes, so rerunning it updates those sample documents without deleting other records. Do not use mock data in a production database. After seeding, check the collections in the Firestore **Data** tab or call the API with a signed-in Firebase ID token.

Run in development mode:

```bash
npm run dev
```

Start without file watching:

```bash
npm start
```

The API is available at `http://localhost:4000` by default.

### Deploy Node and Python APIs on Render

This repository can remain a single GitHub repository. Create two Render Web Services from it, each with its own root directory:

| Service      | Root directory | Build command                               | Start command                                      |
| ------------ | -------------- | ------------------------------------------- | -------------------------------------------------- |
| Node API     | `node-api`     | `npm install`                               | `npm start`                                        |
| Forecast API | `python-ml`    | `python -m pip install -r requirements.txt` | `uvicorn app.main:app --host 0.0.0.0 --port $PORT` |

Set environment variables in each Render service's **Environment** settings. Do not upload `.env` files or commit credentials.

For the Node service, set `FIREBASE_PROJECT_ID`, `FIREBASE_WEB_API_KEY`, `CORS_ORIGIN=http://localhost:5173,https://frontend-lyart-theta-85.vercel.app`, and `FIREBASE_SERVICE_ACCOUNT` to the complete service-account JSON contents. For the Python service, set `FIREBASE_PROJECT_ID`, the same comma-separated `CORS_ORIGIN`, `FORECAST_COLLECTION=yield_forecasts`, and the same `FIREBASE_SERVICE_ACCOUNT` JSON contents. Add the service-account variable only to the two Render backend services, never the Vercel frontend. Alternatively, use a supported Google Application Default Credentials service identity. Redeploy both Render services after updating settings or source code.

In the separately deployed frontend project, configure `VITE_API_BASE_URL=https://community-project-backend-node.onrender.com/api/v1` and `VITE_FORECAST_API_BASE_URL=https://community-project-backend-python.onrender.com/api/v1` in Vercel, then redeploy the frontend. Route paths are appended to these base URLs, such as `/auth/login` and `/predict/yield`. Do not include trailing slashes in the configured values.

The existing `ML_API_URL` and `NODE_API_URL` settings are not currently used by application code; the frontend should call the two deployed API URLs directly unless a Node-to-Python proxy is added later. The free Render web-service tier may spin down after inactivity, so its first request can be slow.

## Forecast API

Create a virtual environment and install dependencies:

```bash
cd python-ml
python -m venv .venv
```

Activate the virtual environment:

```bash
# macOS/Linux
source .venv/bin/activate

# Windows PowerShell
.\.venv\Scripts\Activate.ps1
```

Install and run:

```bash
python -m pip install -r requirements.txt
cp .env.example .env
python -m app.main
```

On PowerShell, use `Copy-Item .env.example .env` instead of `cp`. Set `FIREBASE_PROJECT_ID` and `FIREBASE_SERVICE_ACCOUNT` in `python-ml/.env` to the same Firebase project and server-only service-account JSON used by the Node API. The Python service can also use Google Application Default Credentials when deployed with an appropriate service identity. Set `CORS_ORIGIN` to the comma-separated frontend origins that should be allowed to call the forecast API. `HOST` and `PORT` control the listening address when started with `python -m app.main`.

The forecast API is available at `http://localhost:8000`. Interactive API documentation is at `http://localhost:8000/docs`.

### Environment variables

| Variable                   | Default                 | Description                                                                            |
| -------------------------- | ----------------------- | -------------------------------------------------------------------------------------- |
| `HOST`                     | `127.0.0.1`             | Forecast API host                                                                      |
| `PORT`                     | `8000`                  | Forecast API port                                                                      |
| `NODE_API_URL`             | `http://localhost:4000` | URL of the Node API                                                                    |
| `CORS_ORIGIN`              | `http://localhost:5173` | Comma-separated allowed browser origins                                                |
| `FIREBASE_PROJECT_ID`      | -                       | Firebase project ID shared with the Node API                                           |
| `FIREBASE_SERVICE_ACCOUNT` | -                       | Full server-only service-account JSON; omit when using Application Default Credentials |
| `FORECAST_COLLECTION`      | `yield_forecasts`       | Firestore collection used for forecast records                                         |

`POST /api/v1/predict/yield` requires `Authorization: Bearer <Firebase ID token>` from a user whose `users/{uid}` Firestore profile has `status: "approved"`. Each successful request stores its owner UID, input history, period count, prediction, method, unit, and server creation timestamp in the configured forecast collection. The response includes the Firestore document ID. Never include the Firebase Admin key in frontend configuration.

## API routes

### Node API

`GET /health` is public.

Protected routes require `Authorization: Bearer <Firebase ID token>`:

| Route                                   | Access         | Purpose                                                                                                                                            |
| --------------------------------------- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `POST /api/v1/auth/signup`              | Public         | Create a Firebase Auth account and pending Firestore profile; accepts `name`, `email`, `password`, and `requestedRole` (`manager` or `data_entry`) |
| `POST /api/v1/auth/login`               | Public         | Verify email/password and issue ID/refresh tokens only for approved users                                                                          |
| `POST /api/v1/auth/refresh`             | Public         | Exchange a refresh token for a new ID token after rechecking approval                                                                              |
| `GET /api/v1/auth/me`                   | Approved users | Return the current profile and assigned role                                                                                                       |
| `GET /api/v1/admin/pending-users`       | Admin          | List signup requests awaiting review                                                                                                               |
| `POST /api/v1/admin/users/:uid/approve` | Admin          | Approve a request and assign `manager` or `data_entry`                                                                                             |
| `POST /api/v1/admin/users/:uid/reject`  | Admin          | Reject a pending request                                                                                                                           |
| `/api/v1/farmers`                       | Approved users | Farmer records                                                                                                                                     |
| `/api/v1/employees`                     | Approved users | Employee records                                                                                                                                   |
| `/api/v1/production`                    | Approved users | Production records                                                                                                                                 |
| `/api/v1/sales`                         | Approved users | Sales records                                                                                                                                      |
| `GET /api/v1/dashboard/summary`         | Admin, Manager | Dashboard summary                                                                                                                                  |

Data Entry users can list, view, and create resource records. Managers and admins can also update and delete them. Admin-only account review routes cannot promote a user to admin.

Resource collections support:

- `GET /api/v1/<resource>?limit=<number>`
- `GET /api/v1/<resource>/<id>`
- `POST /api/v1/<resource>`
- `PATCH /api/v1/<resource>/<id>`
- `DELETE /api/v1/<resource>/<id>`

Required fields:

- Farmers: `farmerId`, `fullName`
- Employees: `employeeId`, `fullName`, `position`
- Production: `date`, `batchNumber`, `greenLeafWeightKg`, `farmerId`
- Sales: `saleDate`, `batchId`, `teaType`, `marketType`, `quantityKg`, `unitPriceLkr`

### Forecast API

| Method and route             | Access         | Purpose                               |
| ---------------------------- | -------------- | ------------------------------------- |
| `GET /health`                | Public         | Service health check                  |
| `POST /api/v1/predict/yield` | Approved users | Generate and persist a yield forecast |

Example request:

```json
{
  "historyKg": [1200, 1350, 1280, 1420],
  "periods": 3
}
```

Send the request with an approved user's Firebase ID token in the `Authorization` header. The response contains a baseline moving-average forecast in kilograms and the ID of its Firestore document.
