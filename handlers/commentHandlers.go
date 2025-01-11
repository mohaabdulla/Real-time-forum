package handlers

import (
    "encoding/json"
    "net/http"
    "strconv"
    database "real-time-forum/database"
)

type CommentRequest struct {
    PostID  int    `json:"post_id"`
    Content string `json:"content"`
}

func AddCommentHandler(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodPost {
        http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
        return
    }

    var req CommentRequest
    if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
        http.Error(w, "Invalid request payload", http.StatusBadRequest)
        return
    }

    email := GetUserEmailFromContext(r)
    if email == "" {
        http.Error(w, "User not authenticated", http.StatusUnauthorized)
        return
    }

    err := database.AddComment(req.PostID, req.Content, email)
    if err != nil {
        http.Error(w, "Failed to add comment", http.StatusInternalServerError)
        return
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(map[string]string{"status": "success"})
}

func GetCommentsHandler(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodGet {
        http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
        return
    }

    postID, err := strconv.Atoi(r.URL.Path[len("/comments/"):])
    if err != nil {
        http.Error(w, "Invalid post ID", http.StatusBadRequest)
        return
    }

    comments, err := database.GetComments(postID)
    if err != nil {
        http.Error(w, "Failed to fetch comments", http.StatusInternalServerError)
        return
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(comments)
}
