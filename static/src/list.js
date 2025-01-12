document.querySelector('[data-page="chat"]').addEventListener('click', function() {
    ws.send(JSON.stringify({ type: 'user-list' }));
});
ws.onmessage = (Event) => {
    const message = JSON.parse(Event.data);
    if (message.type === 'user-list') {
        const userList = document.getElementById('userList');
        userList.innerHTML = '';
        message.users.forEach(user => {
            const li = document.createElement('li');
            li.textContent = user;
            userList.appendChild(li);
        });
    }
}