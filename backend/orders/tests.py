"""API smoke tests: auth, catalogue, order + simulated payment flow."""
from decimal import Decimal

from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.test import APITestCase

from products.models import Category, Product

from .models import Order, Payment


class EcommerceApiTests(APITestCase):
    def setUp(self):
        category = Category.objects.create(name="Electronics")
        self.product = Product.objects.create(
            category=category,
            name="Wireless Headphones",
            description="Bluetooth headphones",
            price=Decimal("2490.00"),
            stock=10,
            is_featured=True,
        )

    def register(self, username="utsho"):
        return self.client.post(
            "/api/auth/register/",
            {
                "username": username,
                "email": f"{username}@example.com",
                "password": "Str0ngPass!23",
                "password_confirm": "Str0ngPass!23",
            },
            format="json",
        )

    def test_register_login_and_profile(self):
        response = self.register()
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertIn("access", response.data)

        login = self.client.post(
            "/api/auth/login/",
            {"username": "utsho", "password": "Str0ngPass!23"},
            format="json",
        )
        self.assertEqual(login.status_code, status.HTTP_200_OK)

        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {login.data['access']}")
        profile = self.client.get("/api/auth/profile/")
        self.assertEqual(profile.status_code, status.HTTP_200_OK)
        self.assertEqual(profile.data["username"], "utsho")

        refresh = self.client.post(
            "/api/auth/token/refresh/", {"refresh": login.data["refresh"]}, format="json"
        )
        self.assertEqual(refresh.status_code, status.HTTP_200_OK)

    def test_public_product_list_search_and_filter(self):
        response = self.client.get("/api/products/?search=headphones")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)

        response = self.client.get("/api/products/?category=electronics&featured=true")
        self.assertEqual(response.data["count"], 1)

        detail = self.client.get(f"/api/products/{self.product.slug}/")
        self.assertEqual(detail.status_code, status.HTTP_200_OK)

        categories = self.client.get("/api/categories/")
        self.assertEqual(categories.status_code, status.HTTP_200_OK)
        self.assertEqual(categories.data[0]["product_count"], 1)

    def test_order_requires_auth_and_decrements_stock(self):
        payload = {
            "shipping_address": "Mirpur 2, Dhaka",
            "city": "Dhaka",
            "phone": "01700000000",
            "items": [{"product_id": self.product.id, "quantity": 2}],
        }
        self.assertEqual(
            self.client.post("/api/orders/", payload, format="json").status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

        token = self.register().data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        response = self.client.post("/api/orders/", payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Decimal(response.data["total_amount"]), Decimal("4980.00"))
        self.product.refresh_from_db()
        self.assertEqual(self.product.stock, 8)

        # Over-ordering beyond stock is rejected.
        payload["items"] = [{"product_id": self.product.id, "quantity": 999}]
        self.assertEqual(
            self.client.post("/api/orders/", payload, format="json").status_code,
            status.HTTP_400_BAD_REQUEST,
        )
        return response.data["id"]

    def test_payment_create_and_confirm_and_ownership(self):
        order_id = self.test_order_requires_auth_and_decrements_stock()

        payment = self.client.post(
            "/api/payments/", {"order": order_id, "method": "online"}, format="json"
        )
        self.assertEqual(payment.status_code, status.HTTP_201_CREATED)
        self.assertTrue(payment.data["transaction_id"].startswith("MOCK-"))

        confirm = self.client.post(f"/api/payments/{payment.data['id']}/confirm/")
        self.assertEqual(confirm.data["status"], Payment.Status.COMPLETED)
        self.assertEqual(Order.objects.get(id=order_id).status, Order.Status.CONFIRMED)

        # Another user cannot see this order.
        other = User.objects.create_user(username="other", password="Str0ngPass!23")
        self.client.force_authenticate(other)
        self.assertEqual(self.client.get(f"/api/orders/{order_id}/").status_code, status.HTTP_404_NOT_FOUND)
        self.assertEqual(self.client.get("/api/orders/").data["count"], 0)
