package handlers

import (
    "encoding/json"
    "net/http"
    database "real-time-forum/database"
    "real-time-forum/cookies"
)

func LogoutHandler(w http.ResponseWriter, r *http.Request) {
    w.Header().Set("Content-Type", "application/json")

    if r.Method != http.MethodPost {
        w.WriteHeader(http.StatusMethodNotAllowed)
        json.NewEncoder(w).Encode(map[string]string{"message": "Method not allowed"})
        return
    }

    cookie, err := cookies.GetSessionCookie(r)
    if err == nil {
        email, _ := database.GetEmailFromSession(cookie.Value)
        if email != "" {
            database.DBInstance.DB.Exec("DELETE FROM sessions WHERE email = ?", email)
        }
    }

    // Clear the cookie
    http.SetCookie(w, &http.Cookie{
        Name:     "session_token",
        Value:    "",
        Path:     "/",
        MaxAge:   -1,
        HttpOnly: true,
    })

    w.WriteHeader(http.StatusOK)
    json.NewEncoder(w).Encode(map[string]string{"message": "Logged out successfully"})
}
