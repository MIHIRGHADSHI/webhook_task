from django.db import IntegrityError, transaction
from rest_framework import generics, permissions, status
from rest_framework.exceptions import AuthenticationFailed
from rest_framework.response import Response
from rest_framework.views import APIView
from drf_spectacular.utils import OpenApiParameter, extend_schema

from tenants.models import Tenant
from .models import Task
from .serializers import TaskSerializer, WebhookSerializer
from .tasks import classify_task


class WebhookView(APIView):
    authentication_classes = []
    permission_classes = [permissions.AllowAny]

    @extend_schema(request=WebhookSerializer, responses={201: TaskSerializer, 200: TaskSerializer})
    def post(self, request):
        api_key = request.headers.get('X-API-Key')
        if not api_key:
            raise AuthenticationFailed('Provide the tenant API key in X-API-Key.')
        try:
            tenant = Tenant.objects.get(api_key=api_key)
        except Tenant.DoesNotExist:
            raise AuthenticationFailed('Invalid tenant API key.')
        serializer = WebhookSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        try:
            with transaction.atomic():
                task, created = Task.objects.get_or_create(
                    tenant=tenant,
                    external_id=data['id'],
                    defaults={key: data[key] for key in ('channel', 'sender', 'message')},
                )
                if created:
                    transaction.on_commit(lambda: _enqueue_classification(task.pk))
        except IntegrityError:
            task = Task.objects.get(tenant=tenant, external_id=data['id'])
            created = False
        return Response(TaskSerializer(task).data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)


def _enqueue_classification(task_id):
    try:
        classify_task.delay(task_id)
    except Exception:
        # Keep incoming webhooks available when Redis is not running locally.
        classify_task(task_id)


class TaskListView(generics.ListAPIView):
    serializer_class = TaskSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        try:
            return Task.objects.filter(tenant=self.request.user.tenant)
        except Tenant.DoesNotExist:
            return Task.objects.none()
