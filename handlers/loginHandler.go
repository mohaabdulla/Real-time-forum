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

        query := `SELECT id, email, nickname, password_hashed FROM users WHERE email = ? OR nickname = ?`
        row := database.DBInstance.DB.QueryRow(query, loginData.Identifier, loginData.Identifier)
        
        var user models.User
        err = row.Scan(&user.ID, &user.Email, &user.Nickname, &user.Password)
        if err != nil {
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

                // After successful login and session creation
        w.WriteHeader(http.StatusOK)
        json.NewEncoder(w).Encode(map[string]interface{}{
            "message": "Login successful",
            "userId": user.ID,
        })

    default:
        w.WriteHeader(http.StatusMethodNotAllowed)
        json.NewEncoder(w).Encode(map[string]string{"message": "Method not allowed"})
    }
}
