package RealTimeForum

import (
	"fmt"
	"log"

	models "real-time-forum/models"
)

func GetChatHistory(user1Email, user2Email string, offset, limit int) ([]models.Chat, error) {
    query := `
        SELECT 
            m.content,
            s.email as sender,
            r.email as receiver,
            m.created_at
        FROM messages m
        JOIN users s ON m.sender_id = s.id
        JOIN users r ON m.receiver_id = r.id
        WHERE (s.email = ? AND r.email = ?) 
           OR (s.email = ? AND r.email = ?)
        ORDER BY DATE(m.created_at) DESC, TIME(m.created_at) DESC
        LIMIT ? OFFSET ?
    `
    rows, err := DBInstance.DB.Query(query, user1Email, user2Email, user2Email, user1Email, limit, offset)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var messages []models.Chat
	for rows.Next() {
		var msg models.Chat
		err := rows.Scan(
			&msg.Content,
			&msg.Sender,
			&msg.Receiver,
			&msg.Time,
		)
		if err != nil {
			return nil, fmt.Errorf("error scanning chat history row: %v", err)
		}
		messages = append(messages, msg)
		log.Println(msg)
	}

	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating over chat history rows: %v", err)
	}

	return messages, nil
}

func SaveMessage(senderEmail, receiverEmail, content string) error {
	query := `
        INSERT INTO messages (sender_id, receiver_id, content, created_at)
        SELECT 
            (SELECT id FROM users WHERE email = ?),
            (SELECT id FROM users WHERE email = ?),
            ?,
            CURRENT_TIMESTAMP
    `
	_, err := DBInstance.DB.Exec(query, senderEmail, receiverEmail, content)
	return err
}
