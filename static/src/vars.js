const errorHtml = `
  <div class="error-container fade-in">
    <picture>
      <source srcset="/static/images/error-general.svg" type="image/svg+xml">
      <source srcset="/static/images/error-not-found.svg" type="image/svg+xml">
      <img src="/static/images/error-icon.jpg" alt="Error Icon" class="error-image">
    </picture>
    <h1 class="error-code">{{.ErrorCode}}</h1>
    <p class="error-message">{{.ErrorMessage}}</p>
    <a href="/" class="btn-home"><i class="fas fa-home"></i> Return to Homepage</a>
  </div>
`;

const indexHtml = `
 <header>
        <nav>
            <ul>
                <li><a href="/"><i class="fas fa-home"></i> Home</a></li>

                {{if .isLoggedIn}}
                <div>
                
                    <a href="/profile" class="profile-icon" aria-label="Profile">
                        <div class="menu-icon" id="menu-icon">
                            <img src="/static/images/profile_icon.png" alt="Profile Icon" class="profile-image">
                        </div>
                    </a>
                    
                
               
                    <a href="/posts/create" class="create-post-icon" aria-label="Create Post">
                        <div class="menu-icon" id="create-post-icon">
                            <i class="fas fa-plus-square"></i>
                        </div>
                    </a>
        
            </div>
                {{else}}
                <li><a href="/login"><i class="fas fa-sign-in-alt"></i> Login</a></li>
                <li><a href="/register"><i class="fas fa-user-plus"></i> Register</a></li>
                {{end}}
            </ul>
        </nav>
    </header>

    <div class="layout-container">
        <aside class="vertical-sidebar">
            <nav>
                <ul>
                    <li>
                        
                        <a><i class="fas fa-list"></i><b>Categories</b></a>
                        <div class="category-filter">
                            <form action="/" method="GET">
                                <div class="checkbox-group">
                                    <div class="checkbox-column">
                                        <div class="checkbox-item">
                                            <input type="checkbox" id="tech" name="categories" value="technology">
                                            <label for="tech">Technology</label>
                                        </div>
                                        <div class="checkbox-item">
                                            <input type="checkbox" id="science" name="categories" value="science">
                                            <label for="science">Science</label>
                                        </div>
                                        <div class="checkbox-item">
                                            <input type="checkbox" id="art" name="categories" value="art">
                                            <label for="art">Art</label>
                                        </div>
                                        <div class="checkbox-item">
                                            <input type="checkbox" id="sport" name="categories" value="sport">
                                            <label for="sport">Sport</label>
                                        </div>
                                        <div class="checkbox-item">
                                            <input type="checkbox" id="games" name="categories" value="games">
                                            <label for="games">Games</label>
                                        </div>
                                    </div>
                                </div>
                                <div class="button-group">
                                    <button type="submit" class="filter-button" onclick="return validateForm()">Apply Filters</button>
                                    <button type="button" class="filter-button" onclick="window.location.href='/'">Clear Filters</button>
                                        
                                </div>                                
                            </form>
                        </div>
                     
                    </li>
                    {{if .isLoggedIn}}
                    <li>
                        <a href="/post/myPosts" class="button"><i class="fas fa-user"></i> My Posts</a>
                    </li>
                    <li>
                        <a href="/post/likedPosts" class="button"><i class="fas fa-thumbs-up"></i> Liked Posts</a>
                    </li>
                    <li>
                        <form action="/logout" method="post" style="display:inline;">
                            <button type="submit" class="logout-button"><i class="fas fa-sign-out-alt"></i> Logout</button>
                        </form>
                    </li>
                    {{end}}
                </ul>
            </nav>
        </aside>

        <main class="main-content">
            {{if not .isLoggedIn}}
            <section id="welcome" class="fade-in">
                <h1>Welcome to the Forum</h1>
                <p>Connect with other users, share knowledge, and discuss various topics!</p>
            </section>
            {{end}}
              <section id="latest-posts" class="fade-in">
                <h2><i class="fas fa-clock"></i> {{if .ViewTitle}}{{.ViewTitle}}{{else}}Latest Posts{{end}}</h2>
                  {{range .Posts}}
                  <article class="post-card" onclick="window.location.href='/post/{{.ID}}'">
                      <div class="post-header">
                          <h3><a href="/post/{{.ID}}">{{.Title}}</a></h3>
                          <div class="post-meta">
                              <span class="author"><i class="fas fa-user"></i> {{.Username}}</span>
                              <span class="categories">
                                  <i class="fas fa-tags"></i>
                                  {{range $index, $category := .Categories}}
                                      {{if $index}}, {{end}}{{$category}}
                                  {{end}}
                              </span>
                          </div>
                      </div>

                      <div class="post-content">
                          {{if .ImagePath}}
                          <div class="post-image">
                            <img src="/static/{{.ImagePath}}" alt="Post image">

                          {{end}}
                          <p class="post-text">{{.Content}}</p>
                      </div>

                      <div class="post-footer">
                          <div class="post-stats">
                              <span class="likes"><i class="fas fa-thumbs-up"></i> {{.Likes}}</span>
                              <span class="dislikes"><i class="fas fa-thumbs-down"></i> {{.Dislikes}}</span>
                          </div>
                      </div>
                  </article>
                  {{else}}
                  <p class="NoPost">No posts available yet!</p>
                  {{end}}
              </section>
          </main>
    </div>
`;

