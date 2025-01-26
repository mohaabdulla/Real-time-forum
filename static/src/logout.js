function handleLogout() {
    fetch('/logout', {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(response => {
        if (response.ok) {
            localStorage.clear();
            sessionStorage.clear();
            
            document.getElementById('sidebar').style.display = 'none';
            document.getElementById('right-sidebar').style.display = 'none';

            document.getElementById('logout-button').style.display = 'none';
            
            document.getElementById('showLogin').style.display = 'block';
            document.getElementById('showRegister').style.display = 'block';
            
            document.getElementById('loginRegisterContainer').style.display = 'block';
            
            document.getElementById('home-page').style.display = 'none';
            
            history.pushState({}, '', '/');
            router();
        }
    })
    .catch(error => console.log('Logout failed:', error));
}
