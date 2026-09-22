# 🌿 Mitho Garden — Restaurant Menu Ordering System

A full-stack restaurant menu ordering web application (Final Year Project) built by
**Imran Raj Bhandari**.

Customers can browse the menu, add dishes to a cart, choose **dine-in** (with a table
number) or **takeaway**, pay online via **eSewa** or at the counter, and track their
order live from *pending → confirmed → preparing → ready → completed*. Restaurant staff
manage the menu and incoming orders from a dedicated admin panel.

## Tech Stack

- **Frontend:** React 19 + Vite + Tailwind CSS v4 + React Router + Socket.IO client
- **Backend:** Node.js + Express + MongoDB (Mongoose) + JWT auth + Multer (image uploads) + Nodemailer + Socket.IO
- **Payments:** eSewa (UAT sandbox, ready to swap to production credentials)

## Project Structure

```
mitho-garden/
├── backend/          # Express API, MongoDB models, seed script
└── frontend/         # React + Vite customer & admin web app
```

## Quick Start

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # fill in MongoDB URI, JWT secret, email credentials
npm run seed               # creates admin login + sample menu items
npm run dev                 # http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env       # points to your backend API
npm run dev                 # http://localhost:5173
```

### 3. Log in

- **Admin:** `admin@mithogarden.com` / `MithoAdmin@123` (or whatever you set in `backend/.env` before seeding)
- **Customer:** sign up from the app — you'll receive an email OTP to verify your account.

## What to highlight in your defense

- **Role-based access** (customer vs admin) secured with JWT + bcrypt.
- **Server-side price calculation** — the total is always recomputed from the live menu on the backend, so a tampered client request can't undercharge.
- **Real-time features** via Socket.IO: live order status pushes and a customer ⇄ admin support chat.
- **Image uploads** for menu items handled with Multer, served statically from `/uploads`.
- **Payment gateway integration** with eSewa's signature verification flow (HMAC-SHA256).
- **Responsive, themed UI** built with Tailwind CSS using a custom "garden" green/gold design system.

## Customizing further

- Replace the generated placeholder logo/food photos in `frontend/src/assets/` and `backend/uploads/menu/` with real photography whenever you're ready.
- Update the restaurant address/hours in `frontend/src/components/Footer.jsx`.
- Swap the eSewa sandbox credentials in `backend/route/esewa.routes.js` for production merchant credentials before going live.
