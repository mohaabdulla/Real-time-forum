package handlers

import (
	"net/http"
)

func ServeMain(w http.ResponseWriter, r *http.Request) {
	http.ServeFile(w, r, "static/template/index.html") 
}
