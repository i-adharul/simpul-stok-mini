# Simpul Stok Mini API Documentation

## Models

_User_

```
- email : string, required, unique, email format
- password : string, required, min length 5
- role : string, default "staff" (isIn: admin, staff)
```

_Product_

```
- name : string, required, unique
- unit : string, required (example: pcs, kg, box)
- stock : integer, default 0, min 0
```

_Movement_

```
- ProductId : integer, required
- UserId : integer, required
- type : string, required (isIn: in, out)
- qty : integer, required, min 1
- note : string, optional
```

## Relationship

- `User` has many `Movement`
- `Product` has many `Movement`
- `Movement` belongs to `User` and `Product`

## Endpoints

List of available endpoints:

- `GET /health`
- `POST /register`
- `POST /login`
- `POST /demo-login` (only when `DEMO_MODE=true`)

Routes below need authentication:

- `GET /products`
- `POST /products` (admin only)
- `POST /products/:id/movements`
- `GET /movements`

&nbsp;

## 0. GET /health

Description:

- Check that the API and the database are up. Used by deploy checks and by the client footer ("Backend: Express").

_Response (200 - OK)_

```json
{
  "status": "ok",
  "backend": "express",
  "database": "ok"
}
```

_Response (503 - Service Unavailable)_

```json
{
  "status": "error",
  "backend": "express",
  "database": "error"
}
```

&nbsp;

## 1. POST /register

Request:

- body:

```json
{
  "email": "string",
  "password": "string"
}
```

_Response (201 - Created)_

```json
{
  "id": "integer",
  "email": "string",
  "role": "staff"
}
```

_Response (400 - Bad Request)_

```json
{ "message": "Email is required" }
OR
{ "message": "Invalid email format" }
OR
{ "message": "Email must be unique" }
OR
{ "message": "Password is required" }
OR
{ "message": "Password must be at least 5 characters" }
```

Note: register always creates a `staff` account. The `role` field in the body is ignored.

&nbsp;

## 2. POST /login

Request:

- body:

```json
{
  "email": "string",
  "password": "string"
}
```

_Response (200 - OK)_

```json
{
  "access_token": "string",
  "email": "string",
  "role": "admin | staff"
}
```

_Response (400 - Bad Request)_

```json
{ "message": "Email is required" }
OR
{ "message": "Password is required" }
```

_Response (401 - Unauthorized)_

```json
{ "message": "Invalid email/password" }
```

&nbsp;

## 2a. POST /demo-login

Description:

- Log in as a seeded demo account with one click, no password. Only exists when `DEMO_MODE=true`; otherwise it answers 404.

Request:

- body:

```json
{
  "role": "admin | staff"
}
```

_Response (200 - OK)_

```json
{
  "access_token": "string",
  "email": "admin@mail.com",
  "role": "admin"
}
```

_Response (400 - Bad Request)_

```json
{ "message": "Role must be admin or staff" }
```

_Response (404 - Not Found)_

```json
{ "message": "Not found" }
```

&nbsp;

## 3. GET /products

Description:

- Get all products, ordered by name (A–Z)

Request:

- headers:

```json
{ "Authorization": "Bearer <access_token>" }
```

- query (optional):

```
search : string → filter by name, case insensitive (example: /products?search=kopi)
```

_Response (200 - OK)_

```json
[
  {
    "id": 1,
    "name": "Gula Aren",
    "unit": "kg",
    "stock": 25,
    "createdAt": "2026-12-01T00:00:00.000Z",
    "updatedAt": "2026-12-01T00:00:00.000Z"
  },
  ...
]
```

&nbsp;

## 4. POST /products

Description:

- Add a new product. **Admin only.** Stock starts at 0; it only changes through movements.

Request:

- headers:

```json
{ "Authorization": "Bearer <access_token>" }
```

- body:

```json
{
  "name": "string",
  "unit": "string"
}
```

_Response (201 - Created)_

```json
{
  "id": 11,
  "name": "Teh Melati",
  "unit": "box",
  "stock": 0,
  "createdAt": "2026-12-01T00:00:00.000Z",
  "updatedAt": "2026-12-01T00:00:00.000Z"
}
```

_Response (400 - Bad Request)_

```json
{ "message": "Name is required" }
OR
{ "message": "Name must be unique" }
OR
{ "message": "Unit is required" }
```

_Response (403 - Forbidden)_

```json
{ "message": "You are not authorized" }
```

&nbsp;

## 5. POST /products/:id/movements

Description:

- Record stock in or stock out for one product. Runs in **one database transaction**: lock the product row, check stock, create the movement, update the stock. If any step fails, nothing is saved.

Request:

- headers:

```json
{ "Authorization": "Bearer <access_token>" }
```

- params:

```json
{ "id": "integer (required)" }
```

- body:

```json
{
  "type": "in | out",
  "qty": "integer",
  "note": "string (optional)"
}
```

_Response (201 - Created)_

```json
{
  "movement": {
    "id": 1,
    "ProductId": 1,
    "UserId": 2,
    "type": "out",
    "qty": 5,
    "note": "Order cafe",
    "createdAt": "2026-12-01T00:00:00.000Z",
    "updatedAt": "2026-12-01T00:00:00.000Z"
  },
  "product": {
    "id": 1,
    "name": "Gula Aren",
    "unit": "kg",
    "stock": 20
  }
}
```

_Response (400 - Bad Request)_

```json
{ "message": "Type must be in or out" }
OR
{ "message": "Qty must be at least 1" }
OR
{ "message": "Insufficient stock" }
```

_Response (404 - Not Found)_

```json
{ "message": "Product not found" }
```

&nbsp;

## 6. GET /movements

Description:

- Get all movements, newest first, including the product name and user email

Request:

- headers:

```json
{ "Authorization": "Bearer <access_token>" }
```

_Response (200 - OK)_

```json
[
  {
    "id": 1,
    "type": "out",
    "qty": 5,
    "note": "Order cafe",
    "createdAt": "2026-12-01T00:00:00.000Z",
    "Product": { "id": 1, "name": "Gula Aren", "unit": "kg" },
    "User": { "id": 2, "email": "staff@mail.com" }
  },
  ...
]
```

&nbsp;

## Global Error

_Response (401 - Unauthorized)_

```json
{ "message": "Invalid token" }
```

_Response (500 - Internal Server Error)_

```json
{ "message": "Internal server error" }
```
