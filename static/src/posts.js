function fetchPosts() {
    fetch('/posts-data', {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then((response) => {
        if (!response.ok) {
            throw new Error('Failed to fetch posts');
        }
        return response.json();
    })
    .then((posts) => {
        const postsContainer = document.getElementById('posts-container');
        const allPostsContainer = document.getElementById('all-posts-container');
        const targetContainer = postsContainer || allPostsContainer;

        const postsHTML = posts
            .map((post) => `
                <div class="post-card" id="post-${post.id}">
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
                    <div class="post-actions">
                        <button onclick="toggleComments(${post.id})" class="view-comments-btn">
                            View Comments
                        </button>
                    </div>
                    <div id="comments-${post.id}" class="comments-section" style="display: none;">
                        <div id="comments-list-${post.id}" class="comments-list">
                            <p>Loading comments...</p>
                        </div>
                        <div class="comment-form">
                            <textarea id="comment-content-${post.id}" placeholder="Write your comment..."></textarea>
                            <button onclick="submitComment(${post.id})" class="submit-comment-btn">Add Comment</button>
                        </div>
                    </div>
                </div>
            `)
            .join('');

        targetContainer.innerHTML = postsHTML || '<p>No posts available</p>';
    })
    .catch((error) => {
        console.error('Error:', error);
        const targetContainer = document.getElementById('posts-container') || document.getElementById('all-posts-container');
        targetContainer.innerHTML = '<p>Error loading posts</p>';
    });
}

function toggleComments(postId) {
    const commentsSection = document.getElementById(`comments-${postId}`);
    if (commentsSection.style.display === 'none') {
        commentsSection.style.display = 'block';
        fetchComments(postId);
    } else {
        commentsSection.style.display = 'none';
    }
}

function submitComment(postId) {
    const contentElement = document.getElementById(`comment-content-${postId}`);
    const content = contentElement.value.trim();
    
    if (!content) {
        alert('Please write a comment first');
        return;
    }

    fetch('/add-comment', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
            post_id: postId,
            content: content
        })
    })
    .then(response => {
        if (response.status === 401) {
            throw new Error('Please log in to add comments');
        }
        if (!response.ok) {
            throw new Error('Failed to add comment');
        }
        return response.json();
    })
    .then(() => {
        contentElement.value = '';
        fetchComments(postId);
    })
    .catch(error => {
        alert(error.message || 'Failed to add comment');
    });
}

function fetchComments(postId) {
    const commentsList = document.getElementById(`comments-list-${postId}`);
    commentsList.innerHTML = '<p>Loading comments...</p>';

    fetch(`/comments/${postId}`, {
        credentials: 'include'
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Failed to fetch comments');
        }
        return response.json();
    })
    .then(comments => {
        const commentsArray = Array.isArray(comments) ? comments : [];
        
        if (commentsArray.length === 0) {
            commentsList.innerHTML = '<p>No comments yet. Be the first to comment!</p>';
            return;
        }

        commentsList.innerHTML = commentsArray.map(comment => `
            <div class="comment">
                <p class="comment-content">${comment.content}</p>
                <div class="comment-meta">
                    <small>By ${comment.nickname} on ${new Date(comment.created_at).toLocaleDateString()}</small>
                </div>
            </div>
        `).join('');
    })
    .catch(() => {
        commentsList.innerHTML = '<p>Error loading comments. Please try again.</p>';
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const postsLink = document.querySelector('a[data-page="posts"]');
    if (postsLink) {
        postsLink.addEventListener('click', fetchPosts);
    }
});

function showPostsPage() {
    hideAllPages();
    document.getElementById('posts-page').style.display = 'block';
    document.getElementById('sidebar').style.display = 'block';
    fetchPosts();
}
