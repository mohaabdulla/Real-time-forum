const loginButton = document.getElementById('showLogin');
const registerButton = document.getElementById('showRegister');
const loginFormContainer = document.getElementById('login-form-container');
const registerFormContainer = document.getElementById('register-form-container');

// Add click event listeners to the buttons
loginButton.addEventListener('click', () => {
    loginFormContainer.style.display = 'block';
    registerFormContainer.style.display = 'none';
});

registerButton.addEventListener('click', () => {
    loginFormContainer.style.display = 'none';
    registerFormContainer.style.display = 'block';
});

async function checkAuthStatus() {
    try {
        const response = await fetch('/check-auth', {
            method: 'GET',
            credentials: 'include'
        });
        
        if (response.ok) {
            document.getElementById('logout-button').style.display = 'block';
            document.getElementById('showLogin').style.display = 'none';
            document.getElementById('showRegister').style.display = 'none';
            history.pushState({}, '', '/home');
            router();
        }
    } catch (error) {
        console.log('Not authenticated');
    }
}

document.addEventListener('DOMContentLoaded', checkAuthStatus);
