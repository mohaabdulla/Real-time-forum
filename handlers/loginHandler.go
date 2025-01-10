package handlers

import (
    "encoding/json"
    "net/http"
    "real-time-forum/cookies"
    database "real-time-forum/database"
    models "real-time-forum/models"
    "strings"

    "golang.org/x/crypto/bcrypt"
)

func LoginHandler(w http.ResponseWriter, r *http.Request) {
    switch r.Method {
    case http.MethodGet:
        w.Header().Set("Content-Type", "text/html; charset=utf-8")
        http.ServeFile(w, r, "static/template/index.html")
        return
    case http.MethodPost:
        w.Header().Set("Content-Type", "application/json")
        var loginData struct {
            Identifier string `json:"identifier"`
            Password   string `json:"password"`
        }
        err := json.NewDecoder(r.Body).Decode(&loginData)
        if err != nil {
            w.WriteHeader(http.StatusBadRequest)
            json.NewEncoder(w).Encode(map[string]string{"message": "Invalid request body"})
            return
        }
        if strings.TrimSpace(loginData.Identifier) == "" || strings.TrimSpace(loginData.Password) == "" {
            http.Error(w, "Identifier and password are required", http.StatusBadRequest)
            return
        }
        var user models.User
        UserMutex.Lock()
        defer UserMutex.Unlock()

        for _, existingUser := range users {
            if existingUser.Email == loginData.Identifier || existingUser.Nickname == loginData.Identifier {
                user = existingUser
                break
            }
        }
        if (user == models.User{}) {
            http.Error(w, "User not found", http.StatusNotFound)
            return
        }
        err = bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(loginData.Password))
        if err != nil {
            http.Error(w, "Invalid password", http.StatusUnauthorized)
            return
        }

        sessionToken := cookies.GenerateRandomToken()

        err = database.StoreSession(sessionToken, user.Email)
        if err != nil {
            http.Error(w, "Failed to create session", http.StatusInternalServerError)
            return
        }

        cookies.SetLoginCookie(w, sessionToken)

        w.WriteHeader(http.StatusOK)
        json.NewEncoder(w).Encode(map[string]string{"message": "Login successful"})
    default:
        w.WriteHeader(http.StatusMethodNotAllowed)
        json.NewEncoder(w).Encode(map[string]string{"message": "Method not allowed"})
    }
}
