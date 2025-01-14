package RealTimeForum

import (
	models "real-time-forum/models"

	_ "github.com/mattn/go-sqlite3"
)

func GetChatHistory(user1, user2 string) ([]models.Chat, error) {
	query := `
        SELECT m.content, s.nickname as sender, r.nickname as receiver, m.created_at
        FROM messages m
        JOIN users s ON m.sender_id = s.id
        JOIN users r ON m.receiver_id = r.id
        WHERE (s.email = ? AND r.email = ?) OR (s.email = ? AND r.email = ?)
        ORDER BY m.created_at ASC
    `
	rows, err := DBInstance.DB.Query(query, user1, user2, user2, user1)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var messages []models.Chat
	for rows.Next() {
		var msg models.Chat
		err := rows.Scan(&msg.Content, &msg.Sender, &msg.Receiver, &msg.Time)
		if err != nil {
			return nil, err
		}
		messages = append(messages, msg)
	}
	return messages, nil
}
func SaveMessage(senderEmail, receiverEmail, content string) error {
	query := `
        INSERT INTO messages (content, sender_id, receiver_id)
        SELECT ?, s.id, r.id
        FROM users s, users r
        WHERE s.email = ? AND r.email = ?
    `
	_, err := DBInstance.DB.Exec(query, content, senderEmail, receiverEmail)
	return err
}
