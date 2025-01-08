package handlers

import (
    "context"
    "encoding/json"
    "net/http"
    database "real-time-forum/database"
    "real-time-forum/cookies"
)

type contextKey string
const UserEmailKey contextKey = "userEmail"

func AuthMiddleware(next http.HandlerFunc) http.HandlerFunc {
    return func(w http.ResponseWriter, r *http.Request) {
        w.Header().Set("Content-Type", "application/json")

        // Skip session check for login and register endpoints
        if r.URL.Path == "/login" || r.URL.Path == "/register" {
            next.ServeHTTP(w, r)
            return
        }

        // Get session cookie
        cookie, err := cookies.GetSessionCookie(r)
        if err != nil {
            w.WriteHeader(http.StatusUnauthorized)
            json.NewEncoder(w).Encode(map[string]string{"message": "No session found"})
            return
        }

        // Validate session token
        email, valid := database.GetUserBySessionToken(cookie.Value)
        if !valid {
            w.WriteHeader(http.StatusUnauthorized)
            json.NewEncoder(w).Encode(map[string]string{"message": "Invalid session"})
            return
        }

        // Check if session is still active
        sessionToken, err := database.CheckActiveSession(email)
        if err != nil || sessionToken == "" {
            w.WriteHeader(http.StatusUnauthorized)
            json.NewEncoder(w).Encode(map[string]string{"message": "Session expired"})
            return
        }

        // Add user email to request context
        ctx := context.WithValue(r.Context(), UserEmailKey, email)
        r = r.WithContext(ctx)

        next.ServeHTTP(w, r)
    }
}

// Helper function to get user email from context
func GetUserEmailFromContext(r *http.Request) string {
    if email, ok := r.Context().Value(UserEmailKey).(string); ok {
        return email
    }
    return ""
}
