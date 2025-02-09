package handlers

import (
	"database/sql"
	"encoding/json"
	"log"
	"net/http"
	"strconv"

	database "real-time-forum/database"
	models "real-time-forum/models"
)

type MessageRequest struct {
	Content string `json:"content"`
}

var messageChannel = make(chan models.Chat)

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

	offset := 0
	limit := 10

	if offsetStr := r.URL.Query().Get("offset"); offsetStr != "" {
		offset, _ = strconv.Atoi(offsetStr)
	}
	if limitStr := r.URL.Query().Get("limit"); limitStr != "" {
		limit, _ = strconv.Atoi(limitStr)
	}

	messages, err := database.GetChatHistory(currentUser, otherUser, offset, limit)
	if err != nil {
		http.Error(w, "Failed to fetch chat history", http.StatusInternalServerError)
		return
	}
	log.Println(messages)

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

	// Get full email from nickname
	query := `SELECT email FROM users WHERE nickname = ?`
	var receiverEmail string
	err := database.DBInstance.DB.QueryRow(query, r.URL.Query().Get("user")).Scan(&receiverEmail)
	if err != nil {
		http.Error(w, "Receiver not found", http.StatusBadRequest)
		return
	}

	err = database.SaveMessage(currentUser, receiverEmail, req.Content)
	if err != nil {
		http.Error(w, "Failed to save message", http.StatusInternalServerError)
		return
	}

	msg := models.Chat{
		Sender:   currentUser,
		Receiver: receiverEmail,
		Content:  req.Content,
	}

	if receiver, ok := users[receiverEmail]; ok {
		if err := receiver.Conn.WriteJSON(msg); err != nil {
			log.Printf("Failed to send WebSocket message: %v", err)
		}
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"status": "success"})
}

func GetUserEmailHandler(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	nickname := r.URL.Query().Get("nickname")
	if nickname == "" {
		http.Error(w, "Nickname parameter is required", http.StatusBadRequest)
		return
	}

	var email string
	err := database.DBInstance.DB.QueryRow("SELECT email FROM users WHERE nickname = ?", nickname).Scan(&email)
	if err != nil {
		if err == sql.ErrNoRows {
			http.Error(w, "User not found", http.StatusNotFound)
			return
		}
		http.Error(w, "Database error", http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{
		"email":    email,
		"nickname": nickname,
	})
}
