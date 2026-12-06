# AliWatch — Backend

Luxury men's watch store. This repository is the **backend**: a REST API for the React SPA ([AliWatch-temp](https://github.com/omadhalim/AliWatch-temp)) and a server-rendered admin panel.

AliWatch continues the architecture of my earlier project **Burak** (restaurant), rebuilt for watches.

## Stack

| | |
|---|---|
| Runtime | Node.js, TypeScript |
| Web | Express 4 |
| Database | MongoDB Atlas, Mongoose 6 |
| Admin panel | EJS (server-side rendering), express-session |
| Auth (SPA) | JWT in an `accessToken` cookie, bcrypt passwords |
| Uploads | Multer (`uploads/products`, `uploads/members`) |

## Structure

```
src/
  server.ts            connect MongoDB, start server
  app.ts               middleware, sessions, views, routers
  router.ts            REST API for the SPA
  router-admin.ts      admin panel (/admin)
  controllers/         request → service → response
  models/*.service.ts  business logic and queries
  schema/              Mongoose schemas
  libs/                enums, types, errors, uploader
  views/               EJS admin pages
```

## Business rules

- Delivery is **free for orders of $10,000 or more**, otherwise **$100**.
- Order prices are always taken from the database, never from the client.
- Stock (`productLeftCount`) decreases when an order is placed.
- Order status moves only forward: `PAUSE → PROCESS → FINISH` (or `PAUSE → DELETE`).

## Run locally

```bash
npm install
npm run start:dev
```

Create a `.env` file:

```
PORT=3004
MONGO_URL="mongodb+srv://<user>:<password>@<cluster>/AliWatch"
SESSION_SECRET=<random string>
SECRET_TOKEN=<random string>
```

Admin panel: http://localhost:3004/admin
