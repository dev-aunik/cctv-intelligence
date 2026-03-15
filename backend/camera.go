package main

import (
	"log"
	// "gocv.io/x/gocv"
	// "strconv"
)

// startCameraFeeds opens multiple RTSP/IP camera streams via gocv.VideoCapture
func startCameraFeeds(hub *Hub) {
	log.Println("Starting multiple RTSP/IP camera streams...")

	// 1. Get our configured camera sources (from config.go)
	config := LoadConfig()

	// Using default webcam if no cameras configured
	if len(config.Cameras) == 0 {
		config.Cameras = []CameraConfig{{Name: "Local Webcam", URL: "0"}}
	}

	for _, cam := range config.Cameras {
		go processCameraFeed(cam.Name, cam.URL, hub)
	}
}

// AddNewCamera allows adding a camera at runtime from the UI
func AddNewCamera(name, camURL string, hub *Hub) {
	log.Printf("Dynamically adding new camera stream: %s (%s)\n", name, camURL)
	go processCameraFeed(name, camURL, hub)
}

// processCameraFeed handles the frame reading loop for a single camera
func processCameraFeed(name, camURL string, hub *Hub) {
	// 2. We use gocv to open the capture stream
	// Note: You must have gocv and OpenCV installed on your host to build this!
	// var webcam *gocv.VideoCapture
	// var err error

	// If the url is just an integer (like "0"), treat it as a local device ID
	// if deviceID, errAtoi := strconv.Atoi(camURL); errAtoi == nil {
	// 	webcam, err = gocv.OpenVideoCapture(deviceID)
	// } else {
	// 	webcam, err = gocv.OpenVideoCapture(camURL)
	// }

	// if err != nil {
	// 	log.Printf("Error opening video capture %v: %v\n", camURL, err)
	// 	return
	// }
	// defer webcam.Close()

	// img := gocv.NewMat()
	// defer img.Close()

	log.Printf("Camera stub for %s on URL %s initialized (gocv locally disabled)\n", name, camURL)

	// 3. Infinite loop to read the camera frames
	for {
		// if ok := webcam.Read(&img); !ok || img.Empty() {
		// 	log.Printf("Camera %s dropped connection or frame is empty\n", name)
		// 	break
		// }

		// --- Frame captured successfully! ---
		// TODO: Pass 'img' to the detector.go (Pigo / gocv DNN)
		// DetectFrame(img.ToBytes())
		
		break
	}
}
