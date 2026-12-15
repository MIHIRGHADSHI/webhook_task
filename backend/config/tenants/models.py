import secrets

from django.conf import settings
from django.db import models


def generate_api_key():
    return secrets.token_urlsafe(32)


class Tenant(models.Model):
    name = models.CharField(max_length=120, unique=True)
    api_key = models.CharField(max_length=64, unique=True, default=generate_api_key, editable=False)
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='tenant')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name
