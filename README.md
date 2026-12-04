# PlaceIntel

PlaceIntel is a placement intelligence platform for CHARUSAT. It turns scattered placement notices into searchable, explainable student workflows: company and placement records, eligibility filters, Fit Score, analytics, and a grounded chatbot that names its source notice.

## Repository layout

```text
apps/
  web/       React + TypeScript frontend
  api/       Express + TypeScript REST API
  chatbot/   Compose-started FastAPI placeholder chat service
packages/
  shared/    Shared TypeScript contracts
  ui/        Shared UI components
  config/    Shared tooling configuration
  utils/     Shared utilities
prisma/      PostgreSQL schema, migrations, and seed
docker/      Container and database setup
docs/        Architecture and API notes
scripts/     Maintenance/import scripts
uploads/     Local attachment storage
```

## Quick start

```bash
copy .env.example .env
# Edit .env and set JWT_SECRET to a random value of at least 32 characters.
# Set both PLACEINTEL_SEED_* passwords before running the seed command.
pnpm install
docker compose up postgres -d
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

The SRS is the source of truth for the first implementation scope. Docker Compose builds the RAG chatbot from `chatbot/` and reads its Gemini/database settings from `chatbot/.env`; the older placeholder under `apps/chatbot` is not used. Apply database migrations and seed placement data before asking questions, and ingest placement notices when document-based answers are required. The Compose services do not include the web client, which must be started separately. The `.env.example` file documents required local configuration; never commit `.env` or seed credentials.