const createPostsHtml = `
 <header>
        <nav>
            <ul>
                <li><a href="/"><i class="fas fa-home"></i> Home</a></li>
                <li><a href="/profile"><i class="fas fa-user"></i> Profile</a></li>
            </ul>
        </nav>
    </header>

    <main class="createPost-container">
        <div class="post-container">
            <h2 class="createPost-title">Create a New Post</h2>
            <form action="/posts/create" method="post" enctype="multipart/form-data" class="createPost-form">
                {{if .Error}}
                 <div class="error-message">{{.Error}}</div>
                {{end}}            
                <div class="input-group">
                    <label for="title">Title:</label>
                    <input type="text" id="postTitle" name="title" placeholder="Title" required>
                </div>
                
                <div class="input-group">
                    <label for="content">Content:</label>
                    <textarea id="postContent" name="content" rows="8" placeholder="Text" required></textarea>
                </div>

                <div class="input-group">
                    <label for="image">Image (optional):</label>
                    <input type="file" id="image" name="image" accept="image/*">
                    <div class="image-preview" id="imagePreview"></div>
                </div>

                <div class="input-group">
                    <label for="categories">Categories:</label>
                    <div class="category-options">
                        <label><input type="checkbox" name="category_ids[]" value="1"> Science</label>
                        <label><input type="checkbox" name="category_ids[]" value="2"> Technology</label>
                        <label><input type="checkbox" name="category_ids[]" value="3"> Art</label>
                        <label><input type="checkbox" name="category_ids[]" value="4"> Sport</label>
                        <label><input type="checkbox" name="category_ids[]" value="5"> Games</label>
                    </div>
                </div>
                
                <button type="submit" class="createPost-button">Post</button>
            </form>
        </div>
    </main>

  

    
`;

const logInHtml = `
 <header>
        <nav>
            <ul>
                <li><a href="/"><i class="fas fa-home"></i> Home</a></li>
                <li><a href="/login"><i class="fas fa-sign-in-alt"></i> Login</a></li>
                <li><a href="/register"><i class="fas fa-user-plus"></i> Register</a></li>
            </ul>
        </nav>
    </header>

    <main>
        <div class="login-container fade-in">
            <h2><i class="fas fa-sign-in-alt"></i> Login</h2>

            {{if .ErrorMessage}}
                <p style="color: red;">{{.ErrorMessage}}</p>
            {{end}}

            <form action="/login" method="post">
                <div class="input-group">
                    <i class="fas fa-envelope"></i>
                    <input type="email" name="email" placeholder="Email" required>
                </div>
                <div class="input-group">
                    <i class="fas fa-lock"></i>
                    <input type="password" name="password" placeholder="Password" required>
                </div>
                <button type="submit">Login</button>
            </form>
            <div class="footer">
                <p>Don't have an account? <a href="/register">Register here</a></p>
      
`;

