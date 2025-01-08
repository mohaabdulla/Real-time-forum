const routes = {
    '/': showLoginRegisterPage,
    '/home': showHomePage,
    '/profile': showProfilePage,
    '/messages': showMessagesPage
};

async function router() {
    const path = window.location.pathname;
    const route = routes[path] || routes['/'];

    if (path !== '/' && path !== '/login' && path !== '/register') {
        try {
            const response = await fetch('/check-session', {
                credentials: 'include'
            });
            if (!response.ok) {
                window.location.href = '/';
                return;
            }
        } catch (error) {
            console.error('Session check failed:', error);
            window.location.href = '/';
            return;
        }
    }

    route();
}

function showLoginRegisterPage() {
    document.getElementById('loginRegisterContainer').style.display = 'block';
    document.getElementById('home-page').style.display = 'none';
    document.getElementById('protected-content').style.display = 'none';
}

function showHomePage() {
    document.getElementById('loginRegisterContainer').style.display = 'none';
    document.getElementById('home-page').style.display = 'block';
    document.getElementById('protected-content').style.display = 'none';
}

function showProfilePage() {
    document.getElementById('loginRegisterContainer').style.display = 'none';
    document.getElementById('home-page').style.display = 'none';
    document.getElementById('protected-content').style.display = 'block';
    document.getElementById('profile-page').style.display = 'block';
    document.getElementById('messages-page').style.display = 'none';
}

function showMessagesPage() {
    document.getElementById('loginRegisterContainer').style.display = 'none';
    document.getElementById('home-page').style.display = 'none';
    document.getElementById('protected-content').style.display = 'block';
    document.getElementById('profile-page').style.display = 'none';
    document.getElementById('messages-page').style.display = 'block';
}

window.addEventListener('popstate', router);
window.addEventListener('DOMContentLoaded', router);
