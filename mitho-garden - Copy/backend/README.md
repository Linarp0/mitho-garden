# Mitho Garden — Backend API

Node.js / Express / MongoDB backend for the **Mitho Garden** restaurant menu ordering system.

## Setup

```bash
cd backend
npm install
cp .env.example .env   # then fill in your Mongo URI, JWT secret, email credentials
npm run seed            # creates the admin account + sample menu items
npm run dev              # starts the server with nodemon on http://localhost:5000
```

## Default admin login (after `npm run seed`)

- Email: `admin@mithogarden.com`
- Password: `MithoAdmin@123`

(Change these in your `.env` file with `ADMIN_EMAIL` / `ADMIN_PASSWORD` before seeding, or update them afterwards from the Admin → Profile page.)

## Key API routes

| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Customer sign up (sends OTP) |
| POST | `/api/auth/login` | Login (customer or admin) |
| GET  | `/api/auth/me` | Current logged-in user |
| POST | `/api/otp/verify` | Verify signup OTP |
| GET  | `/api/menu` | Public menu listing (supports `?category=` & `?search=`) |
| POST | `/api/menu` | Admin: add menu item (multipart, field `image`) |
| PUT  | `/api/menu/:id` | Admin: update menu item |
| PATCH| `/api/menu/:id/toggle` | Admin: toggle item availability |
| DELETE | `/api/menu/:id` | Admin: delete menu item |
| POST | `/api/orders` | Customer: place an order |
| GET  | `/api/orders/my-orders` | Customer: order history |
| GET  | `/api/orders` | Admin: all orders (`?status=`) |
| PATCH| `/api/orders/:id/status` | Admin: update order status |
| PATCH| `/api/orders/:id/cancel` | Customer: cancel a pending order |
| GET  | `/api/orders/stats` | Admin: dashboard stats |
| POST | `/api/esewa/initiate` / `/verify` | eSewa (UAT sandbox) payment flow |
| POST | `/api/contact` | Contact form → emails admin + confirms to customer |
| GET/POST | `/api/chat/*` | Simple customer ⇄ admin support chat (Socket.IO) |

## Notes for your defense / demo

- Passwords are hashed with **bcrypt**; sessions are stateless **JWT**.
- Roles are simplified to `customer` and `admin` (single restaurant — no multi-vendor registration flow).
- eSewa integration uses the official **UAT sandbox** credentials (`EPAYTEST` / test secret) — safe to demo live without a real merchant account. Swap in production credentials in `route/esewa.routes.js` when you go live.
- Order totals are calculated server-side from live menu prices (never trusted from the client) to prevent tampering.

## AI Feature: Dish Recommendation Engine

Mitho Garden includes an **item-based collaborative filtering** recommender (cosine similarity over a customer × dish interaction matrix built from real order history), with a **content-based** fallback (category / vegetarian / spice / price similarity) for brand-new dishes and a **popularity** fallback for brand-new (guest) customers — a standard cold-start strategy for recommender systems.

**Code:** `ai/recommender.js` (the model), `models/RecommendationModel.js` (persisted trained model), `controller/recommendationController.js` + `route/recommendationRoute.js` (API), `scripts/trainRecommender.js` + `scripts/evaluateRecommender.js` (train / evaluate), `scripts/seedOrders.js` (demo order history so the model has data to learn from before you have real customers).

**Train & evaluate it:**
```bash
npm run seed              # menu items + admin account
npm run seed:orders       # demo customers + realistic order history (safe to skip once you have real orders)
npm run train:recommender      # builds the similarity matrix from Order history, saves it to MongoDB
npm run evaluate:recommender   # leave-last-order-out test: Precision@5 / Recall@5 / Hit Rate@5
```

**API:**
| Method | Route | Description |
|---|---|---|
| GET | `/api/recommendations/for-you` | Personalized picks for the logged-in customer (popularity-based for guests) |
| GET | `/api/recommendations/similar/:itemId` | "Customers who ordered this also ordered" |
| GET | `/api/recommendations/popular` | Most-ordered dishes (cold-start fallback) |
| GET | `/api/recommendations/meta` | Admin: training stats + evaluation metrics |

**Frontend:** `frontend/src/components/RecommendedItems.jsx`, wired into the Home page ("Recommended For You") and the Cart page ("Frequently Bought Together").

**For your AI Model Training & Evaluation Report chapter:** re-run `train:recommender` then `evaluate:recommender` against your real (or demo) data right before writing that chapter/before your defense demo, and cite the Precision@5 / Recall@5 / Hit Rate@5 numbers it prints — they're also saved to `ai/evaluation_report.json`.