const postHtml = `
 <header>
        <nav>
            <ul>
                <li><a href="/"><i class="fas fa-home"></i> Home</a></li>
            </ul>
        </nav>
    </header>
    <main>
        <article class="post">
            <h1>{{.Post.Title}}</h1>
            <p class="post-meta">
                Posted by <strong>{{.Post.Username}}</strong>
                in
                {{range $index, $category := .Post.Categories}}
                    {{if $index}}, {{end}}
                    {{$category}}
                {{end}}
                on {{.Post.CreatedAt.Format "Jan 02, 2006 at 15:04"}}
            </p>

            {{if .Post.ImagePath}}
            <div class="post-image">
                <img src="/static/{{.Post.ImagePath}}" alt="Post image">
            </div>
            {{end}}

            <div class="post-content">
                {{.Post.Content}}
            </div>
            <div class="post-likes">
                <button onclick="likePost('{{.Post.ID}}', true)">
                    <i class="fas fa-thumbs-up"></i>
                </button> <span class="like-count">{{.Likes}}</span> likes
                <button onclick="likePost('{{.Post.ID}}', false)">
                    <i class="fas fa-thumbs-down"></i>
                </button> <span class="dislike-count">{{.Dislikes}}</span> dislikes
            </div>

            {{if eq .Post.Username .CurrentUser}}
                <div class="post-actions">
                    <form action="/delete-post" method="POST" onsubmit="return confirm('Are you sure you want to delete this post?');">
                        <input type="hidden" name="post_id" value="{{.Post.ID}}">
                        <button type="submit" class="delete-btn"><i class="fas fa-trash"></i> Delete Post</button>
                    </form>
                </div>
            {{end}}
        </article>
        <h1 class="comments-name">comments:</h1>
        <section class="comments">
            {{range .Comments}}
            <div class="comment" data-id="{{.ID}}">
                <p class="comment-meta">
                    {{.Username}}
                </p>
                <p class="comment-content">{{.Content}}</p>
                <p class="comment-meta">
                    on {{.CreatedAt.Format "Jan 02, 2006 at 15:04"}}
                </p>
                <div class="comment-likes">
                    <button onclick="likeComment('{{.ID}}', true)">
                        <i class="fas fa-thumbs-up"></i>
                    </button> <span class="like-count">{{.Likes}}</span> likes
                    <button onclick="likeComment('{{.ID}}', false)">
                        <i class="fas fa-thumbs-down"></i>
                    </button> <span class="dislike-count">{{.Dislikes}}</span> dislikes
                </div>
            </div>
            {{else}}
            <p>No comments yet.</p>
            {{end}}

        </section>

        <section class="add-comment">
            <h2>Leave a Comment</h2>
            <form action="/post/comment" method="POST">
                <textarea name="content" rows="5" placeholder="Add your comment..." required></textarea>
                <input type="hidden" name="post_id" value="{{.Post.ID}}">
                <button type="submit">Submit Comment</button>
            </form>
        </section>

    </main>
`;

const profileHtml = `
<body>
    <header>
        <nav>
            <ul>
                <li><a href="/"><i class="fas fa-home"></i> Home</a></li>
            </ul>
        </nav>
    </header>

    <main>
        <div class="profile-container fade-in">
            <h2><i class="fas fa-user-circle"></i> User Profile</h2>
            <div class="profile-info">
                <p><i class="fas fa-user"></i> <strong>Username:</strong> <span id="username">{{.Username}}</span></p>
                <p><i class="fas fa-envelope"></i> <strong>Email:</strong> <span id="email">{{.Email}}</span></p>
                <p><i class="fas fa-calendar-alt"></i> <strong>Join Date:</strong> <span id="joinDate">{{.JoinDate}}</span></p>
            </div>
            <div class="profile-stats">
                <h3><i class="fas fa-chart-bar"></i> Activity</h3>
                <p><i class="fas fa-pen"></i> <strong>Posts:</strong> <span id="postCount">{{.PostCount}}</span></p>
                <p><i class="fas fa-comment"></i> <strong>Comments:</strong> <span id="commentCount">{{.CommentCount}}</span></p>
            </div>

            <div class="logout-container" style="margin-top: 20px;">
                <form action="/logout" method="post">
                    <button type="submit"><i class="fas fa-sign-out-alt"></i> Logout</button>
                </form>
            </div>
        </div>
    </main>
</body>
`;

const registerHtml = `
 <header>
        <nav>
            <ul>
                <li><a href="/"><i class="fas fa-home"></i> Home</a></li>
                <li><a href="/login"><i class="fas fa-sign-in-alt"></i> Login</a></li>
                <li><a href="/register"><i class="fas fa-user-plus"></i> Register</a></li>
            </ul>
        </nav>
    </header>

    <main>
        <div class="register-container fade-in">
            <h2><i class="fas fa-user-plus"></i> Register</h2>
            <form action="/register" method="post">
                {{if .Error}}
                <div class="error-message">{{.Error}}</div>
               {{end}}    
                <div class="input-group">
                    <i class="fas fa-user"></i>
                    <input type="text" id="username" name="username" placeholder="Username" required>
                </div>
                <div class="input-group">
                    <i class="fas fa-envelope"></i>
                    <input type="email" id="email" name="email" placeholder="Email" required>
                </div>
                <div class="input-group">
                    <i class="fas fa-lock"></i>
                    <input type="password" id="password" name="password" placeholder="Password" required>
                </div>
                <div class="input-group">
                    <i class="fas fa-lock"></i>
                    <input type="password" id="confirm_password" name="confirm_password" placeholder="Confirm Password" required>
                </div>
                <button type="submit">Register</button>
            </form>
            <div class="footer">
                <p>Already have an account? <a href="/login">Login here</a></p>
            </div>
        </div>
    </main>
`;



const cookies = document.cookie;

if (cookies == '') {
    document.body.innerHTML = logInHtml;
}