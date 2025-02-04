document.getElementById('login-form').addEventListener('submit', async (event) => {
    event.preventDefault(); 

    const identifier = document.getElementById('identifier').value;
    const password = document.getElementById('login-password').value;

    const loginData = {
        identifier: identifier,
        password: password,
    };

    try {
        const response = await fetch('/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(loginData),
        });

        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            const data = await response.json();
            if (!response.ok) {
                document.getElementById('login-message').innerText = data.message;
            } else {
                localStorage.setItem('currentUserId', data.userId);
                console.log('Stored userId:', data.userId);
                document.getElementById('logout-button').style.display = 'none';
                document.getElementById('showLogin').style.display = 'none';
                document.getElementById('showRegister').style.display = 'none';
                document.getElementById('loginRegisterContainer').style.display = 'none';
                history.pushState({}, '', '/home');
                router();
            }
            
        } else {
            document.getElementById('login-message').innerText = "Server error occurred";
        }
    } catch (error) {
        document.getElementById('login-message').innerText = "An error occurred. Please try again.";
    }
});
