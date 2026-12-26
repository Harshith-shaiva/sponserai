# Single-service image: builds the React app and serves it from the FastAPI backend.

# ---- Stage 1: build frontend ----
FROM node:20-slim AS web
WORKDIR /web
COPY frontend/package*.json ./
RUN npm install
COPY frontend/ .
# Empty = call the API on the same origin
ENV VITE_API_BASE_URL=""
RUN npm run build

# ---- Stage 2: backend + built frontend ----
FROM python:3.11-slim
WORKDIR /app

RUN apt-get update && apt-get install -y gcc libpq-dev \
    && rm -rf /var/lib/apt/lists/*

# Skip sentence-transformers (pulls in ~2 GB of torch); Chroma's ONNX embedder is used instead
COPY backend/requirements.txt .
RUN grep -v '^sentence-transformers' requirements.txt > requirements.deploy.txt \
    && pip install --no-cache-dir -r requirements.deploy.txt

COPY backend/ .
COPY --from=web /web/dist ./static
RUN mkdir -p /app/data/chroma

EXPOSE 8000
CMD ["sh", "-c", "uvicorn main:app --host 0.0.0.0 --port ${PORT:-8000}"]
