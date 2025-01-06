package models

import "time"

type Post struct {
	ID           int `json:"id"`
	Title        string `json:"title"`
	Content      string `json:"content"`
	Username     string `json:"username"`
	CreatedAt    time.Time `json:"created_at"`
	Categories   []string 	`json:"categories"`
	ImagePath    string `json:"image_path"`
	UserReaction string `json:"user_reaction"`
}
