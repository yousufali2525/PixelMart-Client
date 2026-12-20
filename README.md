# PixelMart – Digital Product Marketplace

PixelMart is a multi-vendor digital product marketplace where users can discover, purchase, and download digital products. It allows creators to become sellers, upload digital products, manage their stores, and earn money through sales.

The platform provides secure authentication, role-based dashboards, Stripe payment integration, product moderation, customer reviews, and AI-powered product recommendations.

## Live Link

- **Live Website:** https://pixel-mart-client.vercel.app

## Project Purpose

The purpose of PixelMart is to create a secure and user-friendly digital marketplace that connects digital product creators with customers.

Buyers can explore and purchase digital products, sellers can manage their products and earnings, and administrators can manage users, seller applications, products, orders, payments, and reviews.

## User Roles

PixelMart supports three user roles:

- **Admin:** Manages users, seller applications, products, orders, payments, and reviews.
- **Seller:** Creates and manages digital products, tracks sales, views earnings, and manages product reviews.
- **Buyer:** Explores products, purchases digital products, downloads purchased files, and submits reviews.

New users are assigned the Buyer role by default.

## Key Features

### Authentication & Authorization
- Email and password authentication using Better Auth.
- Google authentication.
- MongoDB authentication adapter.
- Role-based access control (Admin, Seller, Buyer).
- Protected routes and server-side authorization.
- Account status management (Active and Blocked).

### Buyer Features
- Browse and search digital products.
- Filter products by category, price, rating, and file type.
- Sort products and navigate paginated results.
- View detailed product information and preview images.
- Add products to cart.
- Apply discount coupons.
- Secure Stripe checkout.
- View purchase history and payment information.
- Download purchased digital files.
- Submit product reviews.
- Manage personal profiles.

### Seller Features
- Apply to become a seller.
- Admin approval and rejection of seller applications.
- Seller dashboard with dynamic statistics.
- Add, update, and archive products.
- Upload digital product files and preview images.
- Product moderation workflow.
- Track product sales and earnings.
- View platform commission (10%) and net earnings (90%).
- View customer reviews.
- Monthly sales and earnings statistics.

### Admin Features
- Dashboard with marketplace statistics.
- Manage users, roles, and account status (block and unblock).
- Manage seller applications.
- Approve, reject, archive, and delete products.
- Manage marketplace orders.
- Monitor payments and transactions.
- Moderate customer reviews.

### AI-Powered Recommendations
- AI-powered product recommendations based on user queries and marketplace products.
- Google Gemini API integration through the Express backend.
- Loading indicators and graceful error handling.

### Payment & Security
- Stripe payment integration.
- Server-side payment processing and verification.
- Payment success, failed, and cancelled pages.
- Digital product files stored privately; only buyers who paid can download.
- Server-side role and ownership verification.
- Sensitive credentials stored in environment variables.

### Optional Features
- **Wishlist:** save and remove products.
- **Product Comparison:** compare up to three products.
- **Coupon System:** discount codes validated on the backend during checkout.

### Challenges Implemented
- **Server-side search, filtering, and sorting:** search by name, description, and tags; filter by category, price range, rating, and file type; sort by price, recent, and best selling.
- **Pagination:** total count, current page, total pages, and page size returned by the backend, working together with search, filters, and sorting.
- **MongoDB aggregation and indexes:** dashboard statistics are calculated with aggregation pipelines and frequently queried fields are indexed.

### Additional Features
- Responsive user interface.
- Featured, trending, and recently added products.
- Featured creators.
- Customer reviews.
- About and Contact pages.
- Privacy Policy and Terms & Conditions pages.
- Loading, error, and empty states.

## Technologies & Packages Used

### Frontend Technologies
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Better Auth

### Frontend NPM Packages

**Dependencies:**
- `@base-ui/react`
- `@hookform/resolvers`
- `axios`
- `better-auth`
- `class-variance-authority`
- `clsx`
- `cmdk`
- `cn`
- `daisyui`
- `lucide-react`
- `motion`
- `next`
- `react`
- `react-dom`
- `react-hook-form`
- `recharts`
- `shadcn`
- `sonner`
- `tailwind-merge`
- `tw-animate-css`
- `zod`
- `zustand`

