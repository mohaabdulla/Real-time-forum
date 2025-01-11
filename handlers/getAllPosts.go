package handlers

import (
    "encoding/json"
    "net/http"
    RealTimeForum "real-time-forum/database"
)

func GetAllPostsHandler(w http.ResponseWriter, r *http.Request) {
    if r.Method != http.MethodGet {
        http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
        return
    }

    allCategories := []string{"General", "Technology", "Sports", "Entertainment"}
    posts, err := RealTimeForum.GetPostsByCategories(allCategories)
    if err != nil {
        w.Header().Set("Content-Type", "application/json")
        json.NewEncoder(w).Encode([]struct{}{})
        return
    }

    w.Header().Set("Content-Type", "application/json")
    json.NewEncoder(w).Encode(posts)
}
