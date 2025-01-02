package Error

import (
	"log"
	"net/http"
)

func ServeError(w http.ResponseWriter, r *http.Request, statusCode int) {
	var errorMessage string
	switch statusCode {
	case http.StatusNotFound:
		errorMessage = "Page not found"
	case http.StatusBadRequest:
		errorMessage = "Bad request"
	case http.StatusInternalServerError:
		errorMessage = "Internal server error"
	case http.StatusMethodNotAllowed:
		errorMessage = "Method not allowed"
	default:
		errorMessage = "Unexpected error"
	}

	// Log the error message to the terminal
	log.Printf("Error %d: %s", statusCode, errorMessage)

}
