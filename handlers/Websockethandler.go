package handlers

import (
	"log"
	"net/http"
	database "real-time-forum/database"
	models "real-time-forum/models"
	"time"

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

    currentUser := GetUserEmailFromContext(r)

    // Register user connection
    UserMutex.Lock()
    users[currentUser] = models.User{
        Email: currentUser,
        Conn:  conn,
    }
    UserMutex.Unlock()

    // Broadcast user online status to all connected clients
    var nickname string
    err := database.DBInstance.DB.QueryRow("SELECT nickname FROM users WHERE email = ?", currentUser).Scan(&nickname)
    if err == nil {
        statusMsg := models.Chat{
            Type:    "user-status",
            Content: "online",
            Sender:  nickname,
        }
        
        for _, user := range users {
            user.Conn.WriteJSON(statusMsg)
        }
    }

    // Clean up on disconnect
    defer func() {
        UserMutex.Lock()
        delete(users, currentUser)
        UserMutex.Unlock()
    }()

    // Send initial user list
    List(conn, currentUser)

    for {
        var msg models.Chat
        if err := conn.ReadJSON(&msg); err != nil {
            log.Printf("WebSocket read error: %v", err)
            break
        }

        if msg.Type == "typing-status" {
            msg.Sender = currentUser
            
            // Get nickname for the sender
            var senderNickname string
            err := database.DBInstance.DB.QueryRow("SELECT nickname FROM users WHERE email = ?", currentUser).Scan(&senderNickname)
            if err == nil {
                msg.Sender = senderNickname
            }
            
            UserMutex.Lock()
            if receiver, exists := users[msg.Receiver]; exists {
                if err := receiver.Conn.WriteJSON(msg); err != nil {
                    log.Printf("Error sending typing status: %v", err)
                }
            }
            UserMutex.Unlock()
            continue
        }

        if msg.Type == "chat-message" {
            msg.Sender = currentUser
            msg.Time = time.Now().Format(time.RFC3339)

            // Save message to database
            if err := database.SaveMessage(msg.Sender, msg.Receiver, msg.Content); err != nil {
                log.Printf("Error saving message: %v", err)
                continue
            }

            // Send to receiver if online
            UserMutex.Lock()
            if receiver, exists := users[msg.Receiver]; exists {
                if err := receiver.Conn.WriteJSON(msg); err != nil {
                    log.Printf("Error sending message to receiver: %v", err)
                }
            }
            UserMutex.Unlock()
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

	var usersList []map[string]interface{}
	for rows.Next() {
		var nickname string
		if err := rows.Scan(&nickname); err != nil {
			log.Println("Error scanning row:", err)
			continue
		}
		
		// Check if user is online by looking up their email in the users map
		var email string
		err := database.DBInstance.DB.QueryRow("SELECT email FROM users WHERE nickname = ?", nickname).Scan(&email)
		if err != nil {
			continue
		}
		
		UserMutex.Lock()
		_, isOnline := users[email]
		UserMutex.Unlock()
		
		usersList = append(usersList, map[string]interface{}{
			"nickname": nickname,
			"isOnline": isOnline,
		})
	}

	err = conn.WriteJSON(map[string]interface{}{
		"type":  "user-list",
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

