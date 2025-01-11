function profile() {
    fetch('/profile', {
        method: 'GET',
        credentials: 'include'
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Failed to fetch profile');
        }
        return response.json();
    })
    .then(profile => {
        const profileHTML = `
            <div class="profile-card">
                <h3>${profile.firstName} ${profile.lastName}</h3>
                <div class="profile-info">
                    <p><strong>Nickname:</strong> ${profile.nickname}</p>
                    <p><strong>Email:</strong> ${profile.email}</p>
                    <p><strong>Age:</strong> ${profile.age}</p>
                    <p><strong>Gender:</strong> ${profile.gender}</p>
                </div>
            </div>
        `;
        document.getElementById('user-profile').innerHTML = profileHTML;
    })
    .catch(error => {
        console.error('Error:', error);
        document.getElementById('user-profile').innerHTML = '<p>Error loading profile</p>';
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const profileLink = document.querySelector('a[data-page="profile"]');
    if (profileLink) {
        profileLink.addEventListener('click', () => {
            profile();
        });
    }
});

function showProfilePage() {
    hideAllPages();
    document.getElementById('profile-page').style.display = 'block';
    document.getElementById('sidebar').style.display = 'block';
    profile(); 
}
