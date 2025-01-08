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

    // Get the session cookie
    cookie, err := cookies.GetSessionCookie(r)
    if err != nil {
        w.WriteHeader(http.StatusOK)
        json.NewEncoder(w).Encode(map[string]string{"message": "Already logged out"})
        return
    }

    // Delete session from database
    if cookie != nil {
        email, valid := database.GetUserBySessionToken(cookie.Value)
        if valid {
            _, err := database.DBInstance.DB.Exec("DELETE FROM sessions WHERE email = ?", email)
            if err != nil {
                w.WriteHeader(http.StatusInternalServerError)
                json.NewEncoder(w).Encode(map[string]string{"message": "Error deleting session"})
                return
            }
        }
    }

    // Clear the cookie by setting it to expire immediately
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
