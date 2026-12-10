# Setup & Verify with an AI Agent

Use the prompt below with any coding AI agent after cloning this repository.

---

## Prerequisites
- **Docker** and **Docker Compose** installed and running (no local Java, Maven, Node.js, or MongoDB installation required).
- Free host ports: **`3080`** (frontend) and **`8092`** (backend), or custom ports set in `.env`.

---

## Prompt to Copy

```text
You are setting up and verifying the OliveConnect project in this repository.

1. Inspect `.env.example`, `docker-compose.yml`, and `README.md`.
2. Create `.env` from `.env.example` and replace all placeholder secrets/credentials (`JWT_SECRET` >= 32 chars, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`) with strong generated values. Keep `MONGODB_URI=mongodb://mongo:27017/oliveconnect_db?replicaSet=rs0`.
3. Build and start the full stack using `docker compose up -d --build --wait`.
4. Verify all three services (`mongo`, `backend`, `frontend`) are healthy (`docker compose ps`), and check `http://localhost:8092/actuator/health` and `http://localhost:3080/`.
5. Verify the bootstrapped administrator login (`POST http://localhost:8092/api/auth/login`) with the credentials from `.env`.
6. Run an end-to-end API smoke flow:
   - Register and activate an `AGRICULTEUR`, a `RESPONSABLE_LOGISTIQUE`, and a `RESPONSABLE_COLLECTE`.
   - As `AGRICULTEUR`, create an orchard (`POST /api/vergers`) and submit a declaration (`POST /api/declarations`).
   - As `RESPONSABLE_COLLECTE`, validate the declaration (`PATCH /api/declarations/{id}/validate`).
   - As `RESPONSABLE_LOGISTIQUE`, create a `BENNE` and a `TRACTEUR` (`POST /api/resources`).
   - As `RESPONSABLE_COLLECTE`, plan a transactional tour (`POST /api/tours`).
   - As `ADMINISTRATEUR`, recompute KPIs (`POST /api/kpis/recompute?periode=2026-12`) and fetch `GET /api/kpis`.
7. Inspect `docker compose logs --tail=100 backend` and confirm zero `ERROR` entries.
8. Report the running URLs, test results, and any issues found. Do not leave temporary secrets in tracked files.
```

---

## Expected Results
- **`docker compose ps`:** `mongo`, `backend`, and `frontend` all report `healthy`.
- **Frontend:** `http://localhost:3080` serves the OliveConnect UI (`200 OK`).
- **Backend Health:** `http://localhost:8092/actuator/health` returns `{"status":"UP"}`.
- **Swagger UI:** `http://localhost:8092/swagger-ui.html` loads OpenAPI documentation.
- **Workflow:** Admin login (`200`), orchard creation (`201`), declaration submission (`201`) & validation (`200`), resource creation (`201`), transactional tour planning (`201`), and KPI recompute (`200`) all succeed with zero `ERROR` logs in `backend`.
