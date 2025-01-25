package RealTimeForum

import (
	"fmt"
	"log"
	models "real-time-forum/models"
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
		return nil, fmt.Errorf("error querying chat history: %v", err)
	}
	defer rows.Close()

	var messages []models.Chat
	for rows.Next() {
		var msg models.Chat
		err := rows.Scan(&msg.Content, &msg.Sender, &msg.Receiver, &msg.Time)
		if err != nil {
			return nil, fmt.Errorf("error scanning chat history row: %v", err)
		}
		messages = append(messages, msg)
	}

	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating over chat history rows: %v", err)
	}

	log.Printf("Retrieved %d messages between %s and %s", len(messages), user1, user2)
	return messages, nil
}

func SaveMessage(senderNickname, receiverNickname, content string) error {
	query := `
        INSERT INTO messages (content, sender_id, receiver_id, created_at)
        SELECT ?, sender.id, receiver.id, CURRENT_TIMESTAMP
        FROM users AS sender, users AS receiver
        WHERE sender.email = ? AND receiver.email = ?
    `
	result, err := DBInstance.DB.Exec(query, content, senderNickname, receiverNickname)
	if err != nil {
		return fmt.Errorf("error saving message: %v", err)
	}

	rowsAffected, err := result.RowsAffected()
	if err != nil {
		return fmt.Errorf("error checking rows affected: %v", err)
	}
	if rowsAffected == 0 {
		return fmt.Errorf("no sender or receiver found with the provided emails")
	}

	log.Printf("Message saved successfully from %s to %s", senderNickname, receiverNickname)
	return nil
}
