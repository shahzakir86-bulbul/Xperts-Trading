importScripts('https://www.gstatic.com/firebasejs/9.22.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/9.22.0/firebase-messaging-compat.js');

firebase.initializeApp({
    apiKey: "AIzaSyDc08UwhsjoDtlb0Cnobm4IA2cwGaFR4iU",
    authDomain: "xperts-trading.firebaseapp.com",
    databaseURL: "https://xperts-trading-78d20-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "xperts-trading",
    storageBucket: "xperts-trading.firebasestorage.app",
    messagingSenderId: "340376941181",
    appId: "1:340376941181:web:3971f70dff821c28017714"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
    const title = payload.notification?.title || payload.data?.title || "New Diesel Order!";
    const body = payload.notification?.body || payload.data?.body || "New booking received on Xperts Trading.";
    self.registration.showNotification(title, {
        body: body,
        icon: "https://cdn-icons-png.flaticon.com/512/2933/2933921.png",
        badge: "https://cdn-icons-png.flaticon.com/512/2933/2933921.png",
        vibrate: [200, 100, 200],
        tag: "xperts-order-" + Date.now(),
        data: payload.data || {}
    });
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
            for (const client of clientList) {
                if ('focus' in client) return client.focus();
            }
            if (clients.openWindow) return clients.openWindow('/');
        })
    );
});