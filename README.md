# ArtisanConnect — AI-Powered Multilingual Rural Craft Marketplace

Full-stack ecommerce marketplace connecting rural artisans with customers using **React + Vite**, **Tailwind CSS**, **Node.js + Express**, **Supabase PostgreSQL + PostGIS + Auth + Storage + RLS**, **Razorpay**, **Leaflet + OpenStreetMap**, and **Multilingual AI Translation**.

## Features

- **Three Role-Based Portals**: Public Marketplace, **Artisan Studio**, **Customer Portal**, and **Admin Console** with strict authentication and RBAC.
- **Government Artisan Identity Verification**: Artisans register with existing government credentials (`PAHCHAN`/`PEHCHAN`, `INDIA_HANDLOOM`, `KVIC`, `STATE_ARTISAN_CARD`), upload supporting docs to private Supabase Storage (`verification-docs`), and await Admin approval before publishing products. Masked & hashed card storage prevents exposing unnecessary sensitive details.
- **Mandatory Multilingual Translation Review**: Artisans enter product titles and descriptions in their native language or English. The backend detects language, translates into English, and requires the artisan to review & approve the English translation before publishing while preserving the original text in Supabase.
- **Complete Ecommerce + Razorpay**: Real database Cart, Wishlist, Delivery Addresses, Stock Validation, Razorpay Order Creation, and strict backend HMAC-SHA256 signature verification (`verify-payment`) before confirming orders and decrementing stock.
- **Verified-Purchase Reviews**: Only customers with a `delivered` order containing the product can submit a review (enforced in both API and PostgreSQL RLS policies).
- **Interactive Nearby Artisan Map**: Leaflet + OpenStreetMap powered by PostGIS `nearby_artisans` RPC (`ST_DWithin` / `ST_Distance`), respecting workshop address privacy (`is_location_public`).

## Setup Instructions

### 1. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your credentials:
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `VITE_RAZORPAY_KEY_ID`
- Optional: `GEMINI_API_KEY` (to enhance the built-in multilingual craft NLP engine)

### 2. Run Supabase SQL Migrations
In your **Supabase Dashboard -> SQL Editor**, run the migration files in order:
1. [001_initial_schema.sql](supabase/migrations/001_initial_schema.sql) — Tables, PostGIS `location_point` geography + GIST index, `nearby_artisans` RPC, rating triggers
2. [002_rls_policies.sql](supabase/migrations/002_rls_policies.sql) — Row Level Security policies across all tables
3. [003_storage_buckets.sql](supabase/migrations/003_storage_buckets.sql) — `avatars`, `product-images`, `review-images`, and private `verification-docs` buckets
4. [004_seed_categories.sql](supabase/migrations/004_seed_categories.sql) — Craft categories

### 3. Promote Your First Admin User
Register a normal user account in `/register`, then in Supabase SQL Editor run:
```sql
UPDATE public.profiles SET role = 'admin' WHERE email = 'your-admin@example.com';
```

### 4. Install & Run
```bash
npm install
npm --prefix client install
npm run setup:check
npm run dev
```
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000`
- Production build: `npm run build && npm start`
- Tests: `npm run test:api`
