# Al Jannat Shopping Mall — React + Firebase + Cloudinary

## Run locally (demo mode, no setup)
```
npm install
npm run dev
```
Without a `.env` the app runs in demo mode with the starter catalogue (17 products with images) and no orders: place an order as a customer and watch it arrive in `/admin`. Demo data lives in the browser only, so nothing is shared between devices.

## Panels
| URL | Who | Can do |
|---|---|---|
| `/` | Customers | Browse, cart, checkout (Google or email sign-in) |
| `/products`, `/category/:slug` | Customers | All products / category pages |
| `/manage` | **Admin 1 — Developer** | Add/edit/delete products, Cloudinary upload, stock + history, cost/profit analytics, all orders |
| `/admin` | **Admin 2 — Shop owner** | Live new orders (chime), order details dialog, status updates, sales charts, read-only stock |

Default logins (change after first deploy; defined in `src/lib/defaults.js`):
Admin 1 `admin1@aljannat.pk` / `AJ@Admin1#2026` — Admin 2 `admin2@aljannat.pk` / `AJ@Admin2#2026`

## 1. Firebase
1. console.firebase.google.com → **Add project**.
2. **Project settings → General → Your apps → Web (</>)** → register app → copy the config values into `.env` (see `.env.example`).
3. **Build → Authentication → Get started**: enable **Email/Password** and **Google**. Under *Settings → Authorized domains* add your Vercel domain (e.g. `ajmall.vercel.app`).
4. **Build → Firestore Database → Create database** (production mode, nearest region). Open the **Rules** tab, paste `firestore.rules`, **Publish**.
5. **Project settings → Service accounts → Generate new private key** → save as `serviceAccountKey.json` in the project root (never commit it).
6. `npm run seed` — creates both admin logins (email-verified) and loads the starter products (`npm run seed -- --no-products` for admins only; `npm run clean-demo` removes the starter products later).
7. Sign in at `/manage/login` and `/admin/login`, then change both passwords in Authentication.

**Real-time:** the app uses Firestore live listeners (`onSnapshot`), so a product added, edited or sold-out in the admin appears on every open storefront instantly, and new orders appear in both panels instantly. This only works once Firebase is connected (the admin header shows “Live • synced with Firebase”; otherwise it shows “Demo mode”).

## 2. Cloudinary
1. cloudinary.com → sign up → note your **Cloud name** (Dashboard).
2. **Settings → Upload → Upload presets → Add upload preset** → Signing mode: **Unsigned** → Save, note the preset name.
3. Put both in `.env`: `VITE_CLOUDINARY_CLOUD_NAME`, `VITE_CLOUDINARY_UPLOAD_PRESET`.
Product images uploaded in `/manage → Stock → Add product` are stored on Cloudinary; their URLs are saved in Firestore.

## 3. Deploy on Vercel
1. Push the project to GitHub → vercel.com → **Add New Project** → import it (Vite is auto-detected).
2. **Settings → Environment Variables**: add every `VITE_…` variable from `.env`.
3. **Redeploy**. `vercel.json` makes `/manage`, `/admin` and `/products` work on refresh (no 404).

## Notes
- Customers must sign in to order. Stock is decremented in the same transaction that creates the order.
- Cost prices live in a separate `productPrivate` collection readable only by Admin 1.
- Order prices come from the browser; for stricter protection add a Cloud Function that re-prices orders.

## 4. Shop details & invoices
Phone, WhatsApp, address, hours, delivery fee, JazzCash/bank details and an optional promo code are set with the `VITE_SHOP_*` variables in `.env.example` (add them in Vercel too). They appear on the storefront, checkout and printed documents.
In an order dialog: **Invoice (A4)** prints a full invoice with logo, bill-to, item table, totals and PAID / CASH ON DELIVERY stamp; **Receipt (80mm)** prints a thermal slip. Use **Mark as paid** once money is received.
Re-publish `firestore.rules` after updating (it now allows the `paid` flag).
