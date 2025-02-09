
let notificationPermission = false;

export function requestNotificationPermission() {
    if ("Notification" in window) {
        Notification.requestPermission().then(permission => {
            notificationPermission = permission === "granted";
            localStorage.setItem('notificationPermission', permission === "granted");
        });
    }
}

export function showNotification(messageSender, messageContent) {
    const notificationEnabled = localStorage.getItem('notificationPermission') === 'true';
    
    if (notificationEnabled && document.hidden) {
        new Notification(`New message from ${messageSender}`, {
            body: messageContent,
            icon: '/static/images/notification-icon.png'
        });
    }
}

export function showInPageNotification(messageSender) {
    const notification = document.createElement('div');
    notification.classList.add('in-page-notification');
    notification.innerHTML = `
        <p><strong>New message from ${messageSender}</strong></p>
        <button class="close-notification">X</button>
    `;
    document.body.appendChild(notification);

    notification.querySelector('.close-notification').addEventListener('click', () => {
        notification.remove();
    });

    setTimeout(() => {
        notification.remove();
    }, 5000);
}
