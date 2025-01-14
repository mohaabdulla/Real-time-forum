let selectedUser = '';

const chatContainer = document.getElementById('chat-container');

function displayMessage(message) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${message.sender === currentUser ? 'sent' : 'received'}`;
    messageDiv.innerHTML = `
        <span class="sender">${message.sender}</span>
        <p>${message.content}</p>
        <span class="time">${new Date(message.time).toLocaleTimeString()}</span>
    `;
    chatContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}
const ws = new WebSocket('ws://localhost:8080/chat');

document.getElementById('send').addEventListener('click', function() {
    const messageInput = document.getElementById('messageInput');
    const content = messageInput.value.trim();
    
    if (!content || !window.selectedUser) return;
    
    const message = {
        sender: document.getElementById('userList').getAttribute('data-current-user'),
        receiver: window.selectedUser,
        content: content,
        time: new Date().toLocaleTimeString()
    };
    
    ws.send(JSON.stringify(message));
    displayMessage(message, 'sent');
    messageInput.value = '';
});

function displayMessage(message, type) {
    const chatContainer = document.getElementById('chat-container');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.innerHTML = `
        <div class="message-content">${message.content}</div>
        <div class="message-time">${message.time}</div>
    `;
    chatContainer.appendChild(messageDiv);
    chatContainer.scrollTop = chatContainer.scrollHeight;
}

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
    } else {
        displayMessage(message, 'received');
    }
};

function selectUser(user) {
    window.selectedUser = user;
    fetch(`/api/chat-history?user1=${document.getElementById('userList').getAttribute('data-current-user')}&user2=${user}`)
        .then(response => response.json())
        .then(messages => {
            chatContainer.innerHTML = '';
            messages.forEach(message => displayMessage(message, message.sender === document.getElementById('userList').getAttribute('data-current-user') ? 'sent' : 'received'));
        });
    document.getElementById('messageInput').placeholder = `Message ${user}`;
}