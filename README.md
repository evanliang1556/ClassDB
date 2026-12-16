# ClassDB

ClassDB is a course-material library for Northwestern students. Sign in with a university email, find PDFs for your classes, and share study materials with other verified students.

## What you can do

- Sign in with an email magic link. The beta is configured for `northwestern.edu`.
- Browse and filter materials by course, instructor, term, and document type.
- Upload PDFs for review and download approved materials from the library.
- Review submissions and manage user roles from the admin dashboard.

## Run locally

Prerequisites are Python 3.10 or later, Node.js 22.12 or later, and Docker for PostgreSQL. Run the setup commands from the project root.

```bash
cp .env.example .env
openssl rand -hex 32
docker run --rm --name classdb-dev-db \
  -e POSTGRES_DB=classdb \
  -e POSTGRES_USER=classdb \
  -e POSTGRES_PASSWORD=classdb-local \
  -p 127.0.0.1:5432:5432 \
  -v "$PWD/backend/schema.sql:/docker-entrypoint-initdb.d/01-schema.sql:ro" \
  -d postgres:16-alpine
```

Edit `.env` using the generated value for `JWT_SECRET`. Use these settings for the local database, API, and upload directory.

```dotenv
DATABASE_URL=postgresql://classdb:classdb-local@127.0.0.1:5432/classdb
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:8000
UPLOAD_DIR=./backend/test_uploads
```

Set the SMTP variables in [`.env.example`](.env.example) to deliver sign-in links. See the [Resend setup guide](RESEND_SETUP.md) for the email provider configuration.

Start the API in one terminal.

```bash
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r backend/requirements.txt
python -m uvicorn backend.main:app --reload
```

Start the frontend in another terminal.

```bash
cd frontend
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173). Vite proxies `/api` requests to the FastAPI server on port 8000.

## Project layout

| Path | Role |
| --- | --- |
| [`frontend/`](frontend/) | React and Vite app with Tailwind CSS |
| [`backend/`](backend/) | FastAPI routes and services for authentication, search, PDF storage, and moderation |
| [`backend/schema.sql`](backend/schema.sql) | PostgreSQL schema and initial course data |
| [`docker-compose.yml`](docker-compose.yml) | Deployment stack for PostgreSQL, FastAPI, and Nginx, with TLS certificates mounted from the host |
| [`PRD-ClassDB-MVP.md`](PRD-ClassDB-MVP.md) | Original product requirements |
| [`TechDesign-ClassDB-MVP.md`](TechDesign-ClassDB-MVP.md) | Original technical design |

## Checks

From the project root with the Python environment active:

```bash
python -m pytest backend/tests
npm --prefix frontend run build
```
