package RealTimeForum

import (
	"database/sql"
	"fmt"

	_ "github.com/mattn/go-sqlite3"
)

// DataBase holds the database instance.
type DataBase struct {
	DB *sql.DB
}

var DBInstance DataBase

// InitDB initializes the database and creates tables if they don't exist.
func InitDB() error {
	var err error
	DBInstance.DB, err = sql.Open("sqlite3", "real-time-forum.db")
	if err != nil {
		return fmt.Errorf("error opening database: %v", err)
	}

	err = DBInstance.DB.Ping()
	if err != nil {
		return fmt.Errorf("error pinging database: %v", err)
	}

	// Enable foreign key constraints
	_, err = DBInstance.DB.Exec("PRAGMA foreign_keys = ON;")
	if err != nil {
		return fmt.Errorf("error enabling foreign keys: %v", err)
	}

	// Create tables if they don't exist
	err = CreateTables(DBInstance.DB)
	if err != nil {
		return fmt.Errorf("error creating tables: %v", err)
	}

	AddDefaultCategories(DBInstance.DB)

	return nil
}

// CreateTables creates necessary tables in the database.
func CreateTables(db *sql.DB) error {
	// User table
	createUserTable := `
	CREATE TABLE IF NOT EXISTS users (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		nickname TEXT NOT NULL UNIQUE,
		age INTEGER NOT NULL,
		gender TEXT NOT NULL,
		first_name TEXT NOT NULL,
		last_name TEXT NOT NULL,
		email TEXT NOT NULL UNIQUE,
		password_hashed TEXT NOT NULL,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP
	);`
	if _, err := db.Exec(createUserTable); err != nil {
		return fmt.Errorf("error creating users table: %v", err)
	}

	// Categories table
	createCategoriesTable := `
	CREATE TABLE IF NOT EXISTS categories (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		name TEXT NOT NULL UNIQUE
	);`
	if _, err := db.Exec(createCategoriesTable); err != nil {
		return fmt.Errorf("failed to create categories table: %v", err)
	}

	// Posts table
	createPostsTable := `
	CREATE TABLE IF NOT EXISTS posts (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		title TEXT NOT NULL,
		content TEXT NOT NULL,
		image_path TEXT,
		user_id INTEGER NOT NULL,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
	);`
	if _, err := db.Exec(createPostsTable); err != nil {
		return fmt.Errorf("failed to create posts table: %v", err)
	}

	// Post-Categories table
	createPostCategoriesTable := `
	CREATE TABLE IF NOT EXISTS post_categories (
		post_id INTEGER,
		category_id INTEGER,
		PRIMARY KEY (post_id, category_id),
		FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE CASCADE,
		FOREIGN KEY (category_id) REFERENCES categories (id) ON DELETE CASCADE
	);`
	if _, err := db.Exec(createPostCategoriesTable); err != nil {
		return fmt.Errorf("failed to create post_categories table: %v", err)
	}

	// Comments table
	createCommentsTable := `
	CREATE TABLE IF NOT EXISTS comments (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		content TEXT NOT NULL,
		user_id INTEGER NOT NULL,
		post_id INTEGER NOT NULL,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
		FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE CASCADE
	);`
	if _, err := db.Exec(createCommentsTable); err != nil {
		return fmt.Errorf("error creating comments table: %v", err)
	}

	// Messages table
	createMessageTable := `
	CREATE TABLE IF NOT EXISTS messages (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		content TEXT NOT NULL,
		sender_email TEXT NOT NULL,
		receiver_email TEXT NOT NULL,
		created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
		FOREIGN KEY (sender_email) REFERENCES users (email) ON DELETE CASCADE,
		FOREIGN KEY (receiver_email) REFERENCES users (email) ON DELETE CASCADE
	);`
	
	if _, err := db.Exec(createMessageTable); err != nil {
		return fmt.Errorf("error creating messages table: %v", err)
	}

	// Sessions table
	createSessionTable := `
	CREATE TABLE IF NOT EXISTS sessions (
		id INTEGER PRIMARY KEY AUTOINCREMENT,
		session_token TEXT NOT NULL UNIQUE,
		email TEXT NOT NULL,
		expires_at DATETIME NOT NULL,
		FOREIGN KEY (email) REFERENCES users (email) ON DELETE CASCADE
	);`
	if _, err := db.Exec(createSessionTable); err != nil {
		return fmt.Errorf("failed to create sessions table: %v", err)
	}

	return nil
}
