# nammaMarabu

An AI-powered multilingual ecommerce marketplace for rural artisans across India, originated in Tamil Nadu. nammaMarabu connects verified rural artisans with customers by preserving traditional craft stories, verifying existing government artisan credentials, translating native-language product listings into English, and enabling direct ecommerce and local workshop discovery.

---

## Table of Contents

1. [Overview](#overview)
2. [Key Features](#key-features)
3. [Technology Stack](#technology-stack)
4. [Project Structure](#project-structure)
5. [Database Schema and Security](#database-schema-and-security)
6. [API Overview](#api-overview)
7. [Environment Configuration](#environment-configuration)
8. [Setup and Local Development](#setup-and-local-development)
9. [Verification and Testing](#verification-and-testing)
10. [Seeded Test Accounts](#seeded-test-accounts)

---

## Overview

Rural artisans often face barriers when selling online, including limited familiarity with English product descriptions, lack of digital storefronts, and reliance on middlemen. nammaMarabu addresses these challenges by combining:

- **Government Artisan Credential Linking**: Artisans register using their existing government-issued identity cards (such as PAHCHAN/PEHCHAN, India Handloom, KVIC, or State Artisan Cards). nammaMarabu does not issue government cards; it verifies submitted credentials through an admin review workflow.
- **Multilingual AI Product Workflows**: Artisans submit product names and descriptions in their native language or English. The backend detects the language, translates it to English, preserves the original text, and requires the artisan to review and approve the English translation before publishing.
- **Full Ecommerce with Razorpay**: Real database-backed shopping carts, wishlists, delivery addresses, stock validation, Razorpay order creation, and backend HMAC-SHA256 payment verification.
- **Geospatial Workshop Discovery**: Interactive Leaflet and OpenStreetMap discovery backed by PostgreSQL PostGIS queries, respecting artisan workshop address privacy settings.
- **Cultural Storytelling**: Dedicated artisan profile and story sections covering craft lineage, traditional techniques, cultural significance, and personal journeys.

---

## Key Features

### Public Marketplace
- Editorial storefront and searchable Craft Bazaar (`/marketplace`)
- Filters by craft category, price range, artisan location (village/district/state), minimum rating, and stock availability
- Sorting by newest, price (low to high / high to low), and rating
- Product detail pages displaying image galleries, English translation, preserved original-language listing, dimensions, material, artisan profile, craft story excerpt, and verified-purchase reviews
- Dedicated Artisan Stories feed (`/stories`) and public Artisan Shop pages (`/artisans/:id`)
- Interactive Nearby Artisans Map (`/map`) with browser geolocation, regional hub presets, craft type filter, and distance radius slider

### Unified Profile Experience (`/profile`)
Both customers and artisans manage their activity from a unified `/profile` page inside the standard site layout:
- **Artisan View**: My Products (add, edit, delete, toggle availability, multi-image upload, mandatory translation review before publishing), Customer Orders (view fulfilment addresses and update item status from `confirmed` to `processing`, `shipped`, and `delivered`), Overview & Sales metrics, Profile & Craft Story editor, and Reviews.
- **Customer View**: My Orders and live tracking (`/orders/:id`, order cancellation for eligible orders), Wishlist (`/wishlist`), Saved Delivery Addresses, My Reviews (edit/delete), and Account Profile settings, plus Cart (`/cart`) and Checkout (`/checkout`).

### Admin Console (`/admin`)
- Platform analytics (total artisans, verified artisans, pending verifications, customers, products, orders, and revenue)
- Government artisan card verification queue (view masked card details and private signed verification documents, approve or reject with admin notes)
- User account management (search, filter by role, suspend or reactivate accounts)
- Product moderation (approve, reject, inspect reports, delete)
- Order and refund management (process refund requests, manage cancellations)
- Review moderation (inspect reported reviews, remove abusive reviews)
- Craft category management (create, update, delete)

---

## Technology Stack

- **Frontend**: React 18, Vite, React Router DOM, Tailwind CSS, Lucide React, Leaflet
- **Backend**: Node.js, Express.js, Multer
- **Database, Auth, and Storage**: Supabase PostgreSQL, PostGIS, Supabase Auth, Supabase Storage, Row Level Security (RLS)
- **Payments**: Razorpay Orders API and Node.js `crypto` HMAC-SHA256 signature verification
- **Multilingual AI**: Built-in multilingual craft NLP engine supporting English, Tamil, Hindi, Telugu, Kannada, Malayalam, Bengali, Marathi, Gujarati, Punjabi, and Odia, with optional Gemini API integration (`GEMINI_API_KEY`)

---

## Project Structure

```text
.
├── client/                         # React + Vite frontend
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── components/             # UI primitives, KolamLogo, InteractiveMap, ProductCard, ProtectedRoute
│       ├── context/                # AppContext (session, cart, wishlist, notifications)
│       ├── layouts/                # PublicLayout and DashboardLayout (Admin)
│       ├── lib/                    # Fetch API wrapper with bearer token handling
│       └── pages/
│           ├── public/             # Home, Marketplace, ProductDetail, ArtisanProfile, Stories, NearbyMap, Profile, Auth
│           ├── artisan/            # Dashboard, EditProfile, Products, ProductForm, Orders, Reviews
│           ├── customer/           # Cart, Checkout, MyOrders, OrderDetail, Wishlist, MyReviews, Addresses, Profile
│           └── admin/              # Analytics, Verifications, Users, Products, Orders, Reviews, Categories
├── server/                         # Express.js backend API
│   ├── config/                     # Supabase public and service-role clients
│   ├── middleware/                 # Auth verification and role-based access control
│   ├── routes/                     # Modular REST endpoints
│   ├── scripts/                    # Setup check and Supabase seed script
│   ├── services/                   # AI translation, Razorpay, Gov ID masking/hashing, Supabase Storage
│   ├── tests/                      # API, AI, Gov ID, RBAC, and Razorpay verification tests
│   └── uploads/samples/            # Local craft and artisan photography assets
├── supabase/
│   ├── all_migrations.sql          # Combined SQL script for one-step execution
│   └── migrations/                 # Incremental SQL migrations (schema, RLS, storage, categories, grants)
├── .env.example                    # Environment variable template
└── package.json                    # Root scripts for dev, build, setup check, and tests
```

---

## Database Schema and Security

SQL migrations in `supabase/migrations/` define 17 relational tables, triggers, PostGIS functions, storage buckets, and RLS policies:

1. `001_initial_schema.sql`:
   - Tables: `profiles`, `categories`, `artisan_profiles`, `artisan_verifications`, `products`, `product_images`, `product_reports`, `carts`, `cart_items`, `wishlists`, `wishlist_items`, `addresses`, `orders`, `order_items`, `payments`, `reviews`, `enquiries`
   - PostGIS `geography(Point, 4326)` column with GIST index and `nearby_artisans(search_lat, search_lng, radius_km, craft_filter)` RPC
   - Triggers for user profile creation (`handle_new_user`), `updated_at` timestamps, and automatic product/artisan rating aggregation (`recalculate_ratings`)
2. `002_rls_policies.sql`:
   - Enables RLS across all tables
   - Restricts product publishing to verified artisans, scopes carts/orders/addresses/wishlists to the owning customer, scopes order item fulfilment to the owning artisan, requires a delivered purchase for reviews, and grants admin management privileges
3. `003_storage_buckets.sql`:
   - Configures `avatars`, `product-images`, `review-images`, and private `verification-docs` buckets
4. `004_seed_categories.sql`:
   - Seeds initial craft categories
5. `005_grants.sql`:
   - Grants schema, table, sequence, and function privileges to `anon`, `authenticated`, and `service_role`

---

## API Overview

- `GET /api/health` - Service status, Supabase configuration, Razorpay configuration, and Gemini status
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/reset-password`, `GET /api/auth/me`, `PUT /api/auth/me`, `POST /api/auth/avatar`
- `GET /api/artisans`, `GET /api/artisans/nearby`, `GET /api/artisans/stories`, `GET /api/artisans/:id`, `PUT /api/artisans/me`, `GET /api/artisans/me/dashboard`, `GET /api/artisans/me/orders`, `PATCH /api/artisans/me/orders/:orderItemId`
- `GET /api/products/categories`, `GET /api/products`, `GET /api/products/mine`, `POST /api/products/translate-preview`, `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id`, `POST /api/products/:id/images`, `POST /api/products/:id/report`, `GET /api/products/:id`
- `GET /api/cart`, `POST /api/cart/items`, `PATCH /api/cart/items/:itemId`, `DELETE /api/cart/items/:itemId`
- `GET /api/wishlist`, `POST /api/wishlist/toggle`
- `GET /api/addresses`, `POST /api/addresses`, `PUT /api/addresses/:id`, `DELETE /api/addresses/:id`
- `POST /api/orders/checkout`, `POST /api/orders/verify-payment`, `GET /api/orders/mine`, `GET /api/orders/:id`, `POST /api/orders/:id/cancel`
- `GET /api/reviews/mine`, `GET /api/reviews/artisan/mine`, `POST /api/reviews`, `PUT /api/reviews/:id`, `DELETE /api/reviews/:id`, `POST /api/reviews/:id/report`
- `POST /api/enquiries`, `GET /api/enquiries/mine`, `PATCH /api/enquiries/:id/reply`
- `GET /api/admin/analytics`, `GET /api/admin/verifications`, `PATCH /api/admin/verifications/:artisanId`, `GET /api/admin/users`, `PATCH /api/admin/users/:userId/status`, `GET /api/admin/products`, `PATCH /api/admin/products/:id/moderate`, `DELETE /api/admin/products/:id`, `GET /api/admin/orders`, `PATCH /api/admin/orders/:id`, `GET /api/admin/reviews`, `PATCH /api/admin/reviews/:id/moderate`, `GET/POST/PUT/DELETE /api/admin/categories`

---

## Environment Configuration

Copy `.env.example` to `.env` and populate the required values:

```env
PORT=5000
CLIENT_URL=http://localhost:5173

SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

RAZORPAY_KEY_ID=rzp_test_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

GEMINI_API_KEY=

VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_RAZORPAY_KEY_ID=rzp_test_your_key_id
```

Note: `client/vite.config.js` sets `envDir: '..'`, so Vite reads `VITE_*` variables directly from the root `.env` file. Never commit `.env` to version control.

---

## Setup and Local Development

1. **Install dependencies**:
   ```bash
   npm install
   npm --prefix client install
   ```

2. **Initialize Supabase database**:
   Open your Supabase project's **SQL Editor** and run [`supabase/all_migrations.sql`](supabase/all_migrations.sql) (or run `001` through `005` in `supabase/migrations/` in numerical order).

3. **Verify environment and database tables**:
   ```bash
   npm run setup:check
   ```

4. **Seed sample accounts, verified artisans, craft stories, and products**:
   ```bash
   node server/scripts/seedSupabase.js
   ```

5. **Run development servers**:
   ```bash
   npm run dev
   ```
   - Backend API runs on `http://localhost:5000`
   - Vite frontend runs on `http://localhost:5173` (or next available port if occupied)

6. **Build and run in production**:
   ```bash
   npm run build
   npm start
   ```

---

## Verification and Testing

Run the automated test suite (`server/tests/api.test.js`) covering multilingual AI detection and translation, government ID masking/hashing, Razorpay HMAC signature verification, `/api/health`, and unauthenticated RBAC rejection:

```bash
npm run test:api
```

---

## Seeded Test Accounts

Running `node server/scripts/seedSupabase.js` creates the following test accounts (all using password `Password@123`):

- **Admin**: `admin@artisanconnect.in`
- **Customer**: `customer@artisanconnect.in`
- **Verified Artisans**:
  - `meenakshi@artisanconnect.in` (Manamadurai Earthenware, Tamil Nadu)
  - `ananya@artisanconnect.in` (Shantiniketan Kantha Silk, West Bengal)
  - `kareem@artisanconnect.in` (Kutch Ajrakh Block Print, Gujarat)
  - `venkatesh@artisanconnect.in` (Etikoppaka Lacquer Woodcraft, Andhra Pradesh)
  - `lakshmi@artisanconnect.in` (Bastar Dhokra Metalcraft, Chhattisgarh)
  - `rukmini@artisanconnect.in` (Aranmula Bell Metal and Bamboo, Kerala)
