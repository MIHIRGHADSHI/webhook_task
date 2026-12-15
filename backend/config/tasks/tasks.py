from celery import shared_task
from django.db import DatabaseError

from .models import Task


@shared_task
def classify_task(task_id):
    """Mark urgent requests high priority using a small, explainable keyword rule."""
    urgent_words = ('urgent', 'asap', 'immediately', 'emergency', 'critical', 'outage', 'help')
    try:
        task = Task.objects.get(pk=task_id)
    except Task.DoesNotExist:
        return
    text = task.message.casefold()
    task.priority = Task.Priority.HIGH if any(word in text for word in urgent_words) else Task.Priority.NORMAL
    task.status = Task.Status.PROCESSED
    task.save(update_fields=('priority', 'status'))
