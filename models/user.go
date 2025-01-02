package models

import "time"

type User struct {
	ID           int
	Nickname     string
	Age          int
	Gender       string
	Email        string
	JoinDate     time.Time
}
