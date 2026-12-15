from django.contrib import admin
from .models import Task


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ('external_id', 'tenant', 'channel', 'priority', 'status', 'created_at')
    list_filter = ('tenant', 'channel', 'priority', 'status')
    search_fields = ('external_id', 'message', 'sender')
