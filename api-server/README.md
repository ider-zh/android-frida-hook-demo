# Android API Server

FastAPI server with JWT authentication for Android app login.

## Prerequisites

- Python 3.10+
- [uv](https://github.com/astral-sh/uv) package manager

## Setup

```bash
# Install dependencies with uv
uv sync

# Or install manually
uv pip install -e .
```

## Run

```bash
# Start the server
uv run python main.py

# Or with uvicorn directly
uv run uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

## API Endpoints

### 1. Login - `POST /api/login`

Request:
```json
{
  "username": "admin",
  "password": "admin123"
}
```

Response:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "expires_in": 1800
}
```

### 2. Get Profile - `GET /api/profile`

Headers: `Authorization: Bearer <token>`

Response:
```json
{
  "username": "admin",
  "message": "You have access to this protected resource!"
}
```

### 3. Health Check - `GET /api/health`

Response:
```json
{
  "status": "ok",
  "timestamp": "2026-04-05T..."
}
```

## Mock Users

| Username | Password    |
|----------|-------------|
| admin    | admin123    |
| user1    | password123 |
| test     | test123     |

## Test with curl

```bash
# Login
curl -X POST http://localhost:8000/api/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'

# Access protected endpoint
curl http://localhost:8000/api/profile \
  -H "Authorization: Bearer <your-token>"
```
