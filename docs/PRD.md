# PRD: Simpul Stok Mini

|         |                                         |
| ------- | --------------------------------------- |
| Product | Simpul Stok Mini                        |
| Version | 1.0 (26 Nov 2026)                       |
| Author  | @i-adharul                              |
| Status  | Draft for build                         |
| Sibling | `simpul-stok-dotnet` (same product and API, built with ASP.NET Core) |

This document answers **what is built, for whom, and why**. The request and response contract is in [`api_doc.md`](../api_doc.md).

## 1. Summary

A small inventory app for **one warehouse**: a product list, stock in, stock out, and a movement history. It is deliberately small (about 8 routes, 3 tables) so that every line can be read and explained.

Example user: a coffee shop with one storeroom. The owner adds products; baristas record what comes in and what goes out.

## 2. Problem

- Stock is written in a notebook or a spreadsheet, so the number is often wrong.
- Two people take the last items at the same moment and the record goes below zero.
- Nobody can tell who changed a number, or when.

**Honest note:** this is a portfolio project. The problem is a realistic example, not a validated market need.

## 3. What the project proves

| # | Ability | Where it shows |
| - | ------- | -------------- |
| G1 | **Data integrity**: stock never goes below zero, even when two requests arrive at the same time | `POST /products/:id/movements` runs in one transaction with a row lock; a test proves a rejected stock-out changes nothing |
| G2 | **Authorization by role**: Admin and Staff see and do different things, enforced on the server | `POST /products` answers 403 for Staff; the button is also hidden in the UI |
| G3 | **A complete, small full-stack app**: REST API, React SPA, tests, deploy | Live demo, README, test run |

## 4. Who uses it

### 4.1 Product roles

| Role | Can do |
| ---- | ------ |
| Admin | Everything Staff can do, plus add products |
| Staff | See products, record stock in and out, see history |

### 4.2 Project visitors (the primary audience)

The app is judged by people who open it for the first time, often on a phone, with little time. The design serves them first.

| Visitor | Time they give | What they need |
| ------- | -------------- | -------------- |
| **Non-technical visitor** | 30–60 seconds | Understand what the app does and see it work, **without typing a password or reading code** |
| **Technical reviewer** | 5–10 minutes | See the main idea work, then find the important code fast |

## 5. Visitor experience (requirements)

These are product requirements, not polish. They are built before deploy.

| ID | Requirement |
| -- | ----------- |
| VX-01 | **One-click demo login.** The login page shows two buttons: "Masuk sebagai Admin" and "Masuk sebagai Staff". No password needed. Normal login is still there below |
| VX-02 | **"Coba ini" guide card** on the home page with 3 short tasks that show the point of the app: (1) take out 999 of a product → see it rejected with "Stok tidak cukup"; (2) take out 2 → the number drops at once; (3) open Riwayat → see who did it. The card can be closed |
| VX-03 | **Role is always visible**: a badge in the navbar ("Admin" / "Staff") and a one-click "Ganti ke Staff/Admin" switch, so the visitor can see the permission difference in seconds |
| VX-04 | **Demo data looks real**: 10 products with believable names, a few low-stock items, and 15+ past movements by both users |
| VX-05 | **Daily demo reset** at 03:00 WIB, so the demo is clean whatever the last visitor did |
| VX-06 | **Works on a phone**: every page usable at 375 px width |
| VX-07 | **README for both visitors**: first screen has a one-line pitch, the demo link, a screenshot or GIF, and "What this proves". A "Where to look in the code" section links the 3–4 key files |
| VX-08 | **No dead ends**: every error is shown in plain Indonesian; empty states explain what to do |
| VX-09 | **Landing page** at `/` for visitors who are not logged in: what the app is, the problem, features, how it works, one-click demo buttons, a dark "Di balik layar" section for technical reviewers (stack, diagram, GitHub link), FAQ. Screens and sections in [`screens.md`](screens.md) |

## 6. Functional requirements

| ID | As a | I want to | Priority |
| -- | ---- | --------- | -------- |
| FR-01 | Visitor | Register a Staff account and log in with email and password | P0 |
| FR-02 | Visitor | Log in as the demo Admin or demo Staff with one click | P0 |
| FR-03 | User | See all products, sorted by name, and search by name | P0 |
| FR-04 | User | See at a glance which products are low (stock ≤ 5) | P0 |
| FR-05 | Admin | Add a product (name, unit). Stock starts at 0 | P0 |
| FR-06 | User | Record stock in or stock out with a quantity and an optional note | P0 |
| FR-07 | User | Be stopped when stock out is larger than current stock, with nothing saved | P0 |
| FR-08 | User | See the movement history, newest first, with product, user, type, quantity, note, time | P0 |
| FR-09 | Operator | Check that the API and database are up (`GET /health`) | P0 |

