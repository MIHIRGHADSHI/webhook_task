from rest_framework import serializers

from .models import Task


class WebhookSerializer(serializers.Serializer):
    id = serializers.CharField(max_length=160)
    channel = serializers.ChoiceField(choices=Task.Channel.choices)
    message = serializers.CharField(max_length=10000, trim_whitespace=True)
    sender = serializers.CharField(max_length=254, required=False, allow_blank=True, default='')


class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = ('id', 'external_id', 'channel', 'sender', 'message', 'priority', 'status', 'created_at')
