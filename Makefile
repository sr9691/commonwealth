.PHONY: help up down dev dev-down build seed logs clean

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | sort | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-15s\033[0m %s\n", $$1, $$2}'

# ─── Production-like ────────────────────────────────────────────────

up: ## Start all services (production build)
	docker compose up -d --build

down: ## Stop all services
	docker compose down

# ─── Development ─────────────────────────────────────────────────────

dev: ## Start in dev mode (hot reload for both frontend & backend)
	docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build

dev-down: ## Stop dev services
	docker compose -f docker-compose.yml -f docker-compose.dev.yml down

# ─── Utilities ───────────────────────────────────────────────────────

build: ## Rebuild all containers
	docker compose build --no-cache

seed: ## Seed the database with sample data
	docker compose exec backend python seed.py

migrate: ## Run database migrations
	docker compose exec backend flask db upgrade

logs: ## Tail logs from all services
	docker compose logs -f

logs-backend: ## Tail backend logs only
	docker compose logs -f backend

logs-frontend: ## Tail frontend logs only
	docker compose logs -f frontend

shell-backend: ## Open a shell in the backend container
	docker compose exec backend sh

shell-db: ## Open psql in the database container
	docker compose exec db psql -U commonwealth -d commonwealth

clean: ## Remove all containers, volumes, and images
	docker compose down -v --rmi all --remove-orphans
