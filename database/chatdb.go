package RealTimeForum

import (
	"errors"
	"fmt"
	"log"

	models "real-time-forum/models"
)

func GetChatHistory(user1, user2 string, offset, limit int) ([]models.Chat, error) {
    query := `
        WITH RankedMessages AS (
            SELECT 
                m.content,
                s.nickname as sender,
                r.nickname as receiver,
                m.created_at,
                ROW_NUMBER() OVER (ORDER BY m.created_at DESC) as row_num
            FROM messages m
            JOIN users s ON m.sender_id = s.id
            JOIN users r ON m.receiver_id = r.id
            WHERE (s.email = ? AND r.email = ?) OR (s.email = ? AND r.email = ?)
        )
        SELECT content, sender, receiver, created_at
        FROM RankedMessages
        WHERE row_num > ? AND row_num <= ?
        ORDER BY created_at ASC
    `
    rows, err := DBInstance.DB.Query(query, user1, user2, user2, user1, offset, offset+limit)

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

func SaveMessage(senderEmail, receiverEmail, content string) error {
	// Get user IDs first
	query := `
		INSERT INTO messages (sender_id, receiver_id, content, created_at)
		SELECT 
			(SELECT id FROM users WHERE email = ?),
			(SELECT id FROM users WHERE email = ?),
			?,
			CURRENT_TIMESTAMP
		WHERE EXISTS (SELECT 1 FROM users WHERE email = ?)
		AND EXISTS (SELECT 1 FROM users WHERE email = ?)
	`

	result, err := DBInstance.DB.Exec(query, senderEmail, receiverEmail, content, senderEmail, receiverEmail)
	if err != nil {
		return err
	}

	rows, err := result.RowsAffected()
	if rows == 0 {
		return errors.New("no sender or receiver found with the provided emails")
	}

	return err
}
