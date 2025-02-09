document.getElementById('register-form').addEventListener('submit', async (event) => {
    event.preventDefault();

    const nickname = document.getElementById('Nickname').value;
    const firstName = document.getElementById('First-Name').value;
    const lastName = document.getElementById('Last-Name').value;
    const email = document.getElementById('email').value;
    const gender = document.querySelector('input[name="gender"]:checked').value;
    const age = parseInt(document.getElementById('age').value);
    const password = document.getElementById('password').value;

    try {
        const response = await fetch('/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ nickname, firstName, lastName, email, gender, age, password }),
        });

        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            const data = await response.json();
            if (!response.ok) {
                document.getElementById('register-message').innerText = data.message;
                history.pushState({}, '', '/');
                router();
            } else {
                localStorage.setItem('currentUserId', data.userId);
                localStorage.setItem('currentUserEmail', data.email);
                document.getElementById('logout-button').style.display = 'none';
                document.getElementById('showLogin').style.display = 'none';
                document.getElementById('showRegister').style.display = 'none';
                document.getElementById('loginRegisterContainer').style.display = 'none';
                document.getElementById('register-message').innerText = data.message;
                history.pushState({}, '', '/home');
                router();
            }
        } else {
            document.getElementById('register-message').innerText = "Server error occurred";
        }
    } catch (error) {
        document.getElementById('register-message').innerText = "An error occurred. Please try again.";
    }
});
