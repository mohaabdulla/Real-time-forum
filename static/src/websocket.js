const ws = new WebSocket('ws://localhost:8080/chat');

document.getElementById('sendButton').addEventListener('click', function() {
    const message = {
        sender: 'user',
        receiver: '',  
        content: document.getElementById('messageInput').value,
        time: new Date().toLocaleTimeString(),
    };

    ws.send(JSON.stringify(message));
    document.getElementById('messageInput').value = ''; 
});


ws.onmessage = function(event) {
    const data = JSON.parse(event.data);
    
    if (data.type === 'user-list') {
        const userList = document.getElementById('userList');
        userList.innerHTML = '';
        data.users.forEach(user => {
            const li = document.createElement('li');
            li.textContent = user;
            li.classList.add('user-list-item');
            li.onclick = () => selectUser(user);
            userList.appendChild(li);
        });
    }
};

function selectUser(username) {
 ng
    selectedUser = username;
    document.getElementById('messageInput').placeholder = `Message ${username}`;
}
