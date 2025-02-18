let selectedUser = '';
let ws;
const chatContainer = document.getElementById('chat-container');
let isPageRefreshing = false;
let page = 0;
const messagesPerPage = 10;
let isLoading = false;
let notificationPermission = false;
let hasMoreMessages = true;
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
    if (isLoadingMessages || !hasMoreMessages) return;

    const chatContainer = document.getElementById('chat-container');
    if (!chatContainer) return;

    isLoadingMessages = true;
    const currentOffset = document.querySelectorAll('.message')?.length || 0;
    const scrollHeightBefore = chatContainer.scrollHeight;
    const scrollPositionBefore = chatContainer.scrollTop;

    fetch(`/chat/history?user=${selectedUser}&offset=${currentOffset}&limit=10`, {
        credentials: 'include'
    })
    .then(response => response.json())
    .then(messages => {
        if (messages.length > 0) {
            const currentUserEmail = localStorage.getItem('currentUserEmail');
            
            // Reverse the order of the messages
            messages.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());

            messages.forEach(message => {
                const messageType = message.sender === currentUserEmail ? 'sent' : 'received';
                const messageDate = new Date(message.time);
                const messageDiv = document.createElement('div');
                messageDiv.className = `message ${messageType}`;
                messageDiv.innerHTML = `
                    <div class="message-content">
                        <div class="message-text">${message.content}</div>
                        <div class="message-meta">
                            <span class="message-date">${messageDate.toLocaleDateString()}</span>
                            <span class="message-time">${messageDate.toLocaleTimeString()}</span>
                        </div>
                    </div>
                `;
                chatContainer.prepend(messageDiv);
            });

            hasMoreMessages = messages.length === 10;

            chatContainer.scrollTop = scrollPositionBefore + (chatContainer.scrollHeight - scrollHeightBefore);
        } else {
            hasMoreMessages = false;
        }
    })
    .finally(() => {
        isLoadingMessages = false;
    });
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
    const currentUserEmail = localStorage.getItem('currentUserEmail');
    const messageType = message.sender === currentUserEmail ? 'sent' : 'received';
    const messageDate = new Date(message.time);
    
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${messageType}`;
    messageDiv.innerHTML = `
        <div class="message-content">
            <div class="message-text">${message.content}</div>
            <div class="message-meta">
                <span class="message-date">${messageDate.toLocaleDateString()}</span>
                <span class="message-time">${messageDate.toLocaleTimeString()}</span>
            </div>
        </div>
    `;
    chatContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}


function connectWebSocket() {
    fetch('/check-auth', {
        method: 'GET',
        credentials: 'include'
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Not authenticated');
        }
        return response.json();
    })
    .then(userData => {
        localStorage.setItem('currentUserEmail', userData.email);
        
        ws = new WebSocket('ws://localhost:8080/ws');
        
        ws.onopen = function() {
            console.log('WebSocket connection established');
            requestUserList();
            requestNotificationPermission(); // Request permission immediately
        };

        let typingTimer;

        document.getElementById('messageInput').addEventListener('input', function() {
            if (selectedUser) {
        
                const message = {
                    type: 'typing-status',
                    receiver: selectedUser,
                    status: 'typing'
                };
                ws.send(JSON.stringify(message));


                clearTimeout(typingTimer);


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
            
            if (message.type === 'chat-message') {
                // Show notification regardless of chat window state
                if (message.sender !== localStorage.getItem('currentUserEmail')) {
                    showNotification(message.sender, message.content);
                    showInPageNotification(message.sender);
                }
                
                // Only update chat window if it's the current conversation
                if (message.sender === selectedUser || message.receiver === selectedUser) {
                    displayMessage(message, message.sender === selectedUser ? 'received' : 'sent');
                }
            } else if (message.type === 'user-status' || message.type === 'user-list') {
                updateUserList(message.users);
            } else if (message.type === 'user-joined' || message.type === 'user-left' || message.type === 'user-registered') {
                requestUserList();
            } else if (message.type === 'typing-status') {
                handleTypingStatus(message);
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
    })
    .catch(error => {
        console.error('Auth check failed:', error);
    });
}window.addEventListener('beforeunload', () => {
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
    if (!users || !Array.isArray(users)) {
        return;
    }

    const userList = document.getElementById('userList');
    if (!userList) {
        console.log('UserList element not found, skipping update');
        return;
    }
    if (users.length > 0) {
        userList.innerHTML = '';
        users.forEach(user => {
            if (user && user.nickname) {
                const li = document.createElement('li');
                li.textContent = user.nickname;
                li.classList.add('user-list-item');
                li.classList.add(user.isOnline ? 'online' : 'offline');
                li.onclick = () => selectUser(user.nickname, user.isOnline);
                userList.appendChild(li);
            }
        });
    }
}


document.getElementById('send').addEventListener('click', function() {
    const messageInput = document.getElementById('messageInput');
    const content = messageInput.value.trim();
    const currentUserEmail = localStorage.getItem('currentUserEmail');

    if (!selectedUser || !content) {
        alert('Please select a user and enter a message.');
        return;
    }

    const message = {
        type: 'chat-message',
        sender: currentUserEmail, 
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

        chatContainer.innerHTML = '';
        hasMoreMessages = true;

        history.pushState({}, '', '/chat');
        router();

        // Fetch most recent messages first
        fetch(`/chat/history?user=${selectedUser}&offset=0&limit=${messagesPerPage}`, {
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

            messages.sort((a, b) => new Date(a.time).getTime() - new Date(b.time).getTime());
    
            // Display messages in chronological order
            messages.forEach(message => {
                const messageType = message.sender === currentUser ? 'sent' : 'received';
                displayMessage(message, messageType);
            });
            // Scroll to bottom to show newest messages
            chatContainer.scrollTop = chatContainer.scrollHeight;
        })
        .catch(error => {
            console.error('Error fetching chat history:', error);
        });

        document.getElementById('messageInput').placeholder = `Message ${user}`;
    });
}

function handleLogout() {
    if (ws && ws.readyState === WebSocket.OPEN) {
        const message = {
            type: 'user-status',
            status: 'offline'
        };
        ws.send(JSON.stringify(message));
        ws.close();
    }
    
    fetch('/logout', {
        method: 'POST',
        credentials: 'include'
    }).then(() => {
        window.location.href = '/';
    });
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

function requestNotificationPermission() {
    if ("Notification" in window) {
        Notification.requestPermission().then(permission => {
            notificationPermission = permission === "granted";
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    requestNotificationPermission();
    initializeScrollListener();
});

document.addEventListener('DOMContentLoaded', () => {
    fetch('/check-auth', {
        method: 'GET',
        credentials: 'include'
    })
    .then(response => {
        if (response.ok) {
            requestNotificationPermission();
            connectWebSocket();
            requestUserList();
            
            const logoutButton = document.getElementById('logout-button');
            if (logoutButton) {
                logoutButton.addEventListener('click', handleLogout);
            }
        }
    })
    .catch(error => {
        console.error('Auth check failed:', error);
    });
});

function showNotification(messageSender, messageContent) {

    if (notificationPermission && document.hidden) {
        new Notification(`New message from ${messageSender}`, {
            body: messageContent
        });
    }
    

    const notification = document.createElement('div');
    notification.classList.add('notification-alert');
    notification.textContent = `New message from ${messageSender}`;
    document.body.appendChild(notification);
    

    setTimeout(() => {
        notification.remove();
    }, 5000);
}
function showInPageNotification(messageSender) {
    console.log(`Showing notification for message from: ${messageSender}`);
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
    }, 8000);
}

function handleTypingStatus(message) {
    const typingIndicator = document.getElementById('typing-indicator') || createTypingIndicator();
    if (message.status === 'typing') {
        typingIndicator.style.display = 'block';
        typingIndicator.textContent = `${message.sender} is typing...`;
    } else {
        typingIndicator.style.display = 'none';
    }
}

function handleChatMessage(message) {
    if (message.sender === selectedUser || message.receiver === selectedUser) {
        displayMessage(message, message.sender === selectedUser ? 'received' : 'sent');
        

        if (message.sender !== selectedUser) {
            showInPageNotification(message.sender);
        }

        if (document.hidden) {
            showNotification(message.sender, message.content);
        }
    }
}

document.getElementById('messageInput').addEventListener('keypress', function(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        const messageInput = this;
        const content = messageInput.value.trim();
        const currentUserEmail = localStorage.getItem('currentUserEmail');

        if (!selectedUser || !content) {
            alert('Please select a user and enter a message.');
            return;
        }

        const message = {
            type: 'chat-message',
            sender: currentUserEmail,
            receiver: selectedUser,
            content: content,
            time: new Date().toISOString(),
        };

        ws.send(JSON.stringify(message));
        displayMessage(message, 'sent');
        messageInput.value = '';
    }
});


function createTypingIndicator() {
    const indicator = document.createElement('div');
    indicator.id = 'typing-indicator';
    indicator.className = 'typing-indicator';
    chatContainer.appendChild(indicator);
    return indicator;
}