## 7. API surface

Eight routes. Details in [`api_doc.md`](../api_doc.md).

| Method | Path | Auth |
| ------ | ---- | ---- |
| GET | `/health` | public |
| POST | `/register` | public |
| POST | `/login` | public |
| POST | `/demo-login` | public, only when `DEMO_MODE=true` |
| GET | `/products` | user |
| POST | `/products` | admin |
| POST | `/products/:id/movements` | user |
| GET | `/movements` | user |

## 8. Non-functional requirements

| Item | Decision |
| ---- | -------- |
| Size budget | ≤ 40 source files, ≤ 2,000 lines of hand-written code (excluding tests, lockfiles, and files generated by sequelize-cli: models/index.js and migrations), ≤ 8 routes. A feature that breaks the budget is cut, not squeezed in |
| Integrity | Stock check, movement insert, and stock update happen in one transaction with `SELECT ... FOR UPDATE`; the `stock` column also has a `CHECK (stock >= 0)` constraint |
| Security | Passwords hashed with bcrypt; JWT secret in env; `.env` never committed; demo login returns 404 when `DEMO_MODE` is off |
| Language | UI in Indonesian; code, commits, README, and docs in English |
| Time | Stored in UTC, shown in WIB |
| Tests | Jest + Supertest against a real Postgres test database |

## 9. Scope

**Built**: everything in sections 5 to 7.

**Deliberately not built** (to keep the project small and explainable): multiple warehouses, transfers, edit or delete product, edit or delete movements (history is never changed), prices, suppliers, pagination, idempotency keys, multi-tenant, Redis, email.

## 10. Build plan

Work follows GitHub flow. One story = one short-lived branch (for example `e3-01-stock-movement`) and one pull request, merged with *Squash and merge* after CI passes. Commits use Conventional Commits (`feat: add login endpoint`, `test: ...`, `fix: ...`).

| ID | Story | Size |
| -- | ----- | ---- |
| E0-01 | Repo, server skeleton (`app.js`, `bin/www.js`), env template, `GET /health` | S |
| E0-02 | Models and migrations: User, Product (with `CHECK stock >= 0`), Movement | M |
| E0-03 | Seeders: demo Admin, demo Staff, 10 products, 15 past movements | S |
| E0-04 | Error handler middleware | S |
| E0-05 | Client skeleton: Vite, router, Tailwind + daisyUI with the red theme (`VITE_THEME`), axios instance, layout | S |
| E0-06 | CI: GitHub Actions runs the server tests on every pull request | S |
| E1-01 | `POST /register` and `POST /login` + tests | M |
| E1-02 | Authentication middleware + test | S |
| E1-03 | Login and Register pages, logout, route guard | M |
| E1-04 | `POST /demo-login` + demo buttons on the login page (VX-01) | S |
| E2-01 | `GET /products` with search + tests | S |
| E2-02 | Home page: product cards, low-stock badge, search (Redux) | M |
| E2-03 | `POST /products` (admin only) + tests | S |
| E2-04 | Add Product modal (admin only), role badge and switch (VX-03) | M |
| E3-01 | `POST /products/:id/movements` with transaction and row lock + tests (including "rejected stock-out changes nothing") | M |
| E3-02 | Movement modal on each product card | M |
| E4-01 | `GET /movements` + test | S |
| E4-02 | History page | S |
| E5-01 | "Coba ini" guide card (VX-02), empty and error states (VX-08), phone check (VX-06) | M |
| E5-02 | Demo reset script and daily cron (VX-05) | S |
| E5-03 | Landing page S00 (`/`), logged-in users go to `/products` (VX-09) | M |
| E5-04 | Small UI fixes: the login and register logo links back to the landing page | S |
| E6-01 | Deploy: Neon database, EC2 with pm2 and nginx | M |
| E6-02 | README final: pitch, demo link, GIF, "What this proves", "Where to look in the code" (VX-07) | S |

## 11. Assumptions and dependencies

- Neon (managed Postgres) free plan for the database; AWS EC2 for the API and the static client. Free-tier limits change; check the official pages before deploy.

## 12. Glossary

| Term | Meaning |
| ---- | ------- |
| Movement | One stock change: `in` (stock comes in) or `out` (stock goes out) |
| Low stock | Stock of 5 or less |
| Demo mode | `DEMO_MODE=true`: demo login is on and the data is reset daily |
