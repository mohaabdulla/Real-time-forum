function fetchPosts() {
    fetch('/posts-data', {
        method: 'POST',
        credentials: 'include',
        headers: {
            'Content-Type': 'application/json'
        }
    })
    .then(response => response.json())
    .then(posts => {
        const targetContainer = document.getElementById('all-posts-container');
        const postsHTML = posts.map(post => `
            <div class="post-card">
                <h3>${post.title}</h3>
                <div class="post-content">${post.content}</div>
                <div class="post-meta">
                    <div class="author">
                        <strong>Posted by:</strong> ${post.nickname}
                    </div>
                    <div class="date">
                        ${new Date(post.created_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                        })}
                    </div>
                </div>
                <div class="post-categories">
                    ${post.categories.map(category => 
                        `<span class="category-tag">${category}</span>`
                    ).join('')}
                </div>
                <button onclick="toggleComments(${post.id})" class="view-comments-btn">
                    View Comments
                </button>
                <div id="comments-${post.id}" class="comments-section" style="display: none;">
                    <div id="comments-list-${post.id}" class="comments-list"></div>
                    <div class="comment-form">
                        <textarea 
                            id="comment-content-${post.id}" 
                            placeholder="Share your thoughts..."
                        ></textarea>
                        <button onclick="submitComment(${post.id})" class="submit-comment-btn">
                            Post Comment
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        targetContainer.innerHTML = postsHTML || '<p>No posts available</p>';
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
    document.getElementById('right-sidebar').style.display = 'none';

    fetchPosts();
}
