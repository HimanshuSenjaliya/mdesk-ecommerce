# MDesk Backend (Node.js + Express + MySQL 8)

## Run
1. `mysql -u root -p < database/schema.sql`
2. `cp .env.example .env` (set DB_PASSWORD and JWT_SECRET)
3. `npm install && npm run seed && npm start`  (`npm run dev` auto-restarts on change)
   Seeded login: admin@mdesk.com / admin123

## Structure (each feature has its own model, service, controller and route)
```
database/   schema.sql, seed.js
src/
  server.js, app.js            start-up and Express setup
  config/                      env.js, db.js (pool + tx())
  routes/                      URL -> controller (index.js mounts everything)
  controllers/                 HTTP only: read request, call service, send response
  services/                    business rules (pricing, coupons, stock, invoicing, payments, checkout)
  models/                      SQL only (one file per table / aggregate)
  middlewares/                 auth.middleware.js, error.middleware.js
  utils/                       AppError, asyncHandler, helpers
```
Request flow: route -> controller -> service -> model -> MySQL.
Rule of thumb: SQL lives only in models, business rules only in services.

## Features and where they live
| Feature | Route | Controller | Service | Model |
|---|---|---|---|---|
| Auth / signup | auth.routes | auth | auth | user, contact |
| Products + storefront | product.routes, store.routes | product, store | product | product |
| Contacts | contact.routes | contact | contact | contact |
| Payment terms | paymentTerm.routes | paymentTerm | paymentTerm | paymentTerm |
| Discount offers / coupons | discountOffer.routes, coupon.routes | discountOffer, coupon | discountOffer, coupon | discountOffer, coupon |
| Sale orders | saleOrder.routes | saleOrder | saleOrder, pricing, stock | saleOrder |
| Purchase orders | purchaseOrder.routes | purchaseOrder | purchaseOrder | purchaseOrder |
| Invoices / bills / PDF | invoice.routes, portal.routes | invoice, portal | invoice, invoicePdf | invoice |
| Payments | payment.routes | payment | payment | payment, websitePayment |
| Website checkout | store.routes | store | checkout | (uses the above) |
| Settings | setting.routes | setting | setting | setting |
| Reports | report.routes | report | report | report |

## API changes from v1
Same URLs, except publishing a product is now `POST /products/:id/publish` (was `POST /publish/:id`).
The Postman collection still works unchanged.
