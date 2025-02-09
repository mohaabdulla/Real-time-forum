package handlers

import (
	"encoding/json"
	"net/http"

	"real-time-forum/cookies"
	database "real-time-forum/database"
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
			currentUser := GetUserEmailFromContext(r)
			if user, exists := users[currentUser]; exists && user.Conn != nil {
				// Only try to send WebSocket message if connection exists
				user.Conn.WriteJSON(map[string]string{
					"type":   "user-status",
					"status": "offline",
				})
				user.Conn.Close()
				delete(users, currentUser)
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
