package handlers

import (
    "encoding/json"
    "net/http"
    database "real-time-forum/database"
    models "real-time-forum/models"
)

type MessageRequest struct {
    Content string `json:"content"`
}

var (
    messageChannel = make(chan models.Chat)
)

func GetChatHistory(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodGet {
        http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
        return
    }

    otherUser := r.URL.Query().Get("user")
    if otherUser == "" {
        http.Error(w, "Invalid user parameter", http.StatusBadRequest)
        return
    }

    currentUser := GetUserEmailFromContext(r)
    if currentUser == "" {
        http.Error(w, "User not authenticated", http.StatusUnauthorized)
        return
    }

    messages, err := database.GetChatHistory(currentUser, otherUser)
    if err != nil {
        http.Error(w, "Failed to fetch chat history", http.StatusInternalServerError)
        return
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(messages)
}

func MessageHandler(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodPost {
        http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
        return
    }

    var req MessageRequest
    if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
        http.Error(w, "Invalid request payload", http.StatusBadRequest)
        return
    }

    currentUser := GetUserEmailFromContext(r)
    if currentUser == "" {
        http.Error(w, "User not authenticated", http.StatusUnauthorized)
        return
    }

    otherUser := r.URL.Query().Get("user")
    if otherUser == "" {
        http.Error(w, "Invalid user parameter", http.StatusBadRequest)
        return
    }

    err := database.SaveMessage(currentUser, otherUser, req.Content)
    if err != nil {
        http.Error(w, "Failed to save message", http.StatusInternalServerError)
        return
    }

    msg := models.Chat{
        Sender:   currentUser,
        Receiver: otherUser,
        Content:  req.Content,
    }

    if receiver, ok := users[otherUser]; ok {
        if err := receiver.Conn.WriteJSON(msg); err != nil {
            http.Error(w, "Failed to send message", http.StatusInternalServerError)
            return
        }
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(map[string]string{"status": "success"})
}
