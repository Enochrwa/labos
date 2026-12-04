.DEFAULT_GOAL := help
.PHONY: help setup up down dev build test lint typecheck format migrate e2e clean

help: ## Show this help
	@grep -E '^[a-zA-Z_-]+:.*?## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  %-12s %s\n", $$1, $$2}'

setup: ## Install dependencies, start infrastructure and migrate
	./infra/scripts/setup.sh

up: ## Start local infrastructure (PostgreSQL, Redis, MinIO, Mailpit)
	docker compose up -d --wait

down: ## Stop local infrastructure
	docker compose down

dev: ## Run API and web in watch mode
	pnpm dev

build: ## Build every package and app
	pnpm build

test: ## Unit and component tests
	pnpm test

lint: ## ESLint
	pnpm lint

typecheck: ## TypeScript
	pnpm typecheck

format: ## Prettier
	pnpm format

migrate: ## Apply database migrations
	pnpm db:migrate

e2e: ## Playwright end-to-end tests (API and database must be running)
	pnpm build && pnpm test:e2e

clean: ## Remove build output and node_modules
	pnpm clean
