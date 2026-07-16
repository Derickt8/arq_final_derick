<p align="center">
  <a href="http://nestjs.com/" target="blank">
    <img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" />
  </a>
</p>

<p align="center">
  <strong>service-css</strong> - A NestJS service for building efficient and scalable server-side applications.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@nestjs/core" target="_blank"><img src="https://img.shields.io/npm/v/@nestjs/core.svg" alt="NPM Version" /></a>
  <a href="https://www.npmjs.com/package/@nestjs/core" target="_blank"><img src="https://img.shields.io/npm/l/@nestjs/core.svg" alt="Package License" /></a>
  <a href="https://www.npmjs.com/package/@nestjs/common" target="_blank"><img src="https://img.shields.io/npm/dm/@nestjs/common.svg" alt="NPM Downloads" /></a>
  <a href="https://discord.gg/G7Qnnhy" target="_blank"><img src="https://img.shields.io/badge/discord-online-brightgreen.svg" alt="Discord"/></a>
</p>

## Description

This is the **service-css** project built with [NestJS](https://nestjs.com/) and TypeScript. It provides a scalable backend architecture, database migrations, and testing utilities.

---

## Prerequisites

- **Node.js** v22
- **PostgreSQL** v18

---

## Project setup

```bash
# Install dependencies
npm install
```
---
## Database setup (Local)
```
# To run a local PostgreSQL container:
docker run --name container-postgres-testing \
  -e POSTGRES_USER=medicalplus \
  -e POSTGRES_PASSWORD=medicalplus \
  -e POSTGRES_DB=riego \
  -p 5436:5432 \
  -v pgdata:/var/lib/postgresql \
  --restart unless-stopped \
  -d postgres:18
```
---
## Running the application
```bash
# Development with migrations
npm run start:dev-service-css

# Production
npm run start:prod

# Debug mode
npm run start:debug
```
---
## Database Migrations
```bash
# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert

# Create a new migration
npx typeorm migration:create <MigrationName>

# Generate a new migration from schema changes
npm run migration:generate --name <MigrationName>
```
---
## Testing
```bash
# Run unit tests
npm run test

# Run e2e tests
npm run test:e2e

# Run coverage
npm run test:cov

# Watch mode
npm run test:watch
```
---
## Linting & Formatting
```bash
# Lint and fix issues
npm run lint

# Format code
npm run format
```