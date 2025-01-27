window.navigateTo = navigateTo;

function navigateTo(route) {
    history.pushState({}, '', route);
    if (Routes[route]) {
        Routes[route](); 

        if (route === '/home') {
            fetchPosts();
        }

    } else {
        console.log('Route not found');
    }
}

const Routes = {
    '/': showLoginRegisterPage,
    '/login': showLoginPage,
    '/register': showRegisterPage,
    '/home': showHomePage,
    '/profile': showProfilePage,
    '/create-post': showCreatePostPage,
    '/chat': showChatPage  
};;
function hideAllPages() {
    const pages = [
        'loginRegisterContainer',
        'home-page',
        'profile-page',
        'posts-page',
        'create-post-page',
        'chat-page'
    ];
    pages.forEach(page => {
        const element = document.getElementById(page);
        if (element) element.style.display = 'none';
    });
}

function showChatPage() {
    hideAllPages();
    document.getElementById('chat-page').style.display = 'block';
    document.getElementById('sidebar').style.display = 'block';
}

function showLoginRegisterPage() {
    hideAllPages();
    document.getElementById('loginRegisterContainer').style.display = 'block';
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
    document.getElementById('logout-button').style.display = 'none';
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
    fetch('/api/profile', {
        method: 'GET',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(response => {
        if (response.ok) {
            // If the user is logged in, go to /home
            const path = window.location.pathname;
            if (path === '/' || path === '/login' || path === '/register') {
                navigateTo('/home');
            } else {
                const route = Routes[path] || Routes['/home'];
                route();
            }
        } else {
            // If the user is not logged in, go to login page
            navigateTo('/');
        }
    })
    .catch(() => {
        // In case of error, redirect to login page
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
