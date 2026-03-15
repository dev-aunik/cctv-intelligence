package models

import "github.com/google/uuid"

// Camera represents a camera entity
type Camera struct {
	ID uuid.UUID `json:"id"`
	// Additional standard configurations like URL, status, resolution, etc.
}
