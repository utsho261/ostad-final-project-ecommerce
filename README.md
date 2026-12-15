# ShopBD — Full-Stack E-Commerce Application

**Ostad Final Project (Module 30) — Full Stack Web Development with Python, Django & React**
**Author: Utsho Roy**

A complete e-commerce application with a **Django + Django REST Framework** backend
(JWT authentication, product/category/order/payment APIs, Django admin) and a
**Next.js (App Router)** frontend (home, product list/detail, cart, checkout,
auth pages, order history).

```
final-project/
├── backend/    Django + DRF REST API  (port 8000)
├── frontend/   Next.js storefront     (port 3000)
└── README.md   this file
```

---

## Features mapped to the assignment requirements

| Requirement | Where it is implemented |
|---|---|
| Django + DRF backend | `backend/` — apps `accounts`, `products`, `orders` |
| JWT authentication | `djangorestframework-simplejwt`; register / login / refresh / profile endpoints |
| Product & category APIs | Public list/detail, search, category filter, featured filter |
| Order API | Authenticated create/list/detail; users only see their own orders; stock is validated and decremented atomically |
| Payment API | Create + confirm endpoints; Cash on Delivery and a **simulated** online payment (clearly documented, no real gateway) |
| Django admin | Category, Product, Order (with item/payment inlines), Payment, Users |
| Next.js frontend | App Router, plain JavaScript, shared Navbar/Footer, responsive CSS |
| Home page | Hero, category browsing, featured products |
| Product list & detail | `/products` (search + category filter), `/products/[slug]` |
| Cart | `/cart`, persisted in `localStorage` via React Context |
| Checkout | `/checkout`, places a real order + payment through the API when logged in |
| Auth pages | `/login`, `/register` (JWT stored client-side) |
| Order history | `/orders`, with status, items, totals and payment info |
| Deployment / setup | Step-by-step local setup below; env-based config for deployment |

Extra touches: seed command with 4 categories / 10 products / demo user,
API smoke tests, offline fallback sample data in the frontend so pages still
render if the backend is not running, CORS configured for the Next.js origin.

---

## Architecture

```
Browser ──► Next.js frontend (:3000)
                │  fetch + JWT (Authorization: Bearer …)
                ▼
            Django REST API (:8000) ──► SQLite (default) / PostgreSQL
                │
                └──► Django Admin (/admin/)
```

- **Backend:** Django 5.1, DRF 3.15, SimpleJWT, django-cors-headers, SQLite by
  default (zero-config; swap `DATABASES` for PostgreSQL in production).
- **Frontend:** Next.js 14 App Router, React 18, plain JavaScript, no CSS
  framework (hand-written responsive CSS in `app/globals.css`).
- **Auth flow:** register/login returns access (1h) + refresh (7d) JWTs; the
  frontend stores them in `localStorage` and sends the access token with
  authenticated requests.
- **Payment flow (simulated):** checkout creates the order, then a payment.
  COD stays `pending`; online payment is confirmed via
  `POST /api/payments/<id>/confirm/`, which marks it `completed` and the order
  `confirmed`. No real money moves — replace the confirm step with a real
  gateway (SSLCommerz / Stripe / bKash) webhook to go live.

---

## Setup — Backend (Django API)

Requires Python 3.10+.

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt

python manage.py migrate
python manage.py seed_data      # 4 categories, 10 products, demo user
python manage.py createsuperuser
python manage.py runserver      # http://localhost:8000
```

- API base: `http://localhost:8000/api/`
- Admin: `http://localhost:8000/admin/` (use the superuser you created)
- Demo customer login: **username `demo` / password `demo12345`**
- Optional config: copy `.env.example` values into your environment
  (`SECRET_KEY`, `DEBUG`, `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`).
  Safe development defaults are built in, so this is not required locally.
- Run the API tests: `python manage.py test`

## Setup — Frontend (Next.js)

Requires Node.js 18+.

```bash
cd frontend
npm install
cp .env.example .env.local      # NEXT_PUBLIC_API_URL=http://localhost:8000
npm run dev                     # http://localhost:3000
```

Production build: `npm run build && npm start`.

If the backend is offline, the storefront still renders using built-in sample
catalogue data and shows a notice; login/checkout/orders need the API running.

---

## API endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/health/` | — | Health check |
| POST | `/api/auth/register/` | — | Register; returns user + JWT pair |
| POST | `/api/auth/login/` | — | Login; returns JWT pair |
| POST | `/api/auth/token/refresh/` | — | Refresh access token |
| GET/PATCH | `/api/auth/profile/` | JWT | Current user profile |
| GET | `/api/categories/` | — | Category list (with product counts) |
| GET | `/api/categories/<slug>/` | — | Category detail |
| GET | `/api/products/` | — | Product list; `?search=`, `?category=<slug>`, `?featured=true`, `?ordering=price` |
| GET | `/api/products/<slug>/` | — | Product detail |
| GET | `/api/orders/` | JWT | Own order history |
| POST | `/api/orders/` | JWT | Create order `{shipping_address, city, phone, items:[{product_id, quantity}]}` |
| GET | `/api/orders/<id>/` | JWT | Own order detail |
| GET | `/api/payments/` | JWT | Own payments |
| POST | `/api/payments/` | JWT | Create payment `{order, method: "cod" \| "online"}` |
| POST | `/api/payments/<id>/confirm/` | JWT | Confirm simulated online payment |

Example:

```bash
# Login and keep the access token
curl -X POST http://localhost:8000/api/auth/login/ \
  -H "Content-Type: application/json" \
  -d '{"username": "demo", "password": "demo12345"}'

# Browse products
curl "http://localhost:8000/api/products/?category=electronics&search=headphones"
```

---

## Demo flow (2 minutes)

1. Start backend (`runserver`) and frontend (`npm run dev`) as above.
2. Open http://localhost:3000 — featured products and categories load from the API.
3. Go to **Products**, try search and the category filter; open a product detail.
4. **Add to Cart**, adjust quantities on `/cart`.
5. **Login** with `demo` / `demo12345` (or register a new account).
6. **Checkout**: fill delivery details, choose Cash on Delivery or Online
   Payment (simulated), place the order.
7. **My Orders** shows the order with items, total, status and payment
   transaction id. Online payment orders appear as *confirmed / completed*.
8. Open http://localhost:8000/admin/ to manage products, orders and payments.

## Deployment notes

- Backend: set `DEBUG=False`, a strong `SECRET_KEY`, real `ALLOWED_HOSTS` and
  `CORS_ALLOWED_ORIGINS` (your frontend domain); use PostgreSQL and a WSGI
  server such as gunicorn behind HTTPS (e.g. Render / Railway / a VPS).
- Frontend: deploy to Vercel/Netlify and set `NEXT_PUBLIC_API_URL` to the
  deployed backend URL.
- Product images are external URLs (`image_url`), so no media storage is
  required for the demo catalogue.

## Author

**Utsho Roy** — CSE, BUBT. Junior Backend Developer (Python, Django/DRF).
GitHub: https://github.com/utsho261
