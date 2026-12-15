# Relay — Multi-tenant Webhook Task Manager

A small Django REST Framework application that accepts WhatsApp/email message webhooks, isolates tasks by tenant, deduplicates provider retries, and classifies priority in a Celery worker. A React dashboard provides a tenant-scoped inbox. The backend defaults to SQLite for local setup.

## Stack

- Python, Django, Django REST Framework, Simple JWT, drf-spectacular (Swagger UI)
- SQLite
- Celery + Redis for background priority classification (with a local fallback when Redis is unavailable)
- React + Vite dashboard

## Setup

Open separate terminals from the workspace root. The existing virtual environment is `venv`.

### Install, migrate, and create tenant accounts

```powershell
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
cd backend\config
python manage.py migrate
python manage.py createsuperuser
```

Sign in to Django admin at `http://127.0.0.1:8000/admin/`, create a regular Django user for each client under **Users**, then create a **Tenant** and link its `user`. Tenant API keys are generated automatically and visible in Django admin.

### Start the API

```powershell
cd backend\config
..\..\venv\Scripts\Activate.ps1
python manage.py runserver
```

### Start Redis and Celery

Run Redis locally (default URL: `redis://127.0.0.1:6379/0`), then start the worker in another terminal:

```powershell
cd backend\config
..\..\venv\Scripts\Activate.ps1
celery -A config worker -l info -P solo
```

On Windows, Celery's `solo` pool is the simple local worker option. If Redis is unavailable, the webhook still works and classifies immediately as a development fallback.

### Start the React dashboard

```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

Open `http://127.0.0.1:5173`. The dashboard starts in preview mode with sample messages; sign in with a Django user linked to a tenant to load live tenant-only tasks. Set `VITE_API_URL` to change the API base URL (default `http://127.0.0.1:8000/api`).

## API

Swagger UI: `http://127.0.0.1:8000/api/docs/`  
OpenAPI schema: `http://127.0.0.1:8000/api/schema/`

### Receive a webhook

`POST /api/webhook/` requires the tenant API key in `X-API-Key`:

```http
X-API-Key: <tenant-api-key>
Content-Type: application/json
```

```json
{
  "id": "provider-message-123",
  "channel": "whatsapp",
  "sender": "+15551234567",
  "message": "Urgent: our checkout is down"
}
```

`id` is the source message ID, unique within that tenant. The first delivery returns `201 Created`; a retry with the same tenant and ID returns the original task with `200 OK`. The same ID is valid for a different tenant. Supported channels are `whatsapp` and `email`.

### List tasks

Obtain a JWT with `POST /api/auth/token/` using a tenant user's Django username and password, then call `GET /api/tasks/` with `Authorization: Bearer <access-token>`. The API derives the tenant from the authenticated user; clients cannot select another tenant in a query or payload.

Classification marks messages containing `urgent`, `asap`, `immediately`, `emergency`, `critical`, `outage`, or `help` as `HIGH`; all others are `NORMAL`. New tasks start `PENDING`, then become `PROCESSED` when the classifier runs.

## Tests

From `backend/config`:

```powershell
python manage.py test tasks
```

Tests cover webhook retry deduplication, tenant isolation in the dashboard API, and urgent message classification.

## Screenshots and GitHub

Screenshots of the dashboard preview and Swagger UI are in `screenshots/dashboard.jpg` and `screenshots/swagger.jpg`. No GitHub remote is configured in this workspace; push the reviewed project to your repository when ready.

## Production notes

Set a strong `DJANGO_SECRET_KEY`, restrict `DJANGO_ALLOWED_HOSTS`, configure HTTPS, and store tenant API keys securely before deployment. The local inline-classification fallback is intended for development; use Redis and a Celery worker in production.
