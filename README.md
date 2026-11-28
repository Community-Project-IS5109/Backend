# Forest Hill Tea Backend

This folder contains the API and forecasting services for the Forest Hill Tea dashboard.

## Services

- `backend/node-api`: Express API, Firebase Admin authentication, and Firestore records.
- `backend/python-ml`: FastAPI yield forecasting service. Its initial moving-average estimator is a baseline to replace once validated historical data is available.

## Node API

Requirements: Node.js 20 or newer and a Firebase project with Firestore and Firebase Authentication enabled.

```powershell
cd backend/node-api
npm install
Copy-Item .env.example .env
```

Set `FIREBASE_SERVICE_ACCOUNT_PATH` in `.env` to the path of a Firebase Admin service-account JSON file, or configure Google Application Default Credentials. Keep that JSON file private; it is deliberately excluded from Git. Start the API with `npm run dev`. It listens on `http://localhost:4000` by default, and `GET /health` does not require credentials.

Protected endpoints require `Authorization: Bearer <Firebase ID token>`:

- `/api/v1/auth/me`
- `/api/v1/farmers`, `/api/v1/employees`
- `/api/v1/production`, `/api/v1/sales`
- `/api/v1/dashboard/summary`

Resource collections support `GET` (optional `?limit=`), `GET /:id`, `POST`, `PATCH /:id`, and `DELETE /:id`.

## Forecast API

Requirements: Python 3.10 or newer.

```powershell
cd backend/python-ml
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --port 8000
```

The API docs are available at `http://localhost:8000/docs`. `POST /api/v1/predict/yield` accepts historical monthly yield values and returns a baseline forecast. Keep the Node API's `ML_API_URL` set to the FastAPI URL when integrating the services.
