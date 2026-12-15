from django.urls import path

from .views import TaskListView, WebhookView

urlpatterns = [
    path('webhook/', WebhookView.as_view(), name='webhook'),
    path('tasks/', TaskListView.as_view(), name='task-list'),
]
