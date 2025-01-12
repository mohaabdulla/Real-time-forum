package handlers

import (
	"encoding/json"
	"net/http"
	  models "real-time-forum/models"
)

var (
	messageChannel = make(chan models.Chat)
)

func MessageHandler(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	
	select {
	case msg := <-messageChannel:
		if msg.Receiver == "" {
			w.WriteHeader(http.StatusMethodNotAllowed)
			json.NewEncoder(w).Encode(map[string]string{"message": "Please select a user to send your message"})
			return
		}

		if receiver, ok := users[msg.Receiver]; ok {
			if err := receiver.Conn.WriteJSON(msg); err != nil {
				w.WriteHeader(http.StatusInternalServerError)
				json.NewEncoder(w).Encode(map[string]string{"message": "Failed to send message"})
				return
			}
			w.WriteHeader(http.StatusOK)
			json.NewEncoder(w).Encode(map[string]string{"message": "Message sent successfully"})
		} else {
			w.WriteHeader(http.StatusNotFound)
			json.NewEncoder(w).Encode(map[string]string{"message": "Receiver " + msg.Receiver + " not found"})
		}
	default:
		w.WriteHeader(http.StatusNoContent)
	}
}
