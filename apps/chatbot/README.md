# Chatbot service

The active chatbot is the RAG service in [`../../chatbot`](../../chatbot). Docker Compose builds that service so chat requests use placement retrieval, Gemini, and PostgreSQL/pgvector.

`apps/chatbot` contains an older placeholder service and is not used by Docker Compose.

## Run locally

From the repository root:
```bash
cd chatbot
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Configure `GEMINI_API_KEY` and `DATABASE_URL` in `chatbot/.env`. For local development, start PostgreSQL with `docker compose up -d postgres`; the chatbot's local database URL should use `127.0.0.1:5433`. Apply Prisma migrations and seed data before asking placement questions. Ingest placement notices through `POST /ingestion/placements/{placement_id}/notice` to provide source documents for retrieval.

To run the full stack in Docker, configure the root `.env` and `chatbot/.env`, then run `docker compose up --build`. The compose configuration routes the chatbot to the `postgres` service inside Docker.
