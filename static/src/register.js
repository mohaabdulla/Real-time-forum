document.getElementById('register-form').addEventListener('submit', async (event) => {
    event.preventDefault();

    const nickname = document.getElementById('Nickname').value;
    const firstName = document.getElementById('First-Name').value;
    const lastName = document.getElementById('Last-Name').value;
    const email = document.getElementById('email').value;
    const gender = document.querySelector('input[name="gender"]:checked').value;
    const age = parseInt(document.getElementById('age').value);
    const password = document.getElementById('password').value;
    
    try {
        const response = await fetch('/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ nickname, firstName, lastName, email, gender, age, password }),
        });

        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
            const data = await response.json();
            if (!response.ok) {
                console.error(`Error: ${data.message}`);
                history.pushState({}, '', '/');
                router(); 
            } else {
                console.log(`Success: ${data.message}`);
                history.pushState({}, '', '/home');
                router(); 
            }
        } else {
            const text = await response.text();
            console.error(`Error: ${text}`);
        }
    } catch (error) {
        console.error(`Unexpected error: ${error.message}`);
    }
});