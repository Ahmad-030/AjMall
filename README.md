# Al Jannat Shopping Mall — React + Firebase + Cloudinary

Built from your Stitch designs (storefront, product page, cart/checkout, admin overview, stock & orders).

## Run it now (demo mode, no setup)
```
npm install
npm run dev
```
With no `.env`, the app runs on local demo data (products, 40 sample orders) so you can click through everything.

## Panels
| URL | Who | Can do |
|---|---|---|
| `/` | Customers | Browse, cart, checkout (Google or email sign-in) |
| `/manage` | **Admin 1 — Developer** | Add/edit/delete products, Cloudinary image upload, stock adjust + history, cost/profit analytics, all orders |
| `/client` | **Admin 2 — Shop owner** | Live new orders (Confirm/Reject + chime), all orders, sales charts, read-only stock. No cost prices, no catalogue editing |

## Default admin logins  (CHANGE THESE after the first deploy)
| Panel | Email | Password |
|---|---|---|
| Admin 1 (developer) `/manage/login` | admin1@aljannat.pk | AJ@Admin1#2026 |
| Admin 2 (owner) `/client/login` | admin2@aljannat.pk | AJ@Admin2#2026 |

They live in `src/lib/defaults.js` (also used by the seed script). Admins can also sign in with Google if their Google email is registered in the `admins` collection.

## Go live with Firebase
1. Firebase Console → create project → add a **Web app** → copy the config into `.env` (see `.env.example`).
2. **Authentication → Sign-in method**: enable **Email/Password** and **Google**. Add your domain under *Settings → Authorized domains*.
3. **Firestore Database** → create. Deploy rules: `firebase deploy --only firestore:rules` (file: `firestore.rules`).
4. **Create the two admin accounts + load the catalogue**: download a service-account key as `serviceAccountKey.json` (project root, never commit it) → `npm run seed`  (`npm run seed -- --no-products` for admins only).
5. Sign in at `/manage/login`, then change both passwords in Firebase Console → Authentication.
6. Cloudinary: Settings → Upload → add an **unsigned** upload preset → put cloud name + preset in `.env`.
7. `npm run build` → `firebase deploy --only hosting`.

## Notes
- Customers must sign in to order (this lets Firestore rules protect stock). Stock is decremented atomically in the same transaction that creates the order.
- Cost prices are stored in a separate `productPrivate` collection that only Admin 1 can read.
- Order prices are sent by the browser. For stricter protection add a Cloud Function that re-prices orders server-side.
