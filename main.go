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
	//  handlers.BroadcastMessages()
	// Serve static files
	fs := http.FileServer(http.Dir("static"))
	http.Handle("/static/", http.StripPrefix("/static/", fs))

	http.HandleFunc("/", handlers.RouteProtectionMiddleware(handlers.ServeMain))
	http.HandleFunc("/register", handlers.RegisterHandler)
	http.HandleFunc("/login", handlers.LoginHandler)
	http.HandleFunc("/logout", handlers.LogoutHandler)
	http.HandleFunc("/profile", handlers.AuthMiddleware(handlers.GetUserProfile))
	http.HandleFunc("/posts-data", handlers.GetAllPostsHandler)
	http.HandleFunc("/create-post", handlers.AuthMiddleware(handlers.CreatePostHandler))
	http.HandleFunc("/add-comment", handlers.AuthMiddleware(handlers.AddCommentHandler))
	http.HandleFunc("/comments/", handlers.GetCommentsHandler)
	http.HandleFunc("/check-auth", handlers.AuthMiddleware(handlers.CheckAuthHandler))
	http.HandleFunc("/ws", handlers.AuthMiddleware(handlers.HandleWebSocket))
	http.HandleFunc("/chat/history", handlers.AuthMiddleware(handlers.GetChatHistory))
	http.HandleFunc("/api/user-email", handlers.GetUserEmailHandler)


	fmt.Println("Server is running on http://localhost:8080")
	err = http.ListenAndServe(":8080", nil)
	if err != nil {
		log.Fatalf("Server failed to start: %v", err)
	}
}
