package handlers

import (
	"html/template"
	"net/http"
)

type ErrorHandler struct {
	handler http.HandlerFunc
}

func NewErrorHandler(handler http.HandlerFunc) *ErrorHandler {
	return &ErrorHandler{
		handler: handler,
	}
}

func (eh *ErrorHandler) ServeHTTP(w http.ResponseWriter, r *http.Request) {
	eh.handler.ServeHTTP(w, r)
}

func ServeError(w http.ResponseWriter, r *http.Request, statusCode int) {
	tmpl, err := template.ParseFiles("static/template/index.html")
	if err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		w.Header().Set("Content-Type", "text/plain")
		statusCode = http.StatusInternalServerError
		w.Write([]byte("500 - Internal Server Error"))
		return
	}

	var errorMessage string
	switch statusCode {
	case http.StatusNotFound:
		errorMessage = "Page not found"
	case http.StatusBadRequest:
		errorMessage = "Bad request"
	case http.StatusUnauthorized:
		errorMessage = "Unauthorized access"
	case http.StatusInternalServerError:
		errorMessage = "Internal server error"
	case http.StatusMethodNotAllowed:
		errorMessage = "Method not allowed"
	default:
		errorMessage = "Unexpected error"
	}

	data := struct {
		ErrorCode    int
		ErrorMessage string
	}{
		ErrorCode:    statusCode,
		ErrorMessage: errorMessage,
	}

	w.WriteHeader(statusCode)
	if err := tmpl.Execute(w, data); err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		w.Write([]byte("500 - Internal Server Error"))
	}
}
