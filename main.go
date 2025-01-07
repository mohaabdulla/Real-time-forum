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
		// Close the database connection when the application exits
		if err := database.DBInstance.DB.Close(); err != nil {
			log.Fatalf("Error closing the database: %v", err)
		}
	}()

	// Serve static files
	fs := http.FileServer(http.Dir("static"))
	http.Handle("/static/", http.StripPrefix("/static/", fs))

	http.HandleFunc("/", handlers.ServeMain)
	http.HandleFunc("/register", handlers.RegisterHandler)
	http.HandleFunc("/login", handlers.LoginHandler)
	http.HandleFunc("/createpost", handlers.CreatePostHandler)

	// Start the HTTP server
	fmt.Println("server is running on http://localhost:8000")
	err = http.ListenAndServe(":8080", nil)
	if err != nil {
		log.Fatalf("Server failed to start: %v", err)
	}
}

