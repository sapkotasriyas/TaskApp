/* MyGoals Service Worker — Handles Add-to-Home-Screen notifications & actions */
self.addEventListener('install', (event) => {
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(self.clients.claim());
});

self.addEventListener('notificationclick', (event) => {
    const notification = event.notification;
    const action = event.action || '';
    const data = notification.data || {};
    notification.close();

    event.waitUntil((async () => {
        const allClients = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        if (allClients.length > 0) {
            const client = allClients[0];
            if ('focus' in client) await client.focus();
            if (action && data.taskId) {
                client.postMessage({
                    type: 'MYGOALS_NOTIFICATION_ACTION',
                    payload: {
                        action,
                        taskId: data.taskId,
                        dateKey: data.dateKey
                    }
                });
            }
        } else if (self.clients.openWindow) {
            await self.clients.openWindow('./');
        }
    })());
});

self.addEventListener('push', (event) => {
    let payload = {};
    try {
        payload = event.data ? event.data.json() : {};
    } catch (e) {
        payload = { title: 'MyGoals', body: event.data ? event.data.text() : 'You have a task reminder.' };
    }
    const title = payload.title || 'MyGoals Reminder';
    const options = {
        body: payload.body || '',
        tag: payload.tag || 'mygoals-push',
        data: payload.data || {}
    };
    event.waitUntil(self.registration.showNotification(title, options));
});
