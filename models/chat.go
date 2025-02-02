package models

type Chat struct {
    ID        int    `json:"id"`
    Sender    string `json:"sender"`
    Receiver  string `json:"receiver"`
    Content   string `json:"content"`
    Time      string `json:"time"`
    IsRead    bool   `json:"is_read"`
    Type      string    `json:"type"`
    Status    string `json:"status"`
}
