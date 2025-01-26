let selectedUser = '';
let ws; 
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
    ws = new WebSocket('ws://localhost:8080/ws'); 
    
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
        }
        
        
        else if (message.type === 'chat-message') {
            const currentUser = document.getElementById('userList').getAttribute('data-current-user');
            const messageType = message.sender === currentUser ? 'sent' : 'received';
            displayMessage(message, messageType);
        }
    };
    
    ws.onerror = function(error) {
        console.error('WebSocket error:', error);
    };
    
    ws.onclose = function() {
        console.log('WebSocket connection closed');
    };
}


async function initializeWebSocket() {
    const response = await fetch('/check-auth', {
        method: 'GET',
        credentials: 'include'
    });
    
    if (response.ok) {
        connectWebSocket();
    }
}

document.addEventListener('DOMContentLoaded', initializeWebSocket);


document.getElementById('send').addEventListener('click', function() {
    const messageInput = document.getElementById('messageInput');
    const content = messageInput.value.trim();
    

    if (!selectedUser) {
        alert('Please select a user.');
        return;
    }

    if (!content) {
        alert('Please enter a message.');
        return;
    }
    
    const currentUser = document.getElementById('userList').getAttribute('data-current-user');
    const message = {
        sender: currentUser,
        receiver: selectedUser,
        content: content,
        time: new Date().toISOString(),
        type: 'chat-message'
    };
    

    ws.send(JSON.stringify(message));
    displayMessage(message, 'sent'); 
    messageInput.value = ''; 
});


function selectUser(user) {
    selectedUser = user;
    const currentUser = document.getElementById('userList').getAttribute('data-current-user');
    
    chatContainer.innerHTML = '';
    
    fetch(`/chat/history?user=${user}`, {
        credentials: 'include'  // Include credentials for authentication
    })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            return response.json();
        })
        .then(messages => {
            messages.forEach(message => {
                const messageType = message.sender === currentUser ? 'sent' : 'received';
                displayMessage(message, messageType);
            });
        })
        .catch(error => {
            console.error('Error fetching chat history:', error);
        });

    document.getElementById('messageInput').placeholder = `Message ${user}`;
}

