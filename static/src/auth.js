const loginButton = document.getElementById('showLogin');
const registerButton = document.getElementById('showRegister');
const loginFormContainer = document.getElementById('login-form-container');
const registerFormContainer = document.getElementById('register-form-container');
const loginRegisterContainer = document.getElementById('loginRegisterContainer');
const logoutButton = document.getElementById('logout-btn');

window.addEventListener('load', async () => {
    try {
        const response = await fetch('/check-session', {
            credentials: 'include'
        });
        if (response.ok) {
            showAuthenticatedUI();
        } else {
            showUnauthenticatedUI();
        }
    } catch (error) {
        console.error('Session check failed:', error);
        showUnauthenticatedUI();
    }
});

loginButton.addEventListener('click', () => {
    loginRegisterContainer.style.display = 'block';
    loginFormContainer.style.display = 'block';
    registerFormContainer.style.display = 'none';
});

registerButton.addEventListener('click', () => {
    loginRegisterContainer.style.display = 'block';
    loginFormContainer.style.display = 'none';
    registerFormContainer.style.display = 'block';
});

logoutButton.addEventListener('click', async () => {
    try {
        const response = await fetch('/logout', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            credentials: 'include'  // This is crucial for sending cookies
        });
        
        if (response.ok) {
            showUnauthenticatedUI();
            window.location.href = '/';
        }
    } catch (error) {
        console.error('Logout failed:', error);
    }
});

logoutButton.addEventListener('click', async () => {
    try {
        const response = await fetch('/logout', {
            method: 'POST',
            credentials: 'include'
        });
        if (response.ok) {
            window.location.href = '/';
        }
    } catch (error) {
        console.error('Logout failed:', error);
    }
});

function showAuthenticatedUI() {
    loginRegisterContainer.style.display = 'none';
    loginButton.style.display = 'none';
    registerButton.style.display = 'none';
    logoutButton.style.display = 'block';
    document.getElementById('home-page').style.display = 'block';
    document.getElementById('protected-content').style.display = 'block';
}

function showUnauthenticatedUI() {
    loginRegisterContainer.style.display = 'none';
    loginButton.style.display = 'block';
    registerButton.style.display = 'block';
    logoutButton.style.display = 'none';
    document.getElementById('home-page').style.display = 'none';
    document.getElementById('protected-content').style.display = 'none';
}
