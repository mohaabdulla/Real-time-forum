package handlers

import (
    "encoding/json"
    "net/http"
    "real-time-forum/cookies"
    database "real-time-forum/database"
    models "real-time-forum/models"
    "strings"
    "sync"

    "github.com/gofrs/uuid/v5"
    "golang.org/x/crypto/bcrypt"
)

var users = make(map[string]models.User)
var UserMutex = &sync.Mutex{}

func RegisterHandler(w http.ResponseWriter, r *http.Request) {
    switch r.Method {
    case http.MethodGet:
        w.Header().Set("Content-Type", "text/html; charset=utf-8")
        http.ServeFile(w, r, "static/template/index.html")
        return
    case http.MethodPost:
        w.Header().Set("Content-Type", "application/json")
        var user models.User
        err := json.NewDecoder(r.Body).Decode(&user)
        if err != nil {
            w.WriteHeader(http.StatusBadRequest)
            json.NewEncoder(w).Encode(map[string]string{"message": "Invalid request body"})
            return
        }

        if strings.TrimSpace(user.Nickname) == "" || strings.TrimSpace(user.FirstName) == "" || strings.TrimSpace(user.LastName) == "" || strings.TrimSpace(user.Password) == "" || strings.TrimSpace(user.Email) == "" || user.Age <= 0 || strings.TrimSpace(user.Gender) == "" {
            http.Error(w, "All fields are required", http.StatusBadRequest)
            return
        }
        UserMutex.Lock()
        defer UserMutex.Unlock()

        for _, existingUser := range users {
            if existingUser.Email == user.Email || existingUser.Nickname == user.Nickname {
                http.Error(w, "User with this email or nickname already exists", http.StatusConflict)
                return
            }
        }

        hashedPassword, err := bcrypt.GenerateFromPassword([]byte(user.Password), bcrypt.DefaultCost)
        if err != nil {
            http.Error(w, "Failed to hash password", http.StatusInternalServerError)
            return
        }

        user.ID = uuid.Must(uuid.NewV4()).String()
        user.Password = string(hashedPassword)
        users[user.ID] = user

        insertQuery := `
            INSERT INTO users (nickname, age, gender, first_name, last_name, email, password_hashed)
            VALUES (?, ?, ?, ?, ?, ?, ?);
        `
        _, err = database.DBInstance.DB.Exec(insertQuery, user.Nickname, user.Age, user.Gender, user.FirstName, user.LastName, user.Email, hashedPassword)
        if err != nil {
            http.Error(w, "Error storing user in database", http.StatusInternalServerError)
            return
        }

        sessionToken := cookies.GenerateRandomToken()

        err = database.StoreSession(sessionToken, user.Email)
        if err != nil {
            http.Error(w, "Failed to create session", http.StatusInternalServerError)
            return
        }

        cookies.SetLoginCookie(w, sessionToken)

        w.WriteHeader(http.StatusCreated)
        json.NewEncoder(w).Encode(map[string]string{"message": "User registered successfully"})
    default:
        w.WriteHeader(http.StatusMethodNotAllowed)
        json.NewEncoder(w).Encode(map[string]string{"message": "Method not allowed"})
    }
}
