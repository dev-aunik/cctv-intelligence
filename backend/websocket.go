package main

import "net/http"

// Hub maintains the set of active clients and broadcasts messages
type Hub struct {
	// TODO: implement hub structure
}

func newHub() *Hub {
	return &Hub{}
}

func (h *Hub) run() {
	// TODO: manage clients, broadcasting real-time detection info
}

// serveWs handles websocket requests from the peer.
func serveWs(hub *Hub, w http.ResponseWriter, r *http.Request) {
	// TODO: upgrade connection, register client
	// Send: Camera ID, Face bounding boxes, Encrypted embeddings (optional), Age, gender, object type
}
