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

        // Public routes that don't require authentication
        publicRoutes := map[string]bool{
            "/login":    true,
            "/register": true,
            "/":        true,
        }

        if publicRoutes[r.URL.Path] {
            next.ServeHTTP(w, r)
            return
        }

        cookie, err := cookies.GetSessionCookie(r)
        if err != nil {
            w.WriteHeader(http.StatusUnauthorized)
            json.NewEncoder(w).Encode(map[string]string{"message": "No session found", "redirect": "/"})
            return
        }

        email, valid := database.GetUserBySessionToken(cookie.Value)
        if !valid {
            w.WriteHeader(http.StatusUnauthorized)
            json.NewEncoder(w).Encode(map[string]string{"message": "Invalid session", "redirect": "/"})
            return
        }

        sessionToken, err := database.CheckActiveSession(email)
        if err != nil || sessionToken == "" {
            w.WriteHeader(http.StatusUnauthorized)
            json.NewEncoder(w).Encode(map[string]string{"message": "Session expired", "redirect": "/"})
            return
        }

        ctx := context.WithValue(r.Context(), UserEmailKey, email)
        r = r.WithContext(ctx)

        next.ServeHTTP(w, r)
    }
}

func GetUserEmailFromContext(r *http.Request) string {
    if email, ok := r.Context().Value(UserEmailKey).(string); ok {
        return email
    }
    return ""
}

func RouteProtectionMiddleware(next http.HandlerFunc) http.HandlerFunc {
    return func(w http.ResponseWriter, r *http.Request) {
        // Allow direct access to root path
        if r.URL.Path == "/" {
            next.ServeHTTP(w, r)
            return
        }

        // Check for session cookie
        cookie, err := cookies.GetSessionCookie(r)
        if err != nil {
            http.Redirect(w, r, "/", http.StatusSeeOther)
            return
        }

        // Validate session
        email, valid := database.GetUserBySessionToken(cookie.Value)
        if !valid || email == "" {
            http.Redirect(w, r, "/", http.StatusSeeOther)
            return
        }

        next.ServeHTTP(w, r)
    }
}
