package models

import "time"

type Post struct {
	ID           int `json:"id"`
	Title        string `json:"title"`
	Content      string `json:"content"`
	NickName     string `json:"nickname"`
	CreatedAt    time.Time `json:"created_at"`
	Categories   []string 	`json:"categories"`
	UserReaction string `json:"user_reaction"`
}
