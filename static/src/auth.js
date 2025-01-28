const loginButton = document.getElementById('showLogin');
const registerButton = document.getElementById('showRegister');
const loginFormContainer = document.getElementById('login-form-container');
const registerFormContainer = document.getElementById('register-form-container');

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
            // Remove the automatic redirect
        } else {
            document.getElementById('logout-button').style.display = 'none';
            document.getElementById('showLogin').style.display = 'block';
            document.getElementById('showRegister').style.display = 'block';
        }
    } catch (error) {
        console.log('Auth check failed:', error);
    }
}


// Check auth status on page load and URL changes
document.addEventListener('DOMContentLoaded', checkAuthStatus);
window.addEventListener('popstate', checkAuthStatus);

// Add URL change detection
let lastUrl = location.href; 
new MutationObserver(() => {
    const url = location.href;
    if (url !== lastUrl) {
        lastUrl = url;
        checkAuthStatus();
    }
}).observe(document, {subtree: true, childList: true});
