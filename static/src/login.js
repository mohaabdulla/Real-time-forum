document.getElementById('login-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const identifier = document.getElementById('identifier').value;
    const password = document.getElementById('login-password').value;
    const messageElement = document.getElementById('login-message');

    try {
        const response = await fetch('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify({
                identifier: identifier,
                password: password
            })
        });

        const data = await response.json();
        
        if (response.ok) {
            messageElement.innerText = 'Login successful!';
            messageElement.style.color = 'green';
            window.location.href = '/home';
        } else {
            messageElement.innerText = data.message || 'Login failed';
            messageElement.style.color = 'red';
        }
    } catch (error) {
        messageElement.innerText = 'Connection error occurred';
        messageElement.style.color = 'red';
        console.error('Login error:', error);
    }
});
