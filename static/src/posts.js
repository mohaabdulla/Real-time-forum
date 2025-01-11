function fetchPosts() {
    fetch('/posts', {
        method: 'GET',
        credentials: 'include',
    })
        .then((response) => {
            if (!response.ok) {
                throw new Error('Failed to fetch posts');
            }
            return response.json();
        })
        .then((posts) => {
            const postsHTML = posts
                .map(
                    (post) => `
                    <div class="post-card">
                        <h3>${post.title}</h3>
                        <p>${post.content}</p>
                        <div class="post-meta">
                            <p><strong>Author:</strong> ${post.NickNAme}</p>
                            <p><strong>Posted:</strong> ${new Date(post.created_at).toLocaleDateString()}</p>
                        </div>
                        <div class="post-categories">
                            ${post.categories
                                .map((category) => `<span class="category-tag">${category}</span>`)
                                .join('')}
                        </div>
                    </div>
                `
                )
                .join('');

            document.getElementById('all-posts-container').innerHTML =
                postsHTML || '<p>No posts available</p>';
        })
        .catch((error) => {
            console.error('Error:', error);
            document.getElementById('all-posts-container').innerHTML =
                '<p>Error loading posts</p>';
        });
}

document.addEventListener('DOMContentLoaded', () => {
    const postsLink = document.querySelector('a[data-page="posts"]');
    if (postsLink) {
        postsLink.addEventListener('click', () => {
            fetchPosts();
        });
    }
});

function showPostsPage() {
    hideAllPages();
    document.getElementById('posts-page').style.display = 'block';
    document.getElementById('sidebar').style.display = 'block';
    fetchPosts();
}
