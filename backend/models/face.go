package models

import (
    "time"
    "github.com/google/uuid"
)

// InitDB initializes PostgreSQL connection & Redis cache
func InitDB() {
	// TODO: Setup database connection
}

// Face represents a detected face record
type Face struct {
	ID          uuid.UUID `json:"id"`
	CameraID    uuid.UUID `json:"camera_id"`
	Timestamp   time.Time `json:"timestamp"`
	BBox        string    `json:"bbox"` // JSON representation of x, y, w, h
	Embedding   []byte    `json:"embedding"` // AES-256 encrypted
	Age         *int      `json:"age,omitempty"`
	Gender      *string   `json:"gender,omitempty"`
	ObjectType  *string   `json:"object_type,omitempty"`
}
