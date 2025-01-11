// Add immediate console log to check if script loads
console.log("Logout script loaded");

const logoutButton = document.getElementById('logout-button');
console.log("Logout button:", logoutButton); 

if (logoutButton) {
    logoutButton.addEventListener('click', async () => {
        console.log("Logout button clicked"); 
        
        try {
            const response = await fetch('/logout', {
                method: 'POST',
                credentials: 'include',
                headers: {
                    'Content-Type': 'application/json'
                }
            });
            
            if (response.ok) {
                localStorage.clear();
                sessionStorage.clear();
                
                document.getElementById('logout-button').style.display = 'none';
                document.getElementById('showLogin').style.display = 'block';
                document.getElementById('showRegister').style.display = 'block';
                document.getElementById('loginRegisterContainer').style.display = 'block';
                document.getElementById('home-page').style.display = 'none';
                
                history.pushState({}, '', '/');
            }
        } catch (error) {
            console.log('Logout failed:', error);
        }
    });
}
