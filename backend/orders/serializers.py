from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from products.models import Product

from .models import Order, OrderItem, Payment


class OrderItemSerializer(serializers.ModelSerializer):
    subtotal = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = ["id", "product", "product_name", "price", "quantity", "subtotal"]


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = ["id", "order", "method", "status", "amount", "transaction_id", "created_at", "updated_at"]
        read_only_fields = ["id", "status", "amount", "transaction_id", "created_at", "updated_at"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    payment = PaymentSerializer(read_only=True)

    class Meta:
        model = Order
        fields = [
            "id", "status", "shipping_address", "city", "phone",
            "total_amount", "items", "payment", "created_at", "updated_at",
        ]
        read_only_fields = fields


class OrderItemInputSerializer(serializers.Serializer):
    product_id = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1)


class OrderCreateSerializer(serializers.Serializer):
    """Creates an order from cart items, validating and reserving stock."""

    shipping_address = serializers.CharField()
    city = serializers.CharField(max_length=100)
    phone = serializers.CharField(max_length=30)
    items = OrderItemInputSerializer(many=True)

    def validate_items(self, items):
        if not items:
            raise serializers.ValidationError("At least one item is required.")
        # Merge duplicate product lines so stock checks see the real total.
        merged = {}
        for item in items:
            merged[item["product_id"]] = merged.get(item["product_id"], 0) + item["quantity"]
        products = {
            p.id: p
            for p in Product.objects.filter(id__in=merged.keys(), is_active=True)
        }
        for product_id, quantity in merged.items():
            product = products.get(product_id)
            if product is None:
                raise serializers.ValidationError(f"Product {product_id} does not exist.")
            if quantity > product.stock:
                raise serializers.ValidationError(
                    f"Only {product.stock} unit(s) of '{product.name}' are in stock."
                )
        self._merged = merged
        self._products = products
        return items

    @transaction.atomic
    def create(self, validated_data):
        # Re-fetch with row locks inside the transaction before decrementing.
        products = {
            p.id: p
            for p in Product.objects.select_for_update().filter(id__in=self._merged.keys())
        }
        total = Decimal("0")
        order = Order.objects.create(
            user=self.context["request"].user,
            shipping_address=validated_data["shipping_address"],
            city=validated_data["city"],
            phone=validated_data["phone"],
        )
        for product_id, quantity in self._merged.items():
            product = products[product_id]
            if quantity > product.stock:
                raise serializers.ValidationError(
                    f"Only {product.stock} unit(s) of '{product.name}' are in stock."
                )
            product.stock -= quantity
            product.save(update_fields=["stock", "updated_at"])
            OrderItem.objects.create(
                order=order,
                product=product,
                product_name=product.name,
                price=product.price,
                quantity=quantity,
            )
            total += product.price * quantity
        order.total_amount = total
        order.save(update_fields=["total_amount", "updated_at"])
        return order
