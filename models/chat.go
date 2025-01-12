package models

type Chat struct {
	Sender   string `json:"sender"`
	Receiver string `json:"receiver"`
	content  string `json:"content"`
	Time     string `json:"time"`
}


