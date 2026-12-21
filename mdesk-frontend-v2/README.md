# MDesk Frontend (React + Vite)

## Run
1. Start the backend first (port 4000).
2. `npm install` then `npm run dev`, and open http://localhost:5173
`/api/*` is proxied to http://localhost:4000 (vite.config.js), so login cookies work without CORS setup.
Admin: admin@mdesk.com / admin123. Customers sign up on the site.

## Structure
```
src/
  main.jsx, App.jsx            entry point; providers + router
  routes/                      AppRoutes.jsx (all URLs), ProtectedRoute.jsx (role guard)
  layouts/                     StoreLayout (header), AdminLayout (sidebar)
  pages/store/                 Shop, Cart, Login, Signup, Account
  pages/admin/                 Products, Contacts, PaymentTerms, DiscountOffers, Coupons, Orders, Invoices, Reports, Settings
  components/common/           Alert, Stepper, ProductImage, DataTable (reused everywhere)
  components/store/            ProductCard, FilterPanel, CartRow, CouponBox, OrderSummary, AuthForm
  components/admin/            CrudPage (generic list + form), FormField, OrderForm
  context/                     AuthContext (user), CartContext (cart)
  hooks/                       useFetch
  api/                         client.js (fetch wrapper), resource.js, auth/store/admin .api.js
  constants/                   select options, report definitions, admin menu
  utils/                       format (money), storage, csv
  styles/                      base.css, store.css, admin.css
```
Rules: pages compose components; components never call fetch directly (they use `api/`);
shared state lives in `context/`; one-off page config (fields, columns) sits at the top of the page file.
Checkout uses a demo payment reference; swap in a real gateway in pages/store/CartPage.jsx (pay()).
