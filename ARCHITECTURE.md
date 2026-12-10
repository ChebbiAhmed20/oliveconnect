# OliveConnect — Architecture

OliveConnect is a containerized web platform for managing olive harvests, logistics resources, collection tours, press receptions, notifications, and KPIs.

---

## 1. System Components

```mermaid
flowchart LR
  User["Browser (Desktop / Mobile)"] -->|"HTTP :3080"| Nginx["frontend (Nginx 1.27 + Angular 19 SPA)"]
  Nginx -->|"/api/* proxy"| Api["backend (Spring Boot 3.4 / Java 17 :8092)"]
  Api -->|"MongoDB Driver (Replica Set rs0)"| Mongo["mongo (MongoDB 7.0 :27017)"]
  Mongo --- Vol[("Named Volume: mongo_data")]
```

- **`frontend` (`nginx:1.27-alpine` + Angular 19):** Serves the compiled SPA and proxies `/api/*` requests to `backend:8092`.
- **`backend` (`eclipse-temurin:17-jre-alpine` + Spring Boot 3.4.1):** Stateless REST API secured with Spring Security, BCrypt, and JWT. Exposes `/actuator/health`, `/v3/api-docs`, and `/swagger-ui.html`.
- **`mongo` (`mongo:7.0`, replica set `rs0`):** Persists 11 collections in named volume `mongo_data`, initialized on first boot via `docker/mongo-init/01-init-db.js` (`$jsonSchema` validators and indexes). Supports multi-document transactions for tour planning.

---

## 2. Folder Structure

```text
oliveconnect/
├── backend/
│   ├── src/main/java/tn/oliveconnect/
│   │   ├── config/          # SecurityConfig, MongoConfig, RequestIdFilter, AdminBootstrapRunner
│   │   ├── controller/      # REST controllers (/api/auth, /api/admin, /api/vergers, /api/declarations, ...)
│   │   ├── dto/             # Request/response DTOs
│   │   ├── entity/          # @Document entities & enums
│   │   ├── exception/       # ApiException & GlobalExceptionHandler
│   │   ├── repository/      # Spring Data MongoDB repositories
│   │   ├── security/        # JwtService, JwtAuthFilter, UserPrincipal
│   │   └── service/         # Business rules, DeclarationStateMachine, KpiService, NotificationService
│   ├── src/main/resources/  # application.yml, logback-spring.xml
│   ├── Dockerfile
│   └── pom.xml
├── frontend/
│   ├── src/app/
│   │   ├── core/            # AuthService, ApiService, JwtInterceptor, roleGuard, models
│   │   ├── features/        # admin, auth, dashboard, declarations, map, notifications, resources, tours, vergers
│   │   └── shared/          # LayoutComponent, SVG art, charts, status-badge pipe, UI styles
│   ├── angular.json
│   ├── nginx.conf
│   ├── Dockerfile
│   └── package.json
├── docker/mongo-init/
│   └── 01-init-db.js        # Collection creation, $jsonSchema validators & indexes
├── docker-compose.yml
├── .env.example
├── README.md
├── ARCHITECTURE.md
└── SETUP_WITH_AI.md
```

---

## 3. Roles & Access Control

- **`ADMINISTRATEUR`:** Bootstrapped from `.env` (`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME`) on startup by `AdminBootstrapRunner` if not already present. Activates/suspends user accounts (`/api/admin/users/**`) and triggers KPI batch recomputation (`/api/kpis/recompute`).
- **`AGRICULTEUR`:** Manages own orchards (`/api/vergers/mine`, `/api/vergers`), submits/updates/cancels harvest declarations (`/api/declarations`), and views own notifications.
- **`RESPONSABLE`** (with `typeResponsable`):
  - `RESPONSABLE_COLLECTE`: Validates/refuses `SOUMISE` declarations and plans/cancels collection tours (`/api/tours`).
  - `RESPONSABLE_LOGISTIQUE`: Creates and updates logistics resources (`/api/resources`).
  - `CHEF_EQUIPE`: Starts (`EN_COURS`) and completes (`TERMINEE`) assigned tours.
  - `RESPONSABLE_PRESSOIR`: Records press receptions (`/api/press/receptions`) and reads KPIs.
