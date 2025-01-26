package handlers

import (
    "encoding/json"
    "net/http"
    "real-time-forum/cookies"
    database "real-time-forum/database"
)

func CheckAuthHandler(w http.ResponseWriter, r *http.Request) {
    cookie, err := cookies.GetSessionCookie(r)
    if err != nil {
        http.Error(w, "Unauthorized", http.StatusUnauthorized)
        return
    }

    email, valid := database.GetUserBySessionToken(cookie.Value)
    if !valid {
        http.Error(w, "Invalid session", http.StatusUnauthorized)
        return
    }

    user, exists := database.GetUserByEmail(email)
    if !exists {
        http.Error(w, "User not found", http.StatusUnauthorized)
        return
    }

    w.WriteHeader(http.StatusOK)
    json.NewEncoder(w).Encode(map[string]interface{}{
        "email": email,
        "nickname": user.Nickname,
        "authenticated": true,
    })
}
