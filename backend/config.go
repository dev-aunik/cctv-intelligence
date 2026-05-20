package main

import "os"

// CameraConfig for startup feeds
type CameraConfig struct {
	Name string
	URL  string
}

// Config holds App configuration (cameras, DB, keys)
type Config struct {
	Cameras       []CameraConfig
	DatabaseURL   string
	EncryptionKey string
	// ...
}

// LoadConfig loads the app configuration from env / file
func LoadConfig() *Config {
	cameraName := os.Getenv("CAMERA_NAME")
	if cameraName == "" {
		cameraName = "Local Webcam"
	}

	cameraURL := os.Getenv("CAMERA_URL")
	if cameraURL == "" {
		cameraURL = "0"
	}

	return &Config{
		Cameras: []CameraConfig{
			{Name: cameraName, URL: cameraURL},
		},
	}
}
