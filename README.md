# FrostFit

FrostFit is a winterwear storefront built with Next.js. It includes customer shopping and account tools, seller workspace pages, and an admin console. The web app is in this repository; its product, order, and store APIs run from the separate `frostfit-backend` project.

## Requirements

- Node.js 20.9 or newer
- npm
- MongoDB Atlas access for authentication
- The FrostFit backend running locally or deployed

## Run locally

1. Install the dependencies:

   ```bash
   npm ci
   ```

2. Copy `.env.example` to `.env.local` and fill in the required values. Keep secrets out of Git and do not use a `NEXT_PUBLIC_` prefix for secret keys.

3. Start the backend in a second terminal. From the sibling `frostfit-backend` folder, install its dependencies, copy its `.env.example` to `.env`, fill in its values, then run:

   ```bash
   npm install
   node index.js
   ```

   The backend listens on port `5000` by default.

4. Start the web app:

   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000).

The frontend and backend both use the `frostfit` MongoDB database. Authentication is handled by Better Auth in the Next.js app. The frontend calls the Express backend for product, order, customer, seller, and admin data.

## Environment variables

The frontend reads these values from `.env.local`:

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URL` | Yes | MongoDB connection string used by Better Auth. The app selects the `frostfit` database. |
| `BETTER_AUTH_SECRET` | Yes | Secret used to sign Better Auth data. Use a strong, private value. |
| `BETTER_AUTH_URL` | Yes | Base URL of this Next.js app, such as `http://localhost:3000` locally. Set it to the deployed frontend origin in production. |
| `NEXT_PUBLIC_APP_URL` | Optional | Auth client base URL. It can be left blank for same origin; set it when the client and auth server use a known public origin. |
| `NEXT_PUBLIC_BACKEND_URL` | Yes | Express API origin. Use `http://localhost:5000` locally or the deployed backend URL in production. |
| `DEMO_SIGN_IN_ENABLED` | Optional | Set to `true` to show demo sign-in buttons in local development. Demo sign-in is disabled in production. |
| `DEMO_CUSTOMER_EMAIL`, `DEMO_CUSTOMER_PASSWORD` | Optional | Local demo customer credentials. |
| `DEMO_SELLER_EMAIL`, `DEMO_SELLER_PASSWORD` | Optional | Local demo seller credentials. |
| `DEMO_ADMIN_EMAIL`, `DEMO_ADMIN_PASSWORD` | Optional | Local demo admin credentials. |

For seller Stripe checkout and banner image uploads, configure `STRIPE_SECRET_KEY` and `IMGBB_API_KEY` in the **backend** environment. `STRIPE_WEBHOOK_SECRET` is needed for automatic Stripe webhook confirmation. See the backend `.env.example` for the full list. Never commit real environment files.

## Main features

- Public homepage with configurable hero slides, new arrivals, and trending products
- Product catalog and detail pages
- Customer profiles, saved items, addresses, checkout, orders, returns, and reviews
- Seller product management, order fulfillment, reviews, analytics, store settings, and payouts
- Admin product review, catalog and homepage controls, user and seller management, review moderation, payments, activity history, and analytics
- Branded not found page and toast feedback for account and dashboard actions

## Useful commands

```bash
npm run dev       # Start local development
npm run lint      # Run ESLint
npx tsc --noEmit  # Check TypeScript types
npm run build     # Build for production
npm run start     # Start the production build
```

## Deployment

Deploy the Next.js app and Express backend as separate projects. Add the matching environment variables to each deployment. In production, `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` should use the frontend domain, while `NEXT_PUBLIC_BACKEND_URL` should use the backend domain. The MongoDB user must have access to the `frostfit` database, and MongoDB Atlas network access must allow both deployments to connect.
