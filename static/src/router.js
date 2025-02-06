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
    
    // First check authentication status
    fetch('/check-auth', {
        method: 'GET',
        credentials: 'include',
        headers: {
            'Accept': 'application/json'
        }
    })
    .then(response => {
        if (response.ok) {
            // User is authenticated
            if (path === '/' || path === '/login' || path === '/register') {
                // Redirect to home if trying to access auth pages while logged in
                navigateTo('/home');
            } else {
                // For other valid routes, show the requested page
                const route = Routes[path];
                if (route) {
                    route();
                } else {
                    navigateTo('/home');
                }
            }
        } else {
            // User is not authenticated
            if (path === '/' || path === '/login' || path === '/register') {
                // Allow access to auth pages
                const route = Routes[path];
                if (route) route();
            } else {
                // Redirect to root for any other page
                navigateTo('/');
            }
        }
    })
    .catch(() => {
        // On error, redirect to root
        navigateTo('/');
    });
}document.addEventListener('DOMContentLoaded', () => {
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
