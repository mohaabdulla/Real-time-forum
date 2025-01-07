package handlers

import (
	"encoding/json"
	"net/http"
	"strings"
	"sync"
	"time"

	models "real-time-forum/models"
)

var (
	posts     []models.Post
	PostMutex sync.Mutex
)

func CreatePostHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("content-type", "application/json")

	if r.Method != http.MethodPost {
		json.NewEncoder(w).Encode(map[string]string{"message": "Method not allowed"})
		w.WriteHeader(http.StatusMethodNotAllowed)
		return
	}

	var postData struct {
		Title      string   `json:"title"`
		Content    string   `json:"content"`
		Username   string   `json:"username"`
		Categories []string `json:"categories"`
		ImagePath  string   `json:"image_path"`
	}

	err := json.NewDecoder(r.Body).Decode(&postData)
	if err != nil {
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(map[string]string{"message": "Invalid request body"})
		return
	}

	if strings.TrimSpace(postData.Title) == "" || strings.TrimSpace(postData.Content) == "" || strings.TrimSpace(postData.Username) == "" {
		http.Error(w, "Title, content, and username are required", http.StatusBadRequest)
		return
	}

	newPost := models.Post{
		Title:        postData.Title,
		Content:      postData.Content,
		Username:     postData.Username,
		CreatedAt:    time.Now(),
		Categories:   postData.Categories,
		ImagePath:    postData.ImagePath,
		UserReaction: "",
	}

	PostMutex.Lock()
	defer PostMutex.Unlock()

	posts = append(posts, newPost)

	w.WriteHeader(http.StatusCreated)
	json.NewEncoder(w).Encode(map[string]string{"message": "Post created successfully"})
}
