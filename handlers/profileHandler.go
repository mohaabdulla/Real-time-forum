package handlers

import (
	"encoding/json"
	"log"
	"net/http"
	database "real-time-forum/database"
	models "real-time-forum/models"
)

func GetUserProfile(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	email := GetUserEmailFromContext(r)
	if email == "" {
		http.Error(w, "User not authenticated", http.StatusUnauthorized)
		return
	}
	query := `SELECT id, nickname, first_name, last_name, age, gender, email FROM users WHERE email = ?`

	var profile models.ProfileResponse
	err := database.DBInstance.DB.QueryRow(query, email).Scan(
		&profile.ID,
		&profile.Nickname,
		&profile.FirstName,
		&profile.LastName,
		&profile.Age,
		&profile.Gender,
		&profile.Email,
	)
	if err != nil {
		log.Printf("Database error: %v", err)
		http.Error(w, "Failed to fetch user profile", http.StatusInternalServerError)
		return
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(profile)
}
