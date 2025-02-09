package models

type Chat struct {
    ID        int    `json:"id"`
    Sender    string `json:"sender"`
    Sender_id int    `json:"sender_id"`
    Receiver_id int    `json:"receiver_id"`
    Receiver  string `json:"receiver"`
    Content   string `json:"content"`
    Time      string `json:"time"`
    IsRead    bool   `json:"is_read"`
    Type      string    `json:"type"`
    Status    string `json:"status"`
}
