# PixelMart – Digital Product Marketplace

PixelMart is a multi-vendor digital product marketplace where users can discover, purchase, and download digital products. It allows creators to become sellers, upload digital products, manage their stores, and earn money through sales.

The platform provides secure authentication, role-based dashboards, Stripe payment integration, product moderation, customer reviews, and AI-powered product recommendations.

## Live Link

- **Live Website:** https://pixel-mart-client.vercel.app
- **Backend API:** https://pixelmart-server.onrender.com
- **Client Repository:** https://github.com/yousufali2525/PixelMart-Client
- **Server Repository:** https://github.com/yousufali2525/PixelMart-Server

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
- Backend Better Auth with MongoDB authentication adapter.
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
- Private digital product file storage using Supabase Storage when configured, with MongoDB GridFS as the backend fallback.
- Only eligible buyers with paid orders can download purchased files.
- Server-side role and ownership verification.
- Sensitive credentials stored in environment variables.

### Additional Features

- **Wishlist:** Save and remove products.
- **Product Comparison:** Compare up to three products.
- **Coupon System:** Discount codes validated by the backend during checkout.
- Responsive user interface.
- Featured, trending, and recently added products.
- Featured creators.
- Customer reviews.
- About and Contact pages.
- Privacy Policy and Terms & Conditions pages.
- Loading, error, and empty states.

### Assignment Requirements

- Server-side search, filtering, and sorting.
- Search by product name, description, and tags.
- Filter by category, price range, rating, and file type.
- Pagination with total count, current page, total pages, and page size.
- MongoDB aggregation pipelines for dashboard statistics.
- MongoDB indexes for frequently queried fields.
- Protected dashboards with role-based access control.

## Technology Stack

### Frontend

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Better Auth
- Fetch API
- Zustand
- React Hook Form
- Zod
- Recharts
- Lucide React
- Motion

### Backend Integration

- Node.js
- Express.js 5
- TypeScript
- MongoDB
- MongoDB GridFS / Supabase Storage
- Better Auth
- JWT
- Stripe
- Google Gemini API

## NPM Packages

### Frontend Dependencies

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

### Frontend Development Dependencies

- `@tailwindcss/turbopack`
- `@types/node`
- `@types/react`
- `@types/react-dom`
- `eslint`
- `eslint-config-next`
- `tailwindcss`
- `typescript`

## Project Structure

```text
client/
├── public/
├── src/
│   ├── app/
│   │   ├── about/
│   │   ├── become-seller/
│   │   ├── cart/
│   │   ├── checkout/
│   │   ├── compare/
│   │   ├── contact/
│   │   ├── dashboard/
│   │   ├── explore/
│   │   ├── login/
│   │   ├── payment/
│   │   ├── privacy/
│   │   ├── products/
│   │   ├── recommendations/
│   │   ├── register/
│   │   ├── sellers/
│   │   ├── terms/
│   │   ├── unauthorized/
│   │   └── wishlist/
│   ├── components/
│   │   ├── dashboard/
│   │   ├── forms/
│   │   ├── guards/
│   │   ├── home/
│   │   ├── layout/
│   │   ├── products/
│   │   ├── profile/
│   │   ├── providers/
│   │   ├── seller/
│   │   ├── shared/
│   │   └── ui/
│   ├── hooks/
│   ├── lib/
│   ├── store/
│   └── types/
├── package.json
├── package-lock.json
├── next.config.ts
├── tsconfig.json
└── README.md
```

The frontend follows a modular structure. The `app` directory contains application pages and routes, while shared components, hooks, API helpers, state management, and TypeScript types are organized separately.

## Installation & Setup

### Prerequisites

- Node.js
- npm
- Git
- MongoDB Atlas account
- Stripe account
- Google OAuth credentials
- Google Gemini API key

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

### 3. Configure Frontend Environment Variables

Create a `.env.local` file in the client root directory.

```env
# Backend API
API_PROXY_TARGET=http://localhost:5000

# Frontend Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPPORT_EMAIL=support@pixelmart.com

# Better Auth
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000

# Image Upload
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
```

Replace placeholder values with the appropriate configuration for your local environment.

**Important:**

- Never commit `.env.local` or real API credentials to GitHub.
- Production environment variables are configured in the Vercel dashboard.
- Use the correct production URLs for deployment.
- Do not expose private backend secrets in frontend environment variables.

### 4. Start the Frontend

```bash
npm run dev
```

The frontend runs at:

```text
http://localhost:3000
```

### 5. Backend Setup

Clone and enter the backend repository:

```bash
cd PixelMart-Server
npm install
```

Configure the backend `.env` file using the Server README instructions.

Start the backend:

```bash
npm run dev
```

Backend runs at:

```text
http://localhost:5000
```

## Environment Variables

The frontend uses the following environment variables:

| Variable | Purpose |
|---|---|
| `API_PROXY_TARGET` | Backend API proxy target used by Next.js rewrites and server-side API requests |
| `NEXT_PUBLIC_BETTER_AUTH_URL` | Better Auth client base URL |
| `NEXT_PUBLIC_APP_URL` | Frontend application URL |
| `NEXT_PUBLIC_SUPPORT_EMAIL` | Optional support email (defaults to `support@pixelmart.com`) |
| `NEXT_PUBLIC_IMGBB_API_KEY` | ImgBB image upload API key |

## Available Scripts

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production application |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |

## Deployment

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend API | Render |
| Database | MongoDB Atlas |
| Private File Storage | Supabase Storage (optional) with MongoDB GridFS fallback |
| Payment Gateway | Stripe |
| AI Recommendations | Google Gemini |

Production environment variables are configured through the respective deployment platforms.

## Author

**Yousuf Ali**

- GitHub: https://github.com/yousufali2525
- LinkedIn: https://www.linkedin.com/in/yousufali2525/
- Client Repository: https://github.com/yousufali2525/PixelMart-Client
- Server Repository: https://github.com/yousufali2525/PixelMart-Server

---

© 2026 PixelMart. All Rights Reserved.