**Development Dependencies:**
- `@tailwindcss/turbopack`
- `@types/node`
- `@types/react`
- `@types/react-dom`
- `eslint`
- `eslint-config-next`
- `tailwindcss`
- `typescript`

### Backend Technologies
- Node.js
- Express.js 5
- TypeScript
- MongoDB
- Better Auth
- Stripe
- Supabase Storage (private product files)

### Backend NPM Packages

**Dependencies:**
- `@supabase/supabase-js`
- `bcryptjs`
- `better-auth`
- `cookie-parser`
- `cors`
- `dotenv`
- `express`
- `jsonwebtoken`
- `mongodb`
- `mongoose`
- `multer`
- `stripe`
- `zod`

**Development Dependencies:**
- `@types/bcryptjs`
- `@types/cookie-parser`
- `@types/cors`
- `@types/express`
- `@types/jsonwebtoken`
- `@types/multer`
- `@types/node`
- `tsx`
- `typescript`

## Installation & Setup

### Prerequisites

- Node.js
- npm
- MongoDB Atlas account
- Stripe account
- Supabase project (private storage bucket)
- Google Gemini API key
- Google OAuth credentials

### 1. Clone the Repositories

```bash
git clone https://github.com/yousufali2525/PixelMart-Client.git
git clone https://github.com/yousufali2525/PixelMart-Server.git
```

### 2. Frontend Setup

```bash
cd PixelMart-Client
npm install
```

Create a `.env.local` file in the frontend root directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
API_PROXY_TARGET=http://localhost:5000
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
NEXT_PUBLIC_SUPPORT_EMAIL=your_support_email
```

Start the frontend development server:

```bash
npm run dev
```

Frontend runs at `http://localhost:3000`.

### 3. Backend Setup

```bash
cd PixelMart-Server
npm install
```

Create a `.env` file in the backend root directory:

```env
PORT=5000
NODE_ENV=development

CLIENT_URL=http://localhost:3000
BETTER_AUTH_URL=http://localhost:3000

MONGODB_URI=your_mongodb_connection_string
DB_NAME=your_database_name

BETTER_AUTH_SECRET=your_better_auth_secret

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_secret

AI_PROVIDER=gemini
AI_API_KEY=your_gemini_api_key
AI_MODEL=gemini-3.5-flash-lite

SUPABASE_URL=your_supabase_project_url
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
SUPABASE_BUCKET=product-files

UPLOAD_DIR=uploads
MAX_FILE_SIZE=20971520
```

Replace the placeholder values with your actual credentials. Variable names must match the backend configuration. Never commit real API keys, database credentials, or `.env` files to GitHub.

Start the backend development server:

```bash
npm run dev
```

Backend runs at `http://localhost:5000`.

### 4. Seed Categories

```bash
npm run seed:categories
```

## Available Scripts

### Frontend Scripts

| Command | Description |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start development server |
| `npm run build` | Build production application |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

### Backend Scripts

| Command | Description |
|---|---|
| `npm install` | Install dependencies |
| `npm run dev` | Start development server |
| `npm run build` | Compile TypeScript |
| `npm start` | Start production server |
| `npm run seed:categories` | Seed product categories |

## Deployment

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas
- **File Storage:** Supabase Storage

In production, the frontend proxies `/api` requests to the backend through the Vercel domain, so authentication cookies stay on the same domain. Production environment variables are configured through the respective deployment platforms.

## Author

**Yousuf Ali**

- [GitHub](https://github.com/yousufali2525)
- [LinkedIn](https://www.linkedin.com/in/yousufali2525/)
- [PixelMart Client Repository](https://github.com/yousufali2525/PixelMart-Client)
- [PixelMart Server Repository](https://github.com/yousufali2525/PixelMart-Server)

---

© 2026 PixelMart. All Rights Reserved.