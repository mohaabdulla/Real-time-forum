let selectedUser = '';
const chatContainer = document.getElementById('chat-container');
let isPageRefreshing = false;

// Detect page refresh or close
window.addEventListener('beforeunload', () => {
    isPageRefreshing = true;
});

// Function to display messages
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

// Function to connect to WebSocket
function connectWebSocket() {
    const ws = new WebSocket('ws://localhost:8080/chat');

    ws.onopen = function() {
        console.log('WebSocket connection established');
    };

    ws.onmessage = function(event) {
        const message = JSON.parse(event.data);
        if (message.type === 'user-list') {
            const userList = document.getElementById('userList');
            userList.innerHTML = '';
            message.users.forEach(user => {
                const li = document.createElement('li');
                li.textContent = user;
                li.classList.add('user-list-item');
                li.onclick = () => selectUser(user);
                userList.appendChild(li);
            });
        } else if (message.type === 'chat-message') {
            displayMessage(message, message.sender === document.getElementById('userList').getAttribute('data-current-user') ? 'sent' : 'received');
        }
    };

    ws.onerror = function(error) {
        console.error('WebSocket error:', error);
    };

    ws.onclose = function() {
     
        if (!isPageRefreshing) {
           
            setTimeout(connectWebSocket, 300);
        }
    };

    return ws;
}

// Initialize WebSocket connection
let ws = connectWebSocket();

// Send message
document.getElementById('send').addEventListener('click', function() {
    const messageInput = document.getElementById('messageInput');
    const content = messageInput.value.trim();
    
    // if (!selectedUser) {
    //     alert('Please select a user .');
    //     return;
    // }

    if (!content) {
        alert('Please enter a message.');
        return;
    }
    
    const message = {
        sender: document.getElementById('userList').getAttribute('data-current-user'),
        receiver: selectedUser,
        content: content,
        time: new Date().toISOString(),
        type: 'chat-message'
    };
    
    ws.send(JSON.stringify(message));
    displayMessage(message, 'sent');
    messageInput.value = '';
});

// Select user and load chat history
function selectUser(user) {
    selectedUser = user;
    fetch(`/api/chat-history?user1=${document.getElementById('userList').getAttribute('data-current-user')}&user2=${user}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to fetch chat history');
            }
            return response.json();
        })
        .then(messages => {
            chatContainer.innerHTML = '';
            messages.forEach(message => displayMessage(message, message.sender === document.getElementById('userList').getAttribute('data-current-user') ? 'sent' : 'received'));
        })
        .catch(error => {
            console.error('Error fetching chat history:', error);
            alert('Failed to load chat history. Please try again.');
        });
    document.getElementById('messageInput').placeholder = `Message ${user}`;
}