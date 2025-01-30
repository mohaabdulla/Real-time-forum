package handlers

import (
	"encoding/json"
	"net/http"
	"real-time-forum/cookies"
	database "real-time-forum/database"
	models "real-time-forum/models"
)

func LogoutHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	if r.Method != http.MethodPost {
		w.WriteHeader(http.StatusMethodNotAllowed)
		json.NewEncoder(w).Encode(map[string]string{"message": "Method not allowed"})
		return
	}

	cookie, err := cookies.GetSessionCookie(r)
	if err != nil {
		w.WriteHeader(http.StatusOK)
		json.NewEncoder(w).Encode(map[string]string{"message": "Already logged out"})
		return
	}

	if cookie != nil {
		email, valid := database.GetUserBySessionToken(cookie.Value)
		if valid {
			database.SetUserOffline(email)

			UserMutex.Lock()
			if _, exists := users[email]; exists {
				for _, user := range users {
					user.Conn.WriteJSON(models.Chat{
						Type:    "user-status",
						Sender:  email,
						Content: "offline",
					})
				}
				delete(users, email)
			}
			UserMutex.Unlock()

			_, err := database.DBInstance.DB.Exec("DELETE FROM sessions WHERE email = ?", email)
			if err != nil {
				w.WriteHeader(http.StatusInternalServerError)
				json.NewEncoder(w).Encode(map[string]string{"message": "Error deleting session"})
				return
			}
		}
	}

	http.SetCookie(w, &http.Cookie{
		Name:     "session_token",
		Value:    "",
		Path:     "/",
		MaxAge:   -1,
		HttpOnly: true,
		Secure:   true,
		SameSite: http.SameSiteStrictMode,
	})

	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{"message": "Logged out successfully"})
}
