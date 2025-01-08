package main

import (
    "fmt"
    "log"
    "net/http"
    database "real-time-forum/database"
    handlers "real-time-forum/handlers"
)

func main() {
    // Initialize the database
    err := database.InitDB()
    if err != nil {
        log.Fatalf("Failed to initialize the database: %v", err)
    }
    defer func() {
        if err := database.DBInstance.DB.Close(); err != nil {
            log.Fatalf("Error closing the database: %v", err)
        }
    }()

    // Serve static files
    fs := http.FileServer(http.Dir("static"))
    http.Handle("/static/", http.StripPrefix("/static/", fs))

    // Public routes - no authentication needed
    http.HandleFunc("/", handlers.ServeMain)
    http.HandleFunc("/register", handlers.RegisterHandler)
    http.HandleFunc("/login", handlers.LoginHandler)
    http.HandleFunc("/logout", handlers.AuthMiddleware(handlers.LogoutHandler))
    http.HandleFunc("/posts", handlers.AuthMiddleware(handlers.CreatePostHandler))
    http.HandleFunc("/createPost", handlers.AuthMiddleware(handlers.CreatePostHandler))
    //http.HandleFunc("/messages", handlers.AuthMiddleware(handlers.MessagesHandler))

    fmt.Println("Server is running on http://localhost:8080")
    err = http.ListenAndServe(":8080", nil)
    if err != nil {
        log.Fatalf("Server failed to start: %v", err)
    }
}
