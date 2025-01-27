package handlers

import (
	"encoding/json"
	"net/http"
	database "real-time-forum/database"
	"real-time-forum/models"
)

func CreatePostHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodGet {
		// Redirect to home page
		http.Redirect(w, r, "/", http.StatusSeeOther)
		return
	}

	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var post models.Post
	if err := json.NewDecoder(r.Body).Decode(&post); err != nil {
		http.Error(w, "Invalid request payload", http.StatusBadRequest)
		return
	}

	if len(post.Categories) == 0 {
		http.Error(w, "At least one category must be selected", http.StatusBadRequest)
		return
	}
	email := GetUserEmailFromContext(r)
	if email == "" {
		http.Error(w, "User not authenticated", http.StatusUnauthorized)
		return
	}

	tx, err := database.DBInstance.DB.Begin()
	if err != nil {
		http.Error(w, "Database error", http.StatusInternalServerError)
		return
	}
	defer tx.Rollback()

	result, err := tx.Exec(
		"INSERT INTO posts (title, content, user_id) SELECT ?, ?, id FROM users WHERE email = ?",
		post.Title, post.Content, email,
	)
	if err != nil {
		http.Error(w, "Failed to create post", http.StatusInternalServerError)
		return
	}

	postID, err := result.LastInsertId()
	if err != nil {
		http.Error(w, "Failed to retrieve post ID", http.StatusInternalServerError)
		return
	}

	for _, category := range post.Categories {
		_, err = tx.Exec(
			"INSERT INTO post_categories (post_id, category_id) SELECT ?, id FROM categories WHERE name = ?",
			postID, category,
		)
		if err != nil {
			http.Error(w, "Failed to add categories", http.StatusInternalServerError)
			return
		}
	}

	if err = tx.Commit(); err != nil {
		http.Error(w, "Failed to commit transaction", http.StatusInternalServerError)
		return
	}

	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]int64{"post_id": postID})
}