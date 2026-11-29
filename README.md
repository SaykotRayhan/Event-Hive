# 🐝 EventHive — Event Booking API

A RESTful backend for an event management and ticket booking platform. Organizers create and manage events; attendees (and organizers, for other people's events) book and cancel tickets. Built with **Node.js, Express, TypeScript and PostgreSQL** using a modular architecture, JWT authentication, role-based access control and centralized error handling.

---

## 🔗 Links

|                     |                                                    |
| ------------------- | -------------------------------------------------- |
| **Live API**        | https://eventhive-api.example.com                  |
| **Interview Video** | https://drive.google.com/your-interview-video-link |

> Base URL for all endpoints: `https://eventhive-api.example.com/api/v1`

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

---

## 📦 Response Format

### Success

```json
{
  "success": true,
  "message": "Operation description",
  "data": {}
}
```

### Validation Error

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [{ "field": "tickets_booked", "message": "Must be at least 1" }]
}
```

### Business-Rule Error

```json
{
  "success": false,
  "message": "Insufficient available seats for this event"
}
```

Stack traces and raw database errors are never exposed.

---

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

### 🔹 Auth Module

#### 1. Register User

`POST /api/v1/auth/signup` · **Public**

`role` is optional and defaults to `attendee`. Only `attendee` and `organizer` are accepted.

**Request Body**

```json
{
  "name": "Sarah Connor",
  "email": "sarah@eventhive.com",
  "password": "securePassword123",
  "role": "organizer"
}
```

**Success Response — `201 Created`**

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "Sarah Connor",
    "email": "sarah@eventhive.com",
    "role": "organizer",
    "created_at": "2026-11-15T09:00:00.000Z",
    "updated_at": "2026-11-15T09:00:00.000Z"
  }
}
```

**Errors:** `400` validation failure · `409` email already registered

---

#### 2. Login

`POST /api/v1/auth/login` · **Public**

**Request Body**

```json
{
  "email": "sarah@eventhive.com",
  "password": "securePassword123"
}
```

**Success Response — `200 OK`**

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com",
      "role": "organizer"
    }
  }
}
```

**Errors:** `400` validation failure · `401` invalid email or password (same message for both)

---

### 🔹 Events Module

#### 3. Create Event

`POST /api/v1/events` · **Organizer only**

**Headers:** `Authorization: Bearer <JWT_TOKEN>`

`organizer_id` is taken from the token, never from the body. `available_seats` starts equal to `total_seats`.

**Request Body**

```json
{
  "title": "TypeScript Advanced Architecture",
  "description": "Deep dive into enterprise TS patterns and modular design.",
  "category": "tech",
  "date": "2026-12-10T10:00:00.000Z",
  "location": "Dhaka Tech Hub",
  "total_seats": 50,
  "price": 1500.0
}
```

**Success Response — `201 Created`**

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Errors:** `400` validation failure · `401` missing/invalid token · `403` caller is not an organizer

---

#### 4. Get All Events

`GET /api/v1/events` · **Public**

**Query Parameters**

| Param    | Required | Description                                                |
| -------- | -------- | ---------------------------------------------------------- |
| `search` | No       | Case-insensitive partial match on `title` or `description` |

Results are ordered by `created_at`, newest first. Example: `GET /api/v1/events?search=TypeScript`

**Success Response — `200 OK`**

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "TypeScript Advanced Architecture",
      "description": "Deep dive into enterprise TS patterns and modular design.",
      "category": "tech",
      "date": "2026-12-10T10:00:00.000Z",
      "location": "Dhaka Tech Hub",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-11-15T10:30:00.000Z",
      "updated_at": "2026-11-15T10:30:00.000Z"
    }
  ]
}
```

No matches return `200` with `"data": []`.

---

#### 5. Get Single Event

`GET /api/v1/events/:id` · **Public**

**Success Response — `200 OK`**

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Advanced Architecture",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "Sarah Connor",
      "email": "sarah@eventhive.com"
    },
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T10:30:00.000Z"
  }
}
```

**Errors:** `400` invalid id · `404` event not found

---

#### 6. Update Event

`PATCH /api/v1/events/:id` · **Organizer who created the event**

**Headers:** `Authorization: Bearer <JWT_TOKEN>`

Updatable fields: `title`, `description`, `category`, `date`, `location`, `total_seats`, `price`. At least one is required, and only the fields sent are changed.

**Seat adjustment:** when `total_seats` changes, `available_seats = new total_seats − confirmed tickets sold`. If the new total is lower than the tickets already sold, the request is rejected with `400`. Changing `price` affects only future bookings.

**Request Body**

```json
{
  "title": "TypeScript Masterclass",
  "total_seats": 60
}
```

**Success Response — `200 OK`** (assuming no tickets sold yet)

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Masterclass",
    "description": "Deep dive into enterprise TS patterns and modular design.",
    "category": "tech",
    "date": "2026-12-10T10:00:00.000Z",
    "location": "Dhaka Tech Hub",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-11-15T10:30:00.000Z",
    "updated_at": "2026-11-15T11:00:00.000Z"
  }
}
```

**Errors:** `400` validation failure / empty body / `total_seats` below tickets sold · `401` · `403` not the owner · `404` event not found

---

#### 7. Delete Event

`DELETE /api/v1/events/:id` · **Organizer who created the event**

**Headers:** `Authorization: Bearer <JWT_TOKEN>`

Deletion is blocked if the event has any `confirmed` bookings. Otherwise the event is deleted, and its cancelled bookings are removed with it (cascade).

**Success Response — `200 OK`**

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

**Errors:** `400` event has confirmed bookings · `401` · `403` not the owner · `404` event not found

---

### 🔹 Bookings Module

#### 8. Book Tickets

`POST /api/v1/bookings` · **Attendee or organizer**

**Headers:** `Authorization: Bearer <JWT_TOKEN>`

**Request Body**

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

**Business Rules**

1. Event must exist → otherwise `404`
2. Organizers cannot book their own event → `403`
3. Event date must not have passed → otherwise `400`
4. Enough seats must be available → otherwise `400`
5. `total_price = event.price × tickets_booked`
6. Seats are decremented and the booking is saved as `confirmed`

**Success Response — `201 Created`**

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}
```

**Errors:** `400` validation failure / insufficient seats / event already passed · `401` · `403` organizer booking own event · `404` event not found

---

#### 9. Get My Bookings

`GET /api/v1/bookings` · **Any authenticated user**

**Headers:** `Authorization: Bearer <JWT_TOKEN>`

Returns only the logged-in user's bookings, newest first.

**Success Response — `200 OK`**

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]
}
```

No bookings return `200` with `"data": []`.

**Errors:** `401` missing/invalid token

---

#### 10. Cancel Booking

`PATCH /api/v1/bookings/:id/cancel` · **Booking owner**

**Headers:** `Authorization: Bearer <JWT_TOKEN>`

**Business Rules**

1. Booking must exist → otherwise `404`; must belong to the caller → otherwise `403`
2. Booking must not already be cancelled → otherwise `409`
3. Event date must not have passed → otherwise `400`
4. Status becomes `cancelled` and the tickets are returned to the event's `available_seats`

**Success Response — `200 OK`**

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T12:00:00.000Z"
  }
}
```

**Errors:** `400` invalid id / event already passed · `401` · `403` booking belongs to another user · `404` booking not found · `409` already cancelled
