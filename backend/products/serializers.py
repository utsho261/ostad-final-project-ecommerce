from django.db.models import Count
from rest_framework import serializers

from .models import Category, Product


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ["id", "name", "slug", "description", "product_count", "created_at", "updated_at"]

    def get_product_count(self, obj):
        annotated = getattr(obj, "product_count_annotated", None)
        if annotated is not None:
            return annotated
        return obj.products.filter(is_active=True).count()


class ProductSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    in_stock = serializers.BooleanField(read_only=True)

    class Meta:
        model = Product
        fields = [
            "id", "name", "slug", "description", "price", "stock", "in_stock",
            "image_url", "category", "is_featured", "created_at", "updated_at",
        ]
