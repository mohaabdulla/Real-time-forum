// Get the buttons and form containers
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
