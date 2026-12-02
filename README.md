# 🐝 EventHive — Event Booking API

A RESTful backend for an event management and ticket booking platform. Organizers create and manage events; attendees (and organizers, for other people's events) book and cancel tickets. Built with **Node.js, Express, TypeScript and PostgreSQL** using a modular architecture, JWT authentication, role-based access control and centralized error handling.

---

## 🔗 Links

|                     |                                                                          |
| ------------------- | ------------------------------------------------------------------------ |
| **Live API**        | https://event-hive-rayhan-64e4.vercel.app                                |
| **Interview Video** | https://drive.google.com/drive/folders/1I-L2jMHUwm5TJZ6VG4vOL4cXn_kKZg3e |

> Base URL for all endpoints: `https://event-hive-rayhan-64e4.vercel.app/api/v1`

---

## 🛠 Tech Stack

| Layer            | Technology                      |
| ---------------- | ------------------------------- |
| Runtime          | Node.js                         |
| Framework        | Express.js                      |
| Language         | TypeScript (strict mode)        |
| Database         | PostgreSQL (`pg`)               |
| Validation       | Zod                             |
| Authentication   | JSON Web Token (`jsonwebtoken`) |
| Password Hashing | `bcryptjs`                      |

---

## 📁 Project Structure

```
event-hive/
├── src/
│   ├── config/
│   │   ├── db.ts                   # PostgreSQL pool + table creation
│   │   └── env.ts                  # Environment variables
│   ├── middleware/
│   │   ├── auth.middleware.ts      # JWT verification + role check
│   │   └── error.middleware.ts     # Centralized error handling
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.route.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.validation.ts
│   │   ├── booking/
│   │   │   ├── booking.controller.ts
│   │   │   ├── booking.route.ts
│   │   │   ├── booking.service.ts
│   │   │   └── booking.validation.ts
│   │   └── event/
│   │       ├── event.controller.ts
│   │       ├── event.route.ts
│   │       ├── event.service.ts
│   │       └── event.validation.ts
│   ├── types/
│   │   ├── common.ts               # TRole, TJwtPayload
│   │   └── express.d.ts            # Adds req.user to Express Request
│   ├── utils/
│   │   ├── apiResponse.ts          # Reusable response sender
│   │   ├── appError.ts             # Custom AppError class
│   │   └── jwtHelpers.ts           # generateToken / verifyToken
│   ├── app.ts                      # Express app, routes, error handler
│   └── server.ts                   # Connects DB, starts server
├── .env                            # Local environment variables (not committed)
├── .env.example                    # Environment variable template
├── .gitignore
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or later
- PostgreSQL 14 or later (local install or a hosted database such as Neon or Supabase)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/your-username/eventhive-api.git
cd eventhive-api

# 2. Install dependencies
npm install

# 3. Create your environment file
cp .env.example .env
# then edit .env with your own values

# 4. Start the development server
npm run dev
```

The tables (`users`, `events`, `bookings`) and their `updated_at` triggers are created automatically when the server starts.

### Scripts

| Command         | Description                                   |
| --------------- | --------------------------------------------- |
| `npm run dev`   | Start the development server with auto-reload |
| `npm run build` | Compile TypeScript to JavaScript              |
| `npm start`     | Run the compiled production build             |

---

## 🔐 Environment Variables

Create a `.env` file in the project root (see `.env.example`):

```env
PORT=5000
DATABASE_URL=postgresql://username:password@localhost:5432/eventhive
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
```

| Variable         | Description                        |
| ---------------- | ---------------------------------- |
| `PORT`           | Port the server listens on         |
| `DATABASE_URL`   | PostgreSQL connection string       |
| `JWT_SECRET`     | Secret key used to sign JWT tokens |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d`, `24h`   |

---

## 🗄 Database Schema

### `users`

| Column       | Type         | Notes                               |
| ------------ | ------------ | ----------------------------------- |
| `id`         | SERIAL       | Primary key                         |
| `name`       | VARCHAR(255) | Required                            |
| `email`      | VARCHAR(255) | Required, unique                    |
| `password`   | VARCHAR(255) | bcrypt hash, never returned         |
| `role`       | VARCHAR(20)  | `attendee` (default) or `organizer` |
| `created_at` | TIMESTAMPTZ  | Default `NOW()`                     |
| `updated_at` | TIMESTAMPTZ  | Updated by trigger                  |

### `events`

| Column            | Type           | Notes                       |
| ----------------- | -------------- | --------------------------- |
| `id`              | SERIAL         | Primary key                 |
| `title`           | VARCHAR(255)   | Required                    |
| `description`     | TEXT           | Required                    |
| `category`        | VARCHAR(50)    | Required                    |
| `date`            | TIMESTAMPTZ    | Event date and time         |
| `location`        | VARCHAR(255)   | Required                    |
| `total_seats`     | INTEGER        | Greater than 0              |
| `available_seats` | INTEGER        | Between 0 and `total_seats` |
| `price`           | NUMERIC(10, 2) | 0 or more                   |
| `organizer_id`    | INTEGER        | References `users(id)`      |
| `created_at`      | TIMESTAMPTZ    | Default `NOW()`             |
| `updated_at`      | TIMESTAMPTZ    | Updated by trigger          |

### `bookings`

| Column           | Type           | Notes                                       |
| ---------------- | -------------- | ------------------------------------------- |
| `id`             | SERIAL         | Primary key                                 |
| `event_id`       | INTEGER        | References `events(id)` `ON DELETE CASCADE` |
| `attendee_id`    | INTEGER        | References `users(id)`                      |
| `tickets_booked` | INTEGER        | Greater than 0                              |
| `total_price`    | NUMERIC(10, 2) | `price × tickets_booked` at booking time    |
| `status`         | VARCHAR(20)    | `confirmed` (default) or `cancelled`        |
| `created_at`     | TIMESTAMPTZ    | Default `NOW()`                             |
| `updated_at`     | TIMESTAMPTZ    | Updated by trigger                          |

## 🌐 API Endpoints

| #   | Method   | Endpoint                      | Access                  |
| --- | -------- | ----------------------------- | ----------------------- |
| 1   | `POST`   | `/api/v1/auth/signup`         | Public                  |
| 2   | `POST`   | `/api/v1/auth/login`          | Public                  |
| 3   | `POST`   | `/api/v1/events`              | Organizer               |
| 4   | `GET`    | `/api/v1/events`              | Public                  |
| 5   | `GET`    | `/api/v1/events/:id`          | Public                  |
| 6   | `PATCH`  | `/api/v1/events/:id`          | Event owner (organizer) |
| 7   | `DELETE` | `/api/v1/events/:id`          | Event owner (organizer) |
| 8   | `POST`   | `/api/v1/bookings`            | Attendee or organizer   |
| 9   | `GET`    | `/api/v1/bookings`            | Any authenticated user  |
| 10  | `PATCH`  | `/api/v1/bookings/:id/cancel` | Booking owner           |

---
