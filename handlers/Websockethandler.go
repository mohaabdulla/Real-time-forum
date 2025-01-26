package handlers

import (
    "log"
    "net/http"
    database "real-time-forum/database"
    models "real-time-forum/models"
    "github.com/gorilla/websocket"
)

var (
    clients = make(map[*websocket.Conn]bool)
)

func BroadcastMessages() {
    for {
        msg := <-messageChannel
        err := database.SaveMessage(msg.Sender, msg.Receiver, msg.Content)
        if err != nil {
            log.Printf("Error saving message: %v", err)
            continue
        }

        for client := range clients {
            err := client.WriteJSON(msg)
            if err != nil {
                log.Printf("Error broadcasting message: %v", err)
                client.Close()
                delete(clients, client)
            }
        }
    }
}

func HandleConnection(conn *websocket.Conn, r *http.Request) {
    defer conn.Close()
    clients[conn] = true
    currentUser := GetUserEmailFromContext(r)
    
    // Send initial user list
    List(conn, currentUser)

    for {
        var msg models.Chat
        if err := conn.ReadJSON(&msg); err != nil {
            log.Printf("Sender value: %s", msg.Sender)
            delete(clients, conn)
            return
        }

        if msg.Type == "chat-message" {
            msg.Sender = currentUser
            log.Printf("Message before save: Sender=%s, Receiver=%s, Content=%s",
                msg.Sender, msg.Receiver, msg.Content)

            if err := database.SaveMessage(msg.Sender, msg.Receiver, msg.Content); err != nil {
                log.Printf("Full database error: %v", err)
                continue
            }

            log.Printf("Message saved successfully")

            for client := range clients {
                if err := client.WriteJSON(msg); err != nil {
                    client.Close()
                    delete(clients, client)
                }
            }
        }
    }
}

func List(conn *websocket.Conn, currentUser string) {
    query := `
        WITH LastMessages AS (
            SELECT 
                CASE 
                    WHEN sender_id = (SELECT id FROM users WHERE email = ?) THEN receiver_id
                    ELSE sender_id 
                END as other_user_id,
                MAX(created_at) as last_message_time
            FROM messages 
            WHERE sender_id = (SELECT id FROM users WHERE email = ?)
            OR receiver_id = (SELECT id FROM users WHERE email = ?)
            GROUP BY other_user_id
        )
        SELECT u.nickname 
        FROM users u
        LEFT JOIN LastMessages lm ON u.id = lm.other_user_id
        WHERE u.email != ?
        ORDER BY lm.last_message_time DESC NULLS LAST, LOWER(u.nickname) ASC
    `
    
    rows, err := database.DBInstance.DB.Query(query, currentUser, currentUser, currentUser, currentUser)
    if err != nil {
        log.Println("Error querying the database:", err)
        return
    }
    defer rows.Close()

    var usersList []string
    for rows.Next() {
        var nickname string
        if err := rows.Scan(&nickname); err != nil {
            log.Println("Error scanning row:", err)
            continue
        }
        usersList = append(usersList, nickname)
    }

    err = conn.WriteJSON(map[string]interface{}{
        "type": "user-list",
        "users": usersList,
    })
    if err != nil {
        log.Println("Error sending user list:", err)
    }
}

var upgrader = websocket.Upgrader{
    ReadBufferSize:  1024,
    WriteBufferSize: 1024,
    CheckOrigin: func(r *http.Request) bool {
        return true
    },
}

func HandleWebSocket(w http.ResponseWriter, r *http.Request) {
    conn, err := upgrader.Upgrade(w, r, nil)
    if err != nil {
        log.Printf("Error upgrading to websocket: %v", err)
        return
    }
    currentUser := GetUserEmailFromContext(r)
    List(conn, currentUser)
    HandleConnection(conn, r)
}

