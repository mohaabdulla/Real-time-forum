const routes = {
    '/': showLoginRegisterPage,
    '/login': showLoginPage,
    '/register': showRegisterPage,
    '/home': showHomePage,
};

function router() {
    const path = window.location.pathname;
    const route = routes[path] || routes['/'];
    route();
}

function showLoginRegisterPage() {
    document.getElementById('loginRegisterContainer').style.display = 'block';
    document.getElementById('home-page').style.display = 'none';
    document.getElementById('protected-content').style.display = 'none';
}

function showLoginPage() {
    document.getElementById('loginRegisterContainer').style.display = 'block';
    document.getElementById('login-form-container').style.display = 'block';
    document.getElementById('register-form-container').style.display = 'none';
    document.getElementById('home-page').style.display = 'none';
    document.getElementById('protected-content').style.display = 'none';
}

function showRegisterPage() {
    document.getElementById('loginRegisterContainer').style.display = 'block';
    document.getElementById('login-form-container').style.display = 'none';
    document.getElementById('register-form-container').style.display = 'block';
    document.getElementById('home-page').style.display = 'none';
    document.getElementById('protected-content').style.display = 'none';
}

function showHomePage() {
    document.getElementById('loginRegisterContainer').style.display = 'none';
    document.getElementById('home-page').style.display = 'block';
    document.getElementById('protected-content').style.display = 'none';
}

window.addEventListener('popstate', router);
window.addEventListener('DOMContentLoaded', router);
