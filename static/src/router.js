window.navigateTo = navigateTo;

function navigateTo(route) {
    history.pushState({}, '', route);
    if (Routes[route]) {
        Routes[route](); 

        if (route === '/home') {
            fetchPosts();
        }

    } else {
        navigateTo('/error');
    }
}

const Routes = {
    '/': showLoginRegisterPage,
    '/login': showLoginPage,
    '/register': showRegisterPage,
    '/home': showHomePage,
    '/profile': showProfilePage,
    '/create-post': showCreatePostPage,
    '/chat': showChatPage,
    '/error': showErrorPage,
};;
function hideAllPages() {
    const pages = [
        'loginRegisterContainer',
        'home-page',
        'profile-page',
        'posts-page',
        'create-post-page',
        'chat-page' ,
        'error-page' ,
    ];
    pages.forEach(page => {
        const element = document.getElementById(page);
        if (element) element.style.display = 'none';
    });
}

function showErrorPage() {
    hideAllPages();
    document.getElementById('error-page').style.display = 'block';
    document.getElementById('sidebar').style.display = 'none';
    document.getElementById('right-sidebar').style.display = 'none';
}

function hideErrroPage (router) {
    document.getElementById('error-container').style.display = 'none';
}
function showChatPage() {
    hideAllPages();
    document.getElementById('chat-page').style.display = 'block';
    document.getElementById('sidebar').style.display = 'block';
}

function showLoginRegisterPage() {
    hideAllPages();
    document.getElementById('loginRegisterContainer').style.display = 'block';
    document.getElementById('login-form-container').style.display = 'block'; // Show login form by default
    document.getElementById('sidebar').style.display = 'none';
    document.getElementById('right-sidebar').style.display = 'none';
    document.getElementById('showLogin').style.display = 'block';
    document.getElementById('showRegister').style.display = 'block';
}
function showLoginPage() {
    hideAllPages();
    document.getElementById('loginRegisterContainer').style.display = 'block';
    document.getElementById('login-form-container').style.display = 'block';
    document.getElementById('register-form-container').style.display = 'none';
    document.getElementById('sidebar').style.display = 'none';
    document.getElementById('right-sidebar').style.display = 'none';
}

function showRegisterPage() {
    hideAllPages();
    document.getElementById('loginRegisterContainer').style.display = 'block';
    document.getElementById('register-form-container').style.display = 'block';
    document.getElementById('login-form-container').style.display = 'none';
    document.getElementById('sidebar').style.display = 'none';
    document.getElementById('right-sidebar').style.display = 'none';

}

function showHomePage() {
    hideAllPages();
    document.getElementById('home-page').style.display = 'block';
    document.getElementById('sidebar').style.display = 'block';
    document.getElementById('right-sidebar').style.display = 'block';
    document.getElementById('showLogin').style.display = 'none';
    document.getElementById('showRegister').style.display = 'none';
    fetchPosts();
    
}

function showProfilePage() {
    hideAllPages();
    document.getElementById('profile-page').style.display = 'block';
    document.getElementById('sidebar').style.display = 'block';
    document.getElementById('right-sidebar').style.display = 'block';

}


function showCreatePostPage() {
    hideAllPages();
    document.getElementById('create-post-page').style.display = 'block';
    document.getElementById('sidebar').style.display = 'block';
    document.getElementById('right-sidebar').style.display = 'block';

}

function showChatPage() {
    hideAllPages();
    document.getElementById('chat-page').style.display = 'block';
    document.getElementById('sidebar').style.display = 'block';
    document.getElementById('right-sidebar').style.display = 'block';
}

function router() {
    const path = window.location.pathname;
    
    if (!Routes[path] && path !== '/error') {
        fetch('/500', {
            method: 'GET',
            credentials: 'include'
        }).then(response => {
            if (response.status === 500) {
                document.querySelector('.error-code').textContent = '500';
                document.querySelector('.error-message').textContent = 'Internal Server Error';
            } else {
                document.querySelector('.error-code').textContent = '404';
                document.querySelector('.error-message').textContent = 'Page not found';
            }
            showErrorPage();
        });
        return;
    }
    // If path is login-related, show those pages directly without auth check
    if (path === '/' || path === '/login' || path === '/register') {
        const route = Routes[path];
        if (route) route();
        return;
    }

    // For other pages, check authentication
    fetch('/profile', {
        method: 'GET',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(response => {
        if (response.ok) {
            const route = Routes[path] || Routes['/error'];
            if (route) route();
        } else {
            navigateTo('/');
        }
    })
    .catch(() => {
        navigateTo('/');
    });
}
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.sidebar a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = e.target.getAttribute('data-page');
            if (page === 'logout') {
                handleLogout();
                return;
            }
            history.pushState(null, '', `/${page}`);
            Routes[`/${page}`]();
        });
    });
});

window.addEventListener('popstate', router);
window.addEventListener('DOMContentLoaded', router);
