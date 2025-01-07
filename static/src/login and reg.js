document.getElementById('showLogin').addEventListener('click', function() {
    // Show the login form container
    document.getElementById('loginRegisterContainer').style.display = 'flex';

    // Hide the other form
    document.getElementById('register-form-container').style.display = 'none';
    document.getElementById('login-form-container').style.display = 'block';
});

document.getElementById('showRegister').addEventListener('click', function() {
    // Show the register form container
    document.getElementById('loginRegisterContainer').style.display = 'flex';

    // Hide the other form
    document.getElementById('login-form-container').style.display = 'none';
    document.getElementById('register-form-container').style.display = 'block';
});