- **Public (unauthenticated):** `/api/map/public/vergers` (excludes personal farmer data and orchard history), `/api/auth/register`, `/api/auth/login`, `/actuator/health`.

---

## 4. Data Model (11 MongoDB Collections)

```mermaid
erDiagram
  utilisateurs ||--o| profils_agriculteurs : "utilisateurId"
  utilisateurs ||--o| profils_responsables : "utilisateurId"
  utilisateurs ||--o| administrateurs : "utilisateurId"
  utilisateurs ||--o{ vergers : "agriculteurId"
  utilisateurs ||--o{ notifications : "destinataireId"
  vergers ||--o{ declarations_collecte : "verger.id"
  vergers ||--o{ tournees : "vergerConcerne.id"
  vergers ||--o{ kpis : "verger.id"
  ressources }o--o{ tournees : "ressources[].ressourceId"
  tournees ||--o{ receptions_pressoir : "tourneeId"
```

Key indexes created by `docker/mongo-init/01-init-db.js`:
- `utilisateurs`: `{ email: 1 }` (`unique: true`)
- `vergers`: `{ localisation: "2dsphere" }`, `{ zone: 1, statutRecolte: 1 }`
- `declarations_collecte`: `{ "agriculteur.id": "hashed" }`
- `ressources`: `{ type: 1, statut: 1 }`
- `kpis`: `{ periode: 1, typeKPI: 1 }`

---

## 5. Main Workflows

1. **Registration & Activation:** New users register via `POST /api/auth/register` with status `EN_ATTENTE`. An active `ADMINISTRATEUR` activates them (`ACTIF`) via `PATCH /api/admin/users/{id}/status`, after which `POST /api/auth/login` issues a JWT.
2. **Orchard & Declaration Lifecycle:** Farmers create orchards (`vergers`) and submit declarations (`SOUMISE`, auto-flagged `URGENTE` when maturity is `OPTIMALE` or `DEPASSEE`). `DeclarationStateMachine` enforces valid state transitions and records `historiqueStatuts`.
3. **Transactional Tour Planning:** `TourService.planTour` runs inside `@Transactional` on replica set `rs0` to verify resource availability and benne capacity (`>=` estimated quantity), create the `tournees` document, mark resources `INDISPONIBLE`, transition the declaration to `PLANIFIEE`, and publish notifications.

```mermaid
sequenceDiagram
  participant M as "RESPONSABLE_COLLECTE"
  participant API as "TourController / TourService"
  participant DB as "MongoDB (rs0 Transaction)"
  participant N as "NotificationService"

  M->>API: "POST /api/tours (declarationId, ressourceIds, dateDebut, dateFin)"
  API->>DB: "Begin transaction"
  API->>DB: "Check declaration VALIDEE, resource overlap & benne capacity"
  alt "Conflict or insufficient capacity"
    API-->>M: "409 Conflict (rollback)"
  else "Valid"
    API->>DB: "Insert tournee (PLANIFIEE), mark resources INDISPONIBLE, update declaration"
    API->>DB: "Commit transaction"
    API->>N: "Emit TOURNEE_PLANIFIEE event"
    API-->>M: "201 Created"
  end
```

4. **Press Reception & KPIs:** `CHEF_EQUIPE` starts and completes tours (releasing resources back to `DISPONIBLE`). `RESPONSABLE_PRESSOIR` records press receptions (`receptions_pressoir`). `ADMINISTRATEUR` runs `POST /api/kpis/recompute` to aggregate `RENDEMENT`, `DELAI_COLLECTE`, and `TAUX_REMPLISSAGE` into `kpis`, readable and exportable as CSV/PDF from `/dashboard`.
