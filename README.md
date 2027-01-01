# Forest Hill Tea Backend

Backend services for the Forest Hill Tea dashboard:

- `node-api` - Express REST API with Firebase Authentication and Firestore.
- `python-ml` - FastAPI yield forecasting service.

## Repository structure

```text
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
│   ├── .env.example
│   └── package.json
└── python-ml/
    ├── app/
    │   ├── ml_models/
    │   ├── routers/
    │   └── services/
    ├── .env.example
    └── requirements.txt
```

## Prerequisites

- Node.js 20 or newer
- Python 3.10 or newer
- A Firebase project with Authentication and Firestore enabled
- A Firebase Admin service-account JSON file, or configured Google Application Default Credentials

## Node API

Create the local environment file and install dependencies:

```bash
cd node-api
npm install
cp .env.example .env
```

On PowerShell, use `Copy-Item .env.example .env` instead of `cp`.

### Environment variables

| Variable                        | Default                 | Description                                          |
| ------------------------------- | ----------------------- | ---------------------------------------------------- |
| `PORT`                          | `4000`                  | Node API listening port                              |
| `CORS_ORIGIN`                   | `http://localhost:5173` | Comma-separated allowed browser origins              |
| `FIREBASE_SERVICE_ACCOUNT_PATH` | -                       | Path to the Firebase Admin service-account JSON file |
| `FIREBASE_PROJECT_ID`           | -                       | Firebase project used by Admin SDK                   |
| `FIREBASE_WEB_API_KEY`          | -                       | Firebase web API key used by backend auth endpoints  |
| `INITIAL_ADMIN_EMAIL`           | -                       | Initial admin email for the one-time bootstrap       |
| `INITIAL_ADMIN_PASSWORD`        | -                       | Initial admin password for Firebase Authentication   |
| `INITIAL_ADMIN_NAME`            | `Forest Hill Admin`     | Display name for the initial admin                   |
| `ML_API_URL`                    | `http://localhost:8000` | URL of the Python forecast service                   |

Set `FIREBASE_SERVICE_ACCOUNT_PATH` in `node-api/.env`, or configure Google Application Default Credentials. Keep the service-account JSON file outside Git and do not commit credentials.

### Firebase project setup

1. In the [Firebase Console](https://console.firebase.google.com/), create a project or select the project you will use for this application.
2. Open **Firestore Database**, create a database, and choose a location. Use production mode; the backend connects with Firebase Admin credentials.
3. Open **Authentication > Sign-in method** and enable **Email/Password**.
4. From **Project settings > General**, copy the project ID into `FIREBASE_PROJECT_ID` and the Web API key into `FIREBASE_WEB_API_KEY` in `node-api/.env`. The Web API key is Firebase project configuration, not the Admin private key; keep both values configured only on the backend for this architecture.
5. For local development, create a service-account key from **Project settings > Service accounts**. Store the downloaded JSON outside the repository and set `FIREBASE_SERVICE_ACCOUNT_PATH` to its path. On Windows, forward slashes work in `.env`, for example `C:/Users/you/keys/forest-hill-admin.json`. In a Google Cloud deployment, prefer Application Default Credentials attached to the backend's service identity instead of a downloaded key.
6. Set `CORS_ORIGIN` to the frontend origin, start the API with `npm run dev`, and confirm `http://localhost:4000/health` responds.

The frontend calls this Node API for signup and login. The backend uses `FIREBASE_WEB_API_KEY` to communicate with Firebase Authentication; the browser does not need Firebase credentials or the Firebase client SDK. The Admin service-account JSON and its private key must remain backend-only.

Run `npm run seed:admin` once from `node-api` to create the initial admin in Firebase Authentication and write its `users/{uid}` profile with role `admin` and status `approved`. Configure `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_PASSWORD`, and optionally `INITIAL_ADMIN_NAME` first. The password is handled by Firebase Authentication and is never stored in Firestore. If the email already exists, the script enables that Firebase user and promotes its profile without changing its existing password.

Public signups can request only `manager` or `data_entry`. They are recorded in the Firestore `users` collection with `status: pending`, receive no API token, and cannot access protected endpoints. An admin reviews requests through the admin endpoints below and chooses the final non-admin role. Only approved accounts receive API tokens. Existing application records remain in the `farmers`, `employees`, `production`, and `sales` collections. All resource access is authorized in the Node API because the Admin SDK bypasses Firestore Security Rules.

### Create Firestore and add mock data

1. In Firebase Console, open **Firestore Database** and click **Create database**. Choose a location near your users. Production mode is appropriate because the backend uses its Admin SDK credentials.
2. Make sure `node-api/.env` has the correct `FIREBASE_PROJECT_ID` and `FIREBASE_SERVICE_ACCOUNT_PATH`. The service account needs permission to access Firestore in that project.
3. In a terminal, run:

```powershell
cd node-api
npm install
npm run seed:mock -- --dry-run
```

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
pip install -r requirements.txt
cp .env.example .env
python -m app.main
```

On PowerShell, use `Copy-Item .env.example .env` instead of `cp`. Set `CORS_ORIGIN` to the comma-separated frontend origins that should be allowed to call the forecast API. `HOST` and `PORT` control the listening address when started with `python -m app.main`.

The forecast API is available at `http://localhost:8000`. Interactive API documentation is at `http://localhost:8000/docs`.

### Environment variables

| Variable       | Default                 | Description                             |
| -------------- | ----------------------- | --------------------------------------- |
| `HOST`         | `127.0.0.1`             | Forecast API host                       |
| `PORT`         | `8000`                  | Forecast API port                       |
| `NODE_API_URL` | `http://localhost:4000` | URL of the Node API                     |
| `CORS_ORIGIN`  | `http://localhost:5173` | Comma-separated allowed browser origins |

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

- `GET /health` - Service health check.
- `POST /api/v1/predict/yield` - Generate a yield forecast.

Example request:

```json
{
  "historyKg": [1200, 1350, 1280, 1420],
  "periods": 3
}
```

The response contains a baseline moving-average forecast in kilograms.
