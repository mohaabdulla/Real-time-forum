let selectedUser = '';
let ws;
const chatContainer = document.getElementById('chat-container');
let isPageRefreshing = false;
let page = 0;
const messagesPerPage = 10;
let isLoading = false;
let hasMoreMessages = true;
let notificationPermission = false;

window.addEventListener('beforeunload', () => {
    isPageRefreshing = true;
});

function throttle(func, limit) {
    let inThrottle;
    return function() {
        const args = arguments;
        const context = this;
        if (!inThrottle) {
            func.apply(context, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    }
}

function requestNotificationPermission() {
    if ("Notification" in window) {
        Notification.requestPermission().then(permission => {
            notificationPermission = permission === "granted";
        });
    }
}

chatContainer.addEventListener('scroll', throttle(function() {
    if (chatContainer.scrollTop === 0 && !isLoading && hasMoreMessages) {
        loadMoreMessages();
    }
}, 500));

async function loadMoreMessages() {
    isLoading = true;
    page++;

    try {
        const response = await fetch(`/chat/history?user=${selectedUser}&page=${page}&limit=${messagesPerPage}`, {
            credentials: 'include'
        });
        const messages = await response.json();

        if (messages.length < messagesPerPage) {
            hasMoreMessages = false;
        }

        messages.reverse().forEach(message => {
            const messageType = message.sender === currentUser ? 'sent' : 'received';
            displayMessage(message, messageType);
        });

    } catch (error) {
        console.error('Error loading more messages:', error);
    } finally {
        isLoading = false;
    }
}

function prependMessage(message, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.innerHTML = `
        <div class="message-content">${message.content}</div>
        <div class="message-time">${new Date(message.time).toLocaleTimeString()}</div>
    `;
    chatContainer.insertBefore(messageDiv, chatContainer.firstChild);
}

function displayMessage(message, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.innerHTML = `
        <div class="message-content">${message.content}</div>
        <div class="message-time">${new Date(message.time).toLocaleTimeString()}</div>
    `;
    chatContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

function connectWebSocket() {
    ws = new WebSocket('ws://localhost:8080/ws');

    ws.onopen = function() {
        console.log('WebSocket connection established');

        requestUserList();
    };

    ws.onmessage = function(event) {
        const message = JSON.parse(event.data);

        if (message.type === 'user-list') {
            updateUserList(message.users);
        } else if (message.type === 'chat-message') {
            const currentUser = document.getElementById('userList').getAttribute('data-current-user');
            const messageType = message.sender === currentUser ? 'sent' : 'received';
            displayMessage(message, messageType);


            if (messageType === 'received' && notificationPermission && document.hidden) {
                new Notification('New Message', {
                    body: `${message.sender}: ${message.content}`
                });
            }
        }
    };

    ws.onerror = function(error) {
        console.error('WebSocket error:', error);
    };

    ws.onclose = function() {
        console.log('WebSocket connection closed');
    };
}

function requestUserList() {
    const message = {
        type: 'request-user-list'
    };
    ws.send(JSON.stringify(message));
}

function updateUserList(users) {
    const userList = document.getElementById('userList');
    userList.innerHTML = ''; // Clear the previous list (if any)

    users.forEach(user => {
        const li = document.createElement('li');
        li.textContent = user.nickname;
        li.classList.add('user-list-item');
        if (user.isOnline) {
            li.classList.add('online');
        }
        li.onclick = () => selectUser(user.nickname, user.isOnline);
        userList.appendChild(li);
    });
}

async function initializeWebSocket() {
    const response = await fetch('/check-auth', {
        method: 'GET',
        credentials: 'include'
    });

    if (response.ok) {
        connectWebSocket();
        requestNotificationPermission();
    }
}

document.addEventListener('DOMContentLoaded', initializeWebSocket);

document.getElementById('send').addEventListener('click', function() {
    const messageInput = document.getElementById('messageInput');
    const content = messageInput.value.trim();

    if (!selectedUser || !content) {
        alert('Please select a user and enter a message.');
        return;
    }

    const message = {
        type: 'chat-message',
        receiver: selectedUser,
        content: content,
        time: new Date().toISOString(),
    };

    ws.send(JSON.stringify(message));
    displayMessage(message, 'sent');
    messageInput.value = '';
});

function selectUser(user, isOnline) {
    if (!isOnline) {
        alert('This user is currently offline. You can only send messages to online users.');
        return;
    }

    fetch(`/api/user-email?nickname=${user}`, {
        credentials: 'include'
    })
    .then(response => response.json())
    .then(data => {
        selectedUser = data.email;
        const currentUser = document.getElementById('userList').getAttribute('data-current-user');

        page = 0;
        hasMoreMessages = true;
        chatContainer.innerHTML = '';

        history.pushState({}, '', '/chat');
        router();

        fetch(`/chat/history?user=${selectedUser}&page=${page}&limit=${messagesPerPage}`, {
            credentials: 'include'
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(messages => {
            if (messages.length < messagesPerPage) {
                hasMoreMessages = false;
            }
            messages.forEach(message => {
                const messageType = message.sender === currentUser ? 'sent' : 'received';
                displayMessage(message, messageType);
            });
        })
        .catch(error => {
            console.error('Error fetching chat history:', error);
        });

        document.getElementById('messageInput').placeholder = `Message ${user}`;
    });
}