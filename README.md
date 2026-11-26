# Simpul Stok Mini

A small inventory app for a single warehouse: products, stock in and stock out, and a full movement history.

The project exists to show one thing done properly: **stock can never go below zero**. Every stock change is a database transaction that locks the product row, checks the quantity, writes the movement and updates the stock together, or does none of it.

## Status

In development. The product plan and the story list are in [docs/PRD.md](docs/PRD.md).

- [ ] E0 Setup
- [ ] E1 Authentication and demo login
- [ ] E2 Products
- [ ] E3 Stock in and stock out (transaction)
- [ ] E4 Movement history
- [ ] E5 Visitor experience and demo reset
- [ ] E6 Deploy

Demo: _not deployed yet_

## Features

- One-click demo login as Admin or Staff, no password needed.
- Register and login with JWT. New accounts are `staff`; the seeded account is `admin`.
- Product list with search by name.
- Admins can add products. Staff cannot (403).
- Any logged-in user can record stock in or stock out. Stock out larger than the current stock is rejected (400) and nothing is saved.
- Movement history: who changed which product, by how much, and when.

## Stack

| Part | Tools |
|---|---|
| Server | Node.js, Express, Sequelize, PostgreSQL (Neon), bcryptjs, jsonwebtoken |
| Client | React (Vite), React Router, Redux Toolkit, Axios, Tailwind CSS, daisyUI, SweetAlert2 |
| Testing | Jest, Supertest |
| Deploy | AWS EC2, nginx, pm2 |

## Data model

```
User 1 ─── * Movement * ─── 1 Product
```

- **User**: email, password (hashed), role (`admin` | `staff`)
- **Product**: name, unit, stock (never below 0)
- **Movement**: ProductId, UserId, type (`in` | `out`), qty, note

## Repository layout

```
server/    Express REST API
client/    React client
docs/      PRD.md (product plan and stories)
data/      products.json, movements.json (seed data)
api_doc.md API documentation
```

## Run locally

Requires Node.js 20+ and PostgreSQL.

```bash
# server
cd server
cp .env.example .env          # fill JWT_SECRET and database settings
npm install
npx sequelize db:create
npx sequelize db:migrate
npx sequelize db:seed:all
npm run dev                   # http://localhost:3000

# client
cd client
npm install
npm run dev                   # http://localhost:5173
```

Demo account after seeding: `admin@mail.com` / `admin123`.

## Tests

```bash
cd server
npx sequelize --env test db:create
npx sequelize --env test db:migrate
npm test
```

## API

See [api_doc.md](api_doc.md).

## Operations

### Daily demo reset

The demo database is restored every day at 03:00 WIB, whatever the last visitor did. The reset runs the seeder, which empties the tables, restarts the ids, and inserts the demo data again (2 users, 10 products, 20 movements, stock computed from the movements). It can be run any number of times: sequelize-cli does not record seeders by default.

```bash
cd server
npm run reset:demo
```

On the server, one crontab line (`crontab -e`). Cron uses the server clock, which is UTC on EC2, so 03:00 WIB is 20:00 UTC:

```
0 20 * * * cd /home/ubuntu/simpul-stok-mini/server && NODE_ENV=production npm run reset:demo >> /home/ubuntu/logs/simpul-stok-mini-reset.log 2>&1
```

Adjust the paths to the real checkout and create the log folder first (`mkdir -p /home/ubuntu/logs`). If Node.js was installed with nvm, cron does not see it: use the full path from `which npm`. `sequelize-cli` is a dev dependency, so install the server with `npm ci` (not `--omit=dev`).

