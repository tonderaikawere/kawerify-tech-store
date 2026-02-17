# Kawerify Tech Store

Next.js e-commerce store with:

- **Storefront** (product browsing, cart, checkout, account)
- **Admin panel** (products, orders, customers, chat, promotions, settings)
- **Firebase** integration:
  - **Auth** (email/password + social providers)
  - **Firestore** (products, orders, clients, categories, settings)
  - **Realtime Database** (customer/admin chat)

## Tech Stack

- **Next.js** (App Router)
- **React**
- **Tailwind CSS**
- **Firebase** (Auth, Firestore, Realtime Database)

## Requirements

- Node.js 18+ (recommended)
- npm (or pnpm)
- Firebase project with:
  - Firestore enabled
  - Realtime Database enabled
  - Authentication providers configured

## Quick Start

1. Install dependencies

```bash
npm install
```

2. Create `.env.local` at the project root.

Minimum required variables:

```bash
# Public (browser) Firebase config
NEXT_PUBLIC_FIREBASE_API_KEY="..."
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="..."
NEXT_PUBLIC_FIREBASE_PROJECT_ID="..."
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="..."
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="..."
NEXT_PUBLIC_FIREBASE_APP_ID="..."

# Optional but recommended
NEXT_PUBLIC_SITE_URL="https://kawerifytech.com"

# Firebase Admin SDK (for scripts)
FIREBASE_SERVICE_ACCOUNT_JSON="C:\\path\\to\\service-account.json"
```

3. Run the dev server

```bash
npm run dev
```

Open:

- Storefront: `http://localhost:3000`
- Admin: `http://localhost:3000/admin`

## Project Structure (high level)

- `app/`
  - Storefront routes
  - `app/admin/*` admin panel routes
  - `app/chat` customer chat page
- `components/`
  - UI components
  - `admin-shell.tsx` (admin layout + sidebar)
  - `chat-widget.tsx` (floating customer chat widget)
- `lib/`
  - Firebase clients (`firebase.ts`)
  - Auth context (`auth-context.tsx`)
  - Firestore helpers (`products-firestore.ts`, `orders-firestore.ts`, etc.)
- `scripts/`
  - Admin SDK utilities (catalog import, claims, dedupe, etc.)

## Firebase Setup

### 1) Firebase Auth

Enable the providers you want in Firebase Console:

- Email/Password
- Google
- Apple (optional)

The UI routes:

- `app/login/*`
- `app/register/*`
- `app/account/*`

### 2) Firestore (data model)

Collections used by the app:

- `products` (catalog)
- `categories` (category + subcategory list)
- `orders` (order records)
- `clients` (customer profile + cart snapshot)
- `settings` (site-wide settings)
  - `settings/promotions` (promo banner text)

### 3) Realtime Database (chat)

Structure:

- `conversations/{customerUid}`
  - `meta`
    - `customerUid`
    - `customerEmail`
    - `customerName`
    - `lastMessage`
    - `updatedAt`
    - `unreadForAdmin`
  - `messages/{messageId}`
    - `from`: `customer | admin`
    - `text`
    - `at`
    - `fromUid`

Customer chat page: `/chat`

Admin inbox: `/admin/chat`

### 4) Admin access (custom claims)

Admin access is enforced by a Firebase Auth custom claim:

- `admin: true`

After setting claims, the admin user must **sign out and sign back in** for the claim to be present in the ID token.

## Scripts (Admin SDK)

Scripts live in `scripts/` and are wired in `package.json`.

Important scripts:

- `npm run import:catalog`
  - Imports catalog into Firestore `products`.
- `npm run verify:catalog`
  - Verifies counts / basic integrity.
- `npm run sync:admins`
  - Syncs admin emails to UIDs.
- `npm run claims:admins`
  - Sets the `admin=true` claim for allowlisted admin emails.
- `npm run deploy:rules`
  - Deploy Firestore rules.
- `npm run deploy:rtdb`
  - Deploy Realtime Database rules.

### Service account JSON (required for scripts)

Most scripts require the Firebase Admin SDK service account.

Set `FIREBASE_SERVICE_ACCOUNT_JSON` in `.env.local` to an **absolute path** to your downloaded JSON.

Example:

```bash
FIREBASE_SERVICE_ACCOUNT_JSON="C:\\Users\\You\\Downloads\\firebase-adminsdk.json"
```

## Admin Panel

Routes:

- `/admin` analytics
- `/admin/products` list
- `/admin/products/new` create
- `/admin/products/edit?productId=...` edit
- `/admin/orders` list
- `/admin/orders/view?orderId=...` view/manage
- `/admin/orders/invoice?orderId=...` print-friendly invoice
- `/admin/customers` list
- `/admin/customers/view?customerId=...` customer detail
- `/admin/chat` inbox
- `/admin/promotions` promo messaging
- `/admin/settings` site settings

## Chat UI behavior (100vh)

Both chat UIs are designed to stay within the viewport:

- Admin chat uses `100dvh` and internal scrolling for the messages area.
- Customer chat (`/chat`) uses `100dvh` and internal scrolling for the messages area.

## Deployment

This is a standard Next.js application.

- Build: `npm run build`
- Start: `npm run start`

Firebase rules deployment (optional but recommended):

```bash
npm run deploy:rules
npm run deploy:rtdb
```

## Troubleshooting

### Admin chat shows `permission_denied`

- Confirm the user has `admin=true` claim.
- Run:

```bash
npm run claims:admins
```

- Sign out and sign back in.
- Deploy RTDB rules:

```bash
npm run deploy:rtdb
```

### Scripts cannot find your service account

- Ensure `FIREBASE_SERVICE_ACCOUNT_JSON` points to a real file.
- Use an absolute path.
- Avoid quoting issues in PowerShell/CMD.

### CRLF warnings in Git on Windows

These warnings are normal when Git converts line endings on Windows.

## License

Private project.