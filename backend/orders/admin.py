from django.contrib import admin

from .models import Order, OrderItem, Payment


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    readonly_fields = ["product_name", "price", "quantity"]


class PaymentInline(admin.StackedInline):
    model = Payment
    extra = 0


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ["id", "user", "status", "total_amount", "city", "phone", "created_at"]
    list_filter = ["status", "created_at"]
    search_fields = ["user__username", "phone", "city"]
    inlines = [OrderItemInline, PaymentInline]
    list_editable = ["status"]


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):
    list_display = ["transaction_id", "order", "method", "status", "amount", "created_at"]
    list_filter = ["method", "status"]
    search_fields = ["transaction_id", "order__user__username"]
    list_editable = ["status"]
