document.querySelector('[data-page="chat"]').addEventListener('click', function() {
    ws.send(JSON.stringify({ type: 'user-list' }));
});

ws.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.type === 'user-list') {
        const userList = document.getElementById('userList');
        userList.innerHTML = '';
        message.users.forEach(user => {
            const li = document.createElement('li');
            li.textContent = user;
            li.onclick = () => initializeChat(user);
            userList.appendChild(li);
        });
    }
}

function initializeChat(selectedUser) {
    document.getElementById('messageInput').placeholder = `Message ${selectedUser}`;
    document.getElementById('chat-container').innerHTML = '';
    window.selectedUser = selectedUser;

    fetch(`/chat/history?user=${selectedUser}`)
        .then(response => response.json())
        .then(messages => {
            messages.forEach(msg => {
                const type = msg.sender === selectedUser ? 'received' : 'sent';
                displayMessage(msg, type);
            });
        });
}