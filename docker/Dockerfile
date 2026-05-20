FROM golang:1.24-bullseye AS builder

RUN apt-get update \
    && apt-get install -y --no-install-recommends ffmpeg libopencv-dev build-essential cmake pkg-config \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download

COPY . .

RUN go build -o main backend/main.go backend/camera.go backend/detector.go backend/embeddings.go backend/websocket.go backend/queue.go backend/config.go

FROM debian:bullseye-slim
RUN apt-get update \
    && apt-get install -y --no-install-recommends ffmpeg libopencv-dev ca-certificates \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY --from=builder /app/main .

EXPOSE 8080
CMD ["./main"]
