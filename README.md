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
| `ML_API_URL`                    | `http://localhost:8000` | URL of the Python forecast service                   |

Set `FIREBASE_SERVICE_ACCOUNT_PATH` in `node-api/.env`, or configure Google Application Default Credentials. Keep the service-account JSON file outside Git and do not commit credentials.

### Firebase project setup

1. In the [Firebase Console](https://console.firebase.google.com/), create a project or select the project you will use for this application.
2. Open **Firestore Database**, create a database, and choose a location. Use production mode; the backend connects with Firebase Admin credentials.
3. Open **Authentication > Sign-in method** and enable the provider your frontend will use, such as Email/Password or Google.
4. Copy the project ID from **Project settings > General** into `FIREBASE_PROJECT_ID` in `node-api/.env`.
5. For local development, create a service-account key from **Project settings > Service accounts**. Store the downloaded JSON outside the repository and set `FIREBASE_SERVICE_ACCOUNT_PATH` to its path. On Windows, forward slashes work in `.env`, for example `C:/Users/you/keys/forest-hill-admin.json`. In a Google Cloud deployment, prefer Application Default Credentials attached to the backend's service identity instead of a downloaded key.
6. Set `CORS_ORIGIN` to the frontend origin, start the API with `npm run dev`, and confirm `http://localhost:4000/health` responds.

The frontend must initialize Firebase with its web app configuration and sign in using the provider enabled above. For API calls, get the signed-in user's Firebase ID token and send it as `Authorization: Bearer <token>`. Never put the Admin service-account JSON or its private key in frontend code. The backend stores records in the `farmers`, `employees`, `production`, and `sales` Firestore collections. The Admin SDK bypasses Firestore Security Rules, so access restrictions beyond “any signed-in user” must be enforced in the API.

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

| Route                           | Purpose                                 |
| ------------------------------- | --------------------------------------- |
| `GET /api/v1/auth/me`           | Return the authenticated user's profile |
| `/api/v1/farmers`               | Farmer records                          |
| `/api/v1/employees`             | Employee records                        |
| `/api/v1/production`            | Production records                      |
| `/api/v1/sales`                 | Sales records                           |
| `GET /api/v1/dashboard/summary` | Dashboard summary                       |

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
