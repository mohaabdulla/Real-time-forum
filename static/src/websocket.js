let selectedUser = '';
let ws;
const chatContainer = document.getElementById('chat-container');
let isPageRefreshing = false;
let page = 0;
const messagesPerPage = 10;
let isLoading = false;
let hasMoreMessages = true;
let notificationPermission = false;
let isLoadingMessages = false;
let wsReconnectAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 5;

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
            console.log('Throttled function called');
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

function initializeScrollListener() {
    const messageHistory = document.getElementById('chat-container');



    const throttledLoadMore = throttle(() => {
        if (messageHistory.scrollTop < 100) {
            loadMoreMessages();
        }
    }, 500);

    messageHistory.addEventListener('scroll', throttledLoadMore);
}


function loadMoreMessages() {
    if (isLoadingMessages) return;

    const currentOffset = document.querySelectorAll('.message').length;
    const messageHistory = document.getElementById('chat-container');
    const oldScrollHeight = messageHistory.scrollHeight;

    isLoadingMessages = true;

    fetch(`/chat/history?user=${selectedUser}&offset=${currentOffset}&limit=10`, {
        credentials: 'include'
    })
    .then(response => response.json())
    .then(messages => {
        if (messages.length > 0) {
            const oldMessages = messageHistory.innerHTML;
            messages.forEach(message => {
                const currentUser = document.getElementById('userList').getAttribute('data-current-user');
                const isCurrentUser = message.sender === currentUser;

                const messageElement = `
                    <div class="message ${isCurrentUser ? 'sent' : 'received'}">
                        <div class="message-content">
                            <span class="message-text">${message.content}</span>
                            <span class="message-time">${new Date(message.time).toLocaleTimeString()}</span>
                        </div>
                    </div>
                `;

                messageHistory.innerHTML = messageElement + messageHistory.innerHTML;
            });

            messageHistory.scrollTop = messageHistory.scrollHeight - oldScrollHeight;
        }
    })
    .finally(() => {
        isLoadingMessages = false;
    });
}

document.addEventListener('DOMContentLoaded', () => {
    requestNotificationPermission();
    initializeScrollListener();
});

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
    const currentUserId = localStorage.getItem('currentUserId');
    const messageType = message.sender === currentUserId ? 'sent' : 'received';
    console.log('message sender:', message.sender);
    console.log('currentUserId:', currentUserId);
    console.log('messageType:', messageType);
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${messageType}`;
    messageDiv.innerHTML = `
        <div class="message-content">
            <div class="message-text">${message.content}</div>
            <div class="message-time">${new Date(message.time).toLocaleTimeString()}</div>
        </div>
    `;
    chatContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}



function showInPageNotification(messageSender) {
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

function connectWebSocket() {
    ws = new WebSocket('ws://localhost:8080/ws');

    ws.onopen = function() {
        console.log('WebSocket connection established');

        requestUserList();
        setInterval(requestUserList, 100);
    };

    let typingTimer;

    document.getElementById('messageInput').addEventListener('input', function() {
        if (selectedUser) {
            // Send typing status
            const message = {
                type: 'typing-status',
                receiver: selectedUser,
                status: 'typing'
            };
            ws.send(JSON.stringify(message));

            // Clear previous timer
            clearTimeout(typingTimer);

            // Set new timer to send stopped typing status
            typingTimer = setTimeout(() => {
                const message = {
                    type: 'typing-status',
                    receiver: selectedUser,
                    status: 'stopped'
                };
                ws.send(JSON.stringify(message));
            }, 1000);
        }
    });

    ws.onmessage = function(event) {
        const message = JSON.parse(event.data);
    
        if (message.type === 'user-status') {
            if (message.content === 'online') {
                // Immediately request updated user list
                requestUserList();
                
                // Update UI to show user is online
                const userElements = document.querySelectorAll('.user-list-item');
                userElements.forEach(element => {
                    if (element.textContent === message.sender) {
                        element.classList.add('online');
                    }
                });
            } else if (message.content === 'offline') {
                requestUserList();

                if (selectedUser === message.sender) {
                    alert('This user has logged out and is no longer available for chat.');
                    selectedUser = '';
                    document.getElementById('messageInput').placeholder = 'Select a user to chat';
                }
            }
        } else if (message.type === 'typing-status') {
            const typingIndicator = document.getElementById('typing-indicator');
            if (message.status === 'typing') {
                typingIndicator.style.display = 'block';
                typingIndicator.textContent = `${message.sender} is typing...`;
            } else {
                typingIndicator.style.display = 'none';
            }
        } else if (message.type === 'user-list') {
            updateUserList(message.users);
        } else if (message.type === 'chat-message') {
            const currentUser = document.getElementById('userList').getAttribute('data-current-user');
            const messageType = message.sender === currentUser ? 'sent' : 'received';

            // If the message is for the selected user, display it
            if (message.sender === selectedUser) {
                displayMessage(message, messageType);
            } else {
                // If the user is not in the chat window, show in-page notification
                showInPageNotification(message.sender);
            }
        }
    };
    ws.onerror = function(error) {
        console.error('WebSocket error:', error);
    };

    ws.onclose = function() {
        console.log('WebSocket connection closed');
        if (!isPageRefreshing && wsReconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
            wsReconnectAttempts++;
            setTimeout(connectWebSocket, 1000 * wsReconnectAttempts);
        }
    };
}

// Add event listener for when user leaves/closes the page
window.addEventListener('beforeunload', () => {
    const message = {
        type: 'user-status',
        status: 'offline'
    };
    ws.send(JSON.stringify(message));
});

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


document.addEventListener('DOMContentLoaded', () => {
    requestNotificationPermission();
    connectWebSocket();

    requestUserList();

    document.getElementById('logout-button').addEventListener('click', handleLogout);
});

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

function handleLogout() {
    const message = {
        type: 'user-status',
        status: 'offline'
    };
    if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(message));
    }
    
    fetch('/logout', {
        method: 'POST',
        credentials: 'include'
    }).then(() => {
        window.location.href = '/';
    });
}

function showNotification(messageSender, messageContent) {
    // Browser notification
    if (notificationPermission && document.hidden) {
        new Notification(`New message from ${messageSender}`, {
            body: messageContent
        });
    }
    
    // In-page notification
    const notification = document.createElement('div');
    notification.classList.add('notification-alert');
    notification.textContent = `New message from ${messageSender}`;
    document.body.appendChild(notification);
}


function showInPageNotification(messageSender) {
    const notification = document.createElement('div');
    notification.classList.add('notification-alert');
    notification.textContent = `New message from ${messageSender}`;


    document.body.appendChild(notification);


    setTimeout(() => {
        notification.remove();
    }, 5000);
}

function startHeartbeat() {
    setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'heartbeat' }));
        }
    }, 300); 
}

function checkConnection() {
    if (!ws || ws.readyState === WebSocket.CLOSED) {
        connectWebSocket();
    }
}

setInterval(checkConnection, 5000);
