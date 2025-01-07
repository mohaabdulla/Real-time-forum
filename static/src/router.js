const routes = {
    '/': showLoginAndRegister,
    '/home': showHome,
};

function router() {
    const path = window.location.pathname;
    const route = routes[path] || routes['/'];
    route();
}

function showLoginAndRegister() {
    document.getElementById('login-form').style.display = 'block';
    document.getElementById('register-form').style.display = 'block';
    document.getElementById('home-content').style.display = 'block';
}

function showHome() {
    document.getElementById('login-form').style.display = 'none';
    document.getElementById('register-form').style.display = 'none';
    document.getElementById('home-content').style.display = 'block';
}

// Listen for navigation events
window.addEventListener('popstate', router);
window.addEventListener('DOMContentLoaded', router);
