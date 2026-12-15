"""Seed sample categories, products, and a demo customer.

Usage:  python manage.py seed_data
Safe to re-run: rows are matched by slug/username and updated in place.
Demo login -> username: demo | password: demo12345
"""
from decimal import Decimal

from django.contrib.auth.models import User
from django.core.management.base import BaseCommand

from products.models import Category, Product

CATEGORIES = [
    ("Electronics", "Phones, laptops, audio and everyday gadgets."),
    ("Fashion", "Clothing, shoes and accessories."),
    ("Home & Living", "Furniture and essentials for your home."),
    ("Sports", "Fitness gear and outdoor equipment."),
]

# name, category, price (BDT), stock, featured, image seed, description
PRODUCTS = [
    ("Wireless Bluetooth Headphones", "Electronics", "2490.00", 40, True, "headphones",
     "Over-ear Bluetooth 5.3 headphones with 40-hour battery, deep bass and a built-in microphone."),
    ("Smartphone X12 (8GB/128GB)", "Electronics", "18990.00", 25, True, "smartphone",
     "6.7-inch 120Hz display, 50MP triple camera, 5000mAh battery and fast charging."),
    ("Mechanical Gaming Keyboard", "Electronics", "4250.00", 30, False, "keyboard",
     "Hot-swappable mechanical switches, RGB backlight and aluminium frame."),
    ("Classic Cotton T-Shirt", "Fashion", "650.00", 120, True, "tshirt",
     "Premium 180 GSM combed cotton tee with a regular fit. Pre-shrunk and bio-washed."),
    ("Running Shoes AirFlex", "Fashion", "3450.00", 55, False, "shoes",
     "Lightweight breathable running shoes with responsive foam cushioning."),
    ("Leather Wallet", "Fashion", "890.00", 80, False, "wallet",
     "Genuine leather bifold wallet with RFID protection and 8 card slots."),
    ("Modern Desk Lamp", "Home & Living", "1350.00", 45, True, "lamp",
     "LED desk lamp with 3 colour temperatures, touch dimmer and USB charging port."),
    ("Ceramic Dinner Set (16 pcs)", "Home & Living", "2890.00", 20, False, "dinner",
     "16-piece glazed ceramic dinner set, microwave and dishwasher safe."),
    ("Adjustable Dumbbell 10kg", "Sports", "2190.00", 35, False, "dumbbell",
     "Space-saving adjustable dumbbell from 2.5kg to 10kg with one-hand adjustment."),
    ("Yoga Mat Pro 6mm", "Sports", "950.00", 70, True, "yogamat",
     "Extra-thick 6mm anti-slip yoga mat with carry strap, 183 x 61 cm."),
]


class Command(BaseCommand):
    help = "Create sample categories, products and a demo user (demo / demo12345)."

    def handle(self, *args, **options):
        categories = {}
        for name, description in CATEGORIES:
            category, _ = Category.objects.update_or_create(
                name=name, defaults={"description": description}
            )
            categories[name] = category

        for name, category_name, price, stock, featured, seed, description in PRODUCTS:
            Product.objects.update_or_create(
                name=name,
                defaults={
                    "category": categories[category_name],
                    "description": description,
                    "price": Decimal(price),
                    "stock": stock,
                    "is_featured": featured,
                    "is_active": True,
                    "image_url": f"https://picsum.photos/seed/{seed}/800/600",
                },
            )

        demo, created = User.objects.get_or_create(
            username="demo",
            defaults={"email": "demo@example.com", "first_name": "Demo", "last_name": "Customer"},
        )
        if created:
            demo.set_password("demo12345")
            demo.save()

        self.stdout.write(self.style.SUCCESS(
            f"Seeded {len(CATEGORIES)} categories and {len(PRODUCTS)} products. "
            "Demo login: demo / demo12345"
        ))
