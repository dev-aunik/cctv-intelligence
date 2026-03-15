package main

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
	return &Config{
		Cameras: []CameraConfig{
			{Name: "Front Door", URL: "rtsp://admin:password@192.168.1.10:554/stream1"},
			// {Name: "Local Webcam", URL: "0"},
		},
	}
}
