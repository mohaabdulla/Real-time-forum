package RealTimeForum

import (
    "real-time-forum/models"
)

func AddComment(postID int, content string, userEmail string) error {
    query := `
        INSERT INTO comments (content, user_id, post_id)
        SELECT ?, users.id, ?
        FROM users
        WHERE users.email = ?
    `
    _, err := DBInstance.DB.Exec(query, content, postID, userEmail)
    return err
}

func GetComments(postID int) ([]models.Comment, error) {
    query := `
        SELECT c.id, c.content, u.nickname, c.created_at
        FROM comments c
        JOIN users u ON c.user_id = u.id
        WHERE c.post_id = ?
        ORDER BY c.created_at DESC
    `
    rows, err := DBInstance.DB.Query(query, postID)
    if err != nil {
        return nil, err
    }
    defer rows.Close()

    var comments []models.Comment
    for rows.Next() {
        var c models.Comment
        err := rows.Scan(&c.ID, &c.Content, &c.Nickname, &c.CreatedAt)
        if err != nil {
            return nil, err
        }
        comments = append(comments, c)
    }
    return comments, nil
}
