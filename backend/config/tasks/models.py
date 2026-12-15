from django.db import models


class Task(models.Model):
    class Priority(models.TextChoices):
        HIGH = 'HIGH', 'High'
        NORMAL = 'NORMAL', 'Normal'

    class Status(models.TextChoices):
        PENDING = 'PENDING', 'Pending'
        PROCESSED = 'PROCESSED', 'Processed'

    class Channel(models.TextChoices):
        WHATSAPP = 'whatsapp', 'WhatsApp'
        EMAIL = 'email', 'Email'

    tenant = models.ForeignKey('tenants.Tenant', on_delete=models.CASCADE, related_name='tasks')
    external_id = models.CharField(max_length=160)
    channel = models.CharField(max_length=20, choices=Channel.choices)
    sender = models.CharField(max_length=254, blank=True)
    message = models.TextField()
    priority = models.CharField(max_length=10, choices=Priority.choices, default=Priority.NORMAL)
    status = models.CharField(max_length=12, choices=Status.choices, default=Status.PENDING)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=('tenant', 'external_id'), name='unique_tenant_external_message')]
        ordering = ('-created_at',)

    def __str__(self):
        return f'{self.external_id} ({self.tenant})'
