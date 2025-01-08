document.getElementById('register-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const messageElement = document.getElementById('register-message');

    const formData = {
        nickname: document.getElementById('Nickname').value,
        firstName: document.getElementById('First-Name').value,
        lastName: document.getElementById('Last-Name').value,
        email: document.getElementById('email').value,
        gender: document.querySelector('input[name="gender"]:checked').value,
        age: parseInt(document.getElementById('age').value),
        password: document.getElementById('password').value
    };

    try {
        const response = await fetch('/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include',
            body: JSON.stringify(formData)
        });

        const data = await response.json();

        if (response.ok) {
            messageElement.innerText = 'Registration successful!';
            messageElement.style.color = 'green';
            window.location.href = '/home';
        } else {
            messageElement.innerText = data.message || 'Registration failed';
            messageElement.style.color = 'red';
        }
    } catch (error) {
        messageElement.innerText = 'Connection error occurred';
        messageElement.style.color = 'red';
        console.error('Registration error:', error);
    }
});
