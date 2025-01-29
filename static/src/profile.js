function profile() {
    fetch('/profile', {
        method: 'GET',    headers: {
            'Accept': 'application/json'
        },
        credentials: 'include'
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Failed to fetch profile');
        }
        return response.json();
    })
    .then(profile => {
        const initials = `${profile.firstName[0]}${profile.lastName[0]}`;
        const profileHTML = `
            <div class="profile-card">
                <div class="profile-header">
                    <div class="profile-avatar">
                        ${initials}
                    </div>
                    <h2>${profile.firstName} ${profile.lastName}</h2>
                    <div class="profile-subtitle">@${profile.nickname}</div>
                </div>
                <div class="profile-info">
                    <div class="profile-info-item">
                        <span class="profile-info-label">Nickname</span>
                        <span class="profile-info-value">${profile.nickname}</span>
                    </div>
                    <div class="profile-info-item">
                        <span class="profile-info-label">Email</span>
                        <span class="profile-info-value">${profile.email}</span>
                    </div>
                    <div class="profile-info-item">
                        <span class="profile-info-label">Age</span>
                        <span class="profile-info-value">${profile.age} years</span>
                    </div>
                    <div class="profile-info-item">
                        <span class="profile-info-label">Gender</span>
                        <span class="profile-info-value">${profile.gender}</span>
                    </div>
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
    document.getElementById('right-sidebar').style.display = 'none';
    profile(); 
}
