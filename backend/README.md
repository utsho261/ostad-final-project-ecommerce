# Backend — Django REST API

Django 5.1 + DRF + SimpleJWT + django-cors-headers, SQLite by default.

```bash
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py seed_data      # sample data + demo / demo12345
python manage.py createsuperuser
python manage.py runserver      # http://localhost:8000  (admin at /admin/)
python manage.py test           # API smoke tests
```

Apps: `accounts` (JWT register/login/refresh/profile), `products`
(Category/Product, public catalogue), `orders` (Order/OrderItem/Payment,
authenticated, simulated payment). See the top-level README for the full
endpoint table and demo flow. Environment variables: see `.env.example`.
