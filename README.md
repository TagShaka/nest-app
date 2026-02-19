# nest-app

NestJS backend with **authentication** and **PostgreSQL**.

## Features

- **Auth**: Register, login (JWT), protected routes
- **Database**: PostgreSQL via TypeORM (sync in dev, use migrations in prod)
- **Validation**: DTOs with `class-validator` and global `ValidationPipe`
- **Security**: bcrypt password hashing, JWT bearer tokens

## Prerequisites

- Node.js 18+
- PostgreSQL running locally or connection string in `.env`

## Setup

1. **Install dependencies**

   ```bash
   cd nest-app && npm install
   ```

2. **Environment**

   - **Shared**: copy `.env.example` to `.env` and set `DB_*` and `JWT_SECRET`.
   - **Dev**: optional – copy `.env.development.example` to `.env.development` (used by `serve:dev`).
   - **Prod**: optional – copy `.env.production.example` to `.env.production` (used by `serve:prod`).
   - Config loads `.env.<NODE_ENV>` first, then `.env`.

3. **Database**

   Create a database (e.g. `nest_app_db`). TypeORM will create tables on first run when `NODE_ENV !== 'production'` (synchronize enabled in dev). See [Local PostgreSQL](#local-postgresql-macos) below.

4. **Run**

   **Development** (watch mode, uses dev env):

   ```bash
   npm run serve:dev
   ```

   **Production** (build then run; uses prod env):

   ```bash
   npm run prod
   # or: npm run build:prod && npm run serve:prod
   ```

   API: `http://localhost:3000` (or your `PORT`)

## Local PostgreSQL (macOS)

Use this to run Postgres locally so the app can connect with the default `.env.development` (user `postgres`, password `postgres`, database `nest_app_db`).

1. **Install and start PostgreSQL**

   With Homebrew:

   ```bash
   brew install postgresql@16
   brew services start postgresql@16
   ```

   Add the client to your PATH (add to `~/.zshrc` if you use zsh):

   ```bash
   echo 'export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"' >> ~/.zshrc
   source ~/.zshrc
   ```

   (Use `/usr/local/opt/postgresql@16/bin` on Intel Macs.)

2. **Create the `postgres` user and database**

   Homebrew usually creates a superuser with your Mac username. To use the app’s default credentials (`postgres` / `postgres`), create that role and the database:

   ```bash
   # Connect as your Mac user (default superuser)
   psql postgres

   # In psql, run:
   CREATE ROLE postgres WITH LOGIN PASSWORD 'postgres' CREATEDB;
   CREATE DATABASE nest_app_db OWNER postgres;
   \q
   ```

   If you prefer to use your Mac username instead, create only the database and point the app at it:

   ```bash
   createdb nest_app_db
   ```

   Then in `.env.development` set `DB_USERNAME` to your Mac username (e.g. whoami) and `DB_PASSWORD=` (empty) or the password for that user.

3. **Verify**

   ```bash
   psql -U postgres -d nest_app_db -h localhost -c "SELECT 1"
   ```

   If that works, run the app with `npm run serve:dev`; TypeORM will create the tables on startup.

## Migrations

Schema changes are managed with **TypeORM migrations** so you have a history of changes and safe deploys (especially in production where `synchronize` is off).

- **Apply pending migrations** (run after pulling or before starting the app in prod):

  ```bash
  npm run migration:run
  ```

  Uses `.env.development` (or `.env` / `NODE_ENV`) for the DB connection.

- **Generate a new migration** after you change an entity (add/remove columns, etc.):

  ```bash
  npm run migration:generate -- src/migrations/YourMigrationName
  ```

  Compares your entities to the current DB and creates a new file in `src/migrations/`.

- **Revert the last migration** (use with care):

  ```bash
  npm run migration:revert
  ```

Example: the app includes an example migration that adds a `phone` column to `users`. Run `npm run migration:run` once to apply it; the `User` entity already has the `phone` field.

## API

| Method | Path            | Auth   | Description        |
|--------|-----------------|--------|--------------------|
| GET    | /               | No     | App info           |
| GET    | /health         | No     | Health check       |
| POST   | /auth/register  | No     | Register (email, password, optional name) |
| POST   | /auth/login     | No     | Login (email, password) → `access_token` |
| GET    | /users/me       | JWT    | Current user profile |

**Protected routes**: send header `Authorization: Bearer <access_token>`.

### Example: register and get profile

```bash
# Register
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123","name":"Jane"}'

# Login (or use token from register response)
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'

# Get current user (use access_token from login/register)
curl http://localhost:3000/users/me -H "Authorization: Bearer <access_token>"
```

## Scripts

### Build & serve (dev vs prod)

| Script         | Description |
|----------------|-------------|
| `npm run build:dev`  | Build with `NODE_ENV=development` |
| `npm run build:prod` | Build with `NODE_ENV=production` |
| `npm run serve:dev`  | **Dev**: watch mode, loads `.env.development` then `.env` |
| `npm run serve:prod` | **Prod**: run `dist/main.js`, loads `.env.production` then `.env` |
| `npm run prod`       | Build for production, then serve (same as `build:prod` + `serve:prod`) |

### Migrations

| Script                 | Description                          |
|------------------------|--------------------------------------|
| `npm run migration:run`      | Apply pending migrations             |
| `npm run migration:generate -- src/migrations/Name` | Generate migration from entity changes |
| `npm run migration:revert`    | Revert the last migration            |

### Other

- `npm run start:dev` – watch mode (same as `serve:dev` but does not set `NODE_ENV` explicitly)
- `npm run start` – single run
- `npm run start:prod` – run compiled app (expects already built `dist/`)
- `npm run build` – compile to `dist/`
- `npm run test` – unit tests

## Project structure

```
src/
├── app.module.ts
├── main.ts
├── auth/           # Auth module (register, login, JWT)
├── users/          # Users module (entity, service, /users/me)
```
