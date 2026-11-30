# Simpul Stok Mini

A small single-warehouse inventory app where **stock can never go below zero**, even when two people take stock out at the same time.

Live demo: **https://stok.adharul.my.id** (one click, no sign-up). API health: https://stok-api.adharul.my.id/health

| Landing page | Products (admin) | Products on a phone (staff) |
| --- | --- | --- |
| ![Landing page](docs/screenshots/landing-desktop.png) | ![Products page as admin](docs/screenshots/products-desktop.png) | <img src="docs/screenshots/products-phone.png" alt="Products page on a phone as staff" width="220"> |

## What this proves

- **Data integrity under concurrency**: every stock change is one database transaction that locks the product row (`SELECT ... FOR UPDATE`), checks the quantity, writes the movement, and updates the stock, or does none of it. A test fires parallel requests and checks the stock never goes negative.
- **Roles and permissions**: Admin adds products, Staff records stock in and out (403 otherwise), and the role badge and switch make the difference visible in seconds.
- **A complete small full-stack app**: REST API (Express, Sequelize, PostgreSQL), React SPA (Redux Toolkit, Tailwind, daisyUI), Jest + Supertest tests, CI on GitHub Actions.
- **Built for visitors**: landing page, one-click demo login, a "Coba ini" guide card, phone layout, and a daily demo reset.

## Where to look in the code

| File | Why |
| ---- | --- |
| [server/controllers/MovementController.js](server/controllers/MovementController.js) | The transaction with the row lock: the heart of the project |
| [server/__tests__/movement.test.js](server/__tests__/movement.test.js) | Tests for stock in/out, the "Insufficient stock" rule, and parallel requests |
| [server/middlewares/authentication.js](server/middlewares/authentication.js) and [server/middlewares/authorization.js](server/middlewares/authorization.js) | JWT check (loads the user from the database) and the admin-only rule |
| [server/routes/index.js](server/routes/index.js) | All 8 routes in one place |
| [client/src/components/MovementModal.jsx](client/src/components/MovementModal.jsx) | The stock in/out form and how the server's answer is shown |

## How it works

```mermaid
flowchart LR
  Browser[React client] -->|REST + JWT| API[Express API]
  API -->|Sequelize, transaction + row lock| DB[(PostgreSQL)]
```

```
User 1 ─── * Movement * ─── 1 Product
```

- **User**: email, password (hashed), role (`admin` | `staff`)
- **Product**: name, unit, stock (never below 0)
- **Movement**: ProductId, UserId, type (`in` | `out`), qty, note

## Stack

| Part | Tools |
| ---- | ----- |
| Server | Node.js, Express, Sequelize, PostgreSQL, bcryptjs, jsonwebtoken |
| Client | React (Vite), React Router, Redux Toolkit, Axios, Tailwind CSS, daisyUI, SweetAlert2 |
| Tests and CI | Jest, Supertest, GitHub Actions |

API contract: [api_doc.md](api_doc.md). Product plan and stories: [docs/PRD.md](docs/PRD.md).

## Demo accounts

| Role | Email | Password |
| ---- | ----- | -------- |
| Admin | `admin@mail.com` | `admin123` |
| Staff | `staff@mail.com` | `staff123` |

The login page also has one-click buttons for both.

## Run locally

Requires Node.js 20+ and PostgreSQL.

```bash
# databases
createdb simpul_stok_mini_dev
createdb simpul_stok_mini_test

# server (http://localhost:3000)
cd server
cp .env.example .env          # set DATABASE_URL, DATABASE_URL_TEST, JWT_SECRET, DEMO_MODE=true
npm install
npx sequelize-cli db:migrate
npm run reset:demo            # seed the demo data
npm run dev

# client (http://localhost:5173)
cd ../client
cp .env.example .env          # VITE_API_URL=http://localhost:3000, VITE_THEME=express
npm install
npm run dev
```

## Tests

```bash
cd server
NODE_ENV=test npx sequelize-cli db:migrate
npm test
```

CI runs the same tests with a PostgreSQL service, and builds the client, on every pull request.

## Production

- **Client**: Vercel, built from `client/` with `VITE_API_URL` and `VITE_THEME=express`. `client/vercel.json` sends every route to `index.html`, so a refresh on `/products` works.
- **Server**: one shared EC2 instance. nginx is the only entry (HTTPS with Let's Encrypt via certbot); the app port is not public. pm2 keeps the Express app running and restarts it after a reboot.
- **Database**: PostgreSQL on Neon. The production config turns on SSL (Neon accepts encrypted connections only) and turns off SQL logging.

## Operations

### Daily demo reset

The demo database is restored every day at 03:00 WIB, whatever the last visitor did. The reset runs the seeder, which empties the tables, restarts the ids, and inserts the demo data again (2 users, 10 products, 20 movements, stock computed from the movements). It can be run any number of times: sequelize-cli does not record seeders by default.

```bash
cd server
npm run reset:demo
```

On the server, one crontab line (`crontab -e`). Cron uses the server clock, which is UTC on EC2, so 03:00 WIB is 20:00 UTC:

```
0 20 * * * cd /srv/simpul-stok-mini/server && NODE_ENV=production /usr/bin/npm run reset:demo >> /home/ubuntu/logs/simpul-stok-mini-reset.log 2>&1
```

This is the line used on the live server. Adjust the paths to your own checkout and create the log folder first (`mkdir -p /home/ubuntu/logs`). If Node.js was installed with nvm, cron does not see it: use the full path from `which npm`. `sequelize-cli` is a dev dependency, so install the server with `npm ci` (not `--omit=dev`).
