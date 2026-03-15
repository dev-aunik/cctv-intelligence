package main

import (
	"encoding/json"
	"log"
	"net/http"

	"cctv-intelligence/backend/models"
	"cctv-intelligence/backend/utils"
)

// main is the entry point: server setup, routes
func main() {
	// 1. Initialize server and Load configuration
	log.Println("Initializing multi-camera face/object detection system...")
	utils.InitLogger()

	// 2. Setup DB and Redis cache
	models.InitDB()

	// 3. Start WebSocket hub
	hub := newHub()
	go hub.run()

	// 4. Start multi-camera feed handlers
	go startCameraFeeds(hub)

	// Serve frontend static files
	fs := http.FileServer(http.Dir("./frontend"))
	http.Handle("/", fs)

	// Setup HTTP/WS routes
	http.HandleFunc("/ws", func(w http.ResponseWriter, r *http.Request) {
		serveWs(hub, w, r)
	})

	// API route to add camera
	http.HandleFunc("/api/camera", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
			return
		}
		var req struct {
			Name string `json:"name"`
			URL  string `json:"url"`
		}
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			http.Error(w, err.Error(), http.StatusBadRequest)
			return
		}
		
		if req.Name == "" {
			req.Name = "Unknown Camera"
		}

		// In a real app, update the database or config too
		AddNewCamera(req.Name, req.URL, hub)
		
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{"status": "success"})
	})

	log.Println("Server started on :8080")
	if err := http.ListenAndServe(":8080", nil); err != nil {
		log.Fatal("ListenAndServe: ", err)
	}
}
