from django.contrib.auth import get_user_model
from rest_framework.test import APITestCase

from tenants.models import Tenant
from .models import Task


class WebhookAndIsolationTests(APITestCase):
    def setUp(self):
        user_model = get_user_model()
        self.user_a = user_model.objects.create_user(username='acme', password='pass12345')
        self.user_b = user_model.objects.create_user(username='globex', password='pass12345')
        self.tenant_a = Tenant.objects.create(name='Acme', user=self.user_a, api_key='acme-test-key')
        self.tenant_b = Tenant.objects.create(name='Globex', user=self.user_b, api_key='globex-test-key')

    def test_webhook_deduplicates_per_tenant(self):
        payload = {'id': 'msg-1', 'channel': 'whatsapp', 'message': 'Need help urgently', 'sender': '+100'}
        self.client.credentials(HTTP_X_API_KEY='acme-test-key')
        first = self.client.post('/api/webhook/', payload, format='json')
        second = self.client.post('/api/webhook/', payload, format='json')
        self.assertEqual(first.status_code, 201)
        self.assertEqual(second.status_code, 200)
        self.assertEqual(Task.objects.count(), 1)

    def test_task_list_only_returns_authenticated_tenants_tasks(self):
        Task.objects.create(tenant=self.tenant_a, external_id='a1', channel='email', message='A task')
        Task.objects.create(tenant=self.tenant_b, external_id='b1', channel='email', message='B task')
        self.client.force_authenticate(user=self.user_a)
        response = self.client.get('/api/tasks/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual([item['external_id'] for item in response.data], ['a1'])

    def test_urgent_message_is_classified_high(self):
        from .tasks import classify_task
        task = Task.objects.create(tenant=self.tenant_a, external_id='urgent-1', channel='email', message='Emergency outage')
        classify_task(task.pk)
        task.refresh_from_db()
        self.assertEqual(task.priority, Task.Priority.HIGH)
        self.assertEqual(task.status, Task.Status.PROCESSED)
