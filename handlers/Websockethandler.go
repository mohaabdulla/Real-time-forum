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

func HandleConnection(conn *websocket.Conn) {
	defer conn.Close()
	
	clients[conn] = true

	for {
		var msg models.Chat
		if err := conn.ReadJSON(&msg); err != nil {
			delete(clients, conn)
			return
		}
		messageChannel <- msg
	}
}

func List(conn *websocket.Conn) {

	query := `SELECT id, nickname FROM users ORDER BY LOWER(nickname) ASC`
	rows, err := database.DBInstance.DB.Query(query)

	if err != nil {
		log.Println("Error querying the database:", err)
		return
	}

	var usersList []string
	for rows.Next() {
		var user models.User
		err := rows.Scan(&user.ID, &user.Nickname)
		if err != nil {
			log.Println("Error scanning row:", err)
			conn.WriteJSON(map[string]string{"message": "Error processing user list"})
			return
		}
		usersList = append(usersList, user.Nickname)
	}

	if err := rows.Err(); err != nil {
		log.Println("Row iteration error:", err)
		conn.WriteJSON(map[string]string{"message": "Error processing user list"})
		return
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

	List(conn)

	HandleConnection(conn)
}
