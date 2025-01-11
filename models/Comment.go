package models

import "time"

type Comment struct {
    ID        int       `json:"id"`
    Content   string    `json:"content"`
    Nickname  string    `json:"nickname"`
    CreatedAt time.Time `json:"created_at"`
}
