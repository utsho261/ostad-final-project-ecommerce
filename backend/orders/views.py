from django.shortcuts import get_object_or_404
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Order, Payment
from .serializers import OrderCreateSerializer, OrderSerializer, PaymentSerializer


class OrderViewSet(viewsets.ModelViewSet):
    """Authenticated orders. Users only ever see their own orders."""

    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        return (
            Order.objects.filter(user=self.request.user)
            .prefetch_related("items")
            .select_related("payment")
        )

    def get_serializer_class(self):
        if self.action == "create":
            return OrderCreateSerializer
        return OrderSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)


class PaymentViewSet(viewsets.ModelViewSet):
    """Simulated payments: create for an own order, then confirm (mock online).

    - POST /api/payments/            {"order": <id>, "method": "cod"|"online"}
    - POST /api/payments/<id>/confirm/   marks completed + order confirmed
    No real money moves; see Payment model docstring.
    """

    serializer_class = PaymentSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ["get", "post", "head", "options"]

    def get_queryset(self):
        return Payment.objects.filter(order__user=self.request.user).select_related("order")

    def create(self, request, *args, **kwargs):
        order_id = request.data.get("order")
        method = request.data.get("method", Payment.Method.COD)
        if method not in Payment.Method.values:
            return Response({"method": ["Invalid payment method."]}, status=status.HTTP_400_BAD_REQUEST)
        order = get_object_or_404(Order, id=order_id, user=request.user)
        payment, created = Payment.objects.get_or_create(
            order=order,
            defaults={"method": method, "amount": order.total_amount},
        )
        return Response(
            PaymentSerializer(payment).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )

    @action(detail=True, methods=["post"])
    def confirm(self, request, pk=None):
        payment = self.get_object()
        if payment.status != Payment.Status.COMPLETED:
            payment.status = Payment.Status.COMPLETED
            payment.save(update_fields=["status", "updated_at"])
            if payment.order.status == Order.Status.PENDING:
                payment.order.status = Order.Status.CONFIRMED
                payment.order.save(update_fields=["status", "updated_at"])
        return Response(PaymentSerializer(payment).data)
