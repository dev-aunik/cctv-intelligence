// ────────────────────────────────────────────────────────────
// CCTV Intelligence - app.js
// ────────────────────────────────────────────────────────────

// --- DOM refs ---
const canvas   = document.getElementById('live-feed-canvas');
const ctx      = canvas.getContext('2d');
const video    = document.getElementById('webcam-video');
const selectEl = document.getElementById('camera-select');

// --- WebSocket (Go backend) ---
const ws = new WebSocket(`ws://${window.location.host}/ws`);
ws.onopen  = () => console.log('WS connected');
ws.onerror = () => console.warn('WS unavailable – standalone mode');

// ─── Counters ───────────────────────────────────────────────
let totalFacesEver = 0;

function updateCounters(faceCount) {
    if (faceCount > 0) totalFacesEver += faceCount;
    const fEl = document.getElementById('counter-faces');
    const pEl = document.getElementById('counter-persons');
    const oEl = document.getElementById('counter-objects');
    if (fEl) fEl.textContent = totalFacesEver;
    if (pEl) pEl.textContent = faceCount;
    if (oEl) oEl.textContent = 0; // extend later with object detection
}

// ─── Recent-detections panel ─────────────────────────────────
function logDetection(text) {
    const panel = document.getElementById('recent-panel');
    if (!panel) return;
    const div = document.createElement('div');
    div.className = 'text-sm text-gray-200 border-l-4 border-green-500 pl-2 bg-gray-700 p-1 mb-1 rounded';
    div.textContent = `${text} — ${new Date().toLocaleTimeString()}`;
    panel.prepend(div);
    while (panel.children.length > 8) panel.lastChild.remove();
}

// ─── Add-camera modal ────────────────────────────────────────
function submitNewCamera() {
    const urlInput  = document.getElementById('camera-url-input').value.trim();
    const nameInput = document.getElementById('camera-name-input').value.trim()
                      || `Camera ${selectEl.options.length}`;
    if (!urlInput) { alert('Please enter a Camera URL or device ID (0 = webcam).'); return; }

    fetch('/api/camera', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: nameInput, url: urlInput })
    })
    .then(r => { if (!r.ok) throw new Error('Server error'); return r.json(); })
    .then(() => {
        document.getElementById('add-camera-modal').classList.add('hidden');
        document.getElementById('camera-url-input').value  = '';
        document.getElementById('camera-name-input').value = '';

        const opt = document.createElement('option');
        opt.value       = urlInput;
        opt.textContent = nameInput;
        selectEl.appendChild(opt);

        selectEl.value = urlInput;
        selectEl.dispatchEvent(new Event('change'));
    })
    .catch(err => { console.error(err); alert('Failed to register camera.'); });
}

// ─── BlazeFace model ─────────────────────────────────────────
let faceModel = null;
(async () => {
    try {
        console.log('Loading BlazeFace…');
        faceModel = await blazeface.load();
        console.log('BlazeFace ready ✓');
    } catch (e) {
        console.error('BlazeFace load error:', e);
    }
})();

// ─── STATE: last known predictions ────────────────────────────
// We store the latest predictions from the async AI call.
// Every animation frame redraws the video THEN overlays these boxes.
let latestPredictions = [];
let detecting = false;
let lastDetectTime = 0;
let rafId = null;

// ─── Per-frame detection (decoupled from render) ──────────────
async function runDetection() {
    if (!faceModel || video.videoWidth === 0 || detecting) return;
    const now = Date.now();
    if (now - lastDetectTime < 150) return; // max ~6 detections/sec
    detecting = true;
    lastDetectTime = now;
    try {
        const preds = await faceModel.estimateFaces(video, false);
        latestPredictions = preds;

        // counters + sidebar (once per detection cycle)
        const n = preds.length;
        updateCounters(n);
        if (n > 0 && Math.random() > 0.85) {
            logDetection(`${n} face${n > 1 ? 's' : ''} detected`);
        }
    } catch (_) {
        latestPredictions = [];
    } finally {
        detecting = false;
    }
}

// ─── Render loop (60 fps) ─────────────────────────────────────
function renderLoop() {
    if (video.videoWidth > 0) {
        // 1. Sync canvas size
        if (canvas.width !== video.videoWidth) {
            canvas.width  = video.videoWidth;
            canvas.height = video.videoHeight;
        }

        // 2. Draw video frame
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        // 3. Draw latest predictions ON TOP (same frame, no flicker)
        latestPredictions.forEach(pred => {
            const tl = Array.isArray(pred.topLeft)     ? pred.topLeft     : pred.topLeft.arraySync();
            const br = Array.isArray(pred.bottomRight) ? pred.bottomRight : pred.bottomRight.arraySync();

            const x = tl[0], y = tl[1];
            const w = br[0] - x;
            const h = br[1] - y;

            // Bounding box
            ctx.strokeStyle = '#00ff41';
            ctx.lineWidth   = 3;
            ctx.strokeRect(x, y, w, h);

            // Translucent fill
            ctx.fillStyle = 'rgba(0,255,65,0.15)';
            ctx.fillRect(x, y, w, h);

            // Label background
            ctx.fillStyle = '#00ff41';
            ctx.fillRect(x, y > 24 ? y - 24 : y + h, 140, 22);

            // Label text
            ctx.fillStyle = '#000';
            ctx.font = 'bold 13px monospace';
            ctx.fillText('👤 Face Detected', x + 4, (y > 24 ? y - 6 : y + h + 16));

            // Landmark dots
            if (pred.landmarks) {
                const lms = Array.isArray(pred.landmarks) ? pred.landmarks : pred.landmarks.arraySync();
                ctx.fillStyle = '#ff3c00';
                lms.forEach(([lx, ly]) => {
                    ctx.beginPath();
                    ctx.arc(lx, ly, 3, 0, 2 * Math.PI);
                    ctx.fill();
                });
            }
        });

        // 4. Fire async detection (won't block render)
        runDetection();
    }

    rafId = requestAnimationFrame(renderLoop);
}

// ─── Start / Stop webcam ─────────────────────────────────────
function startWebcam() {
    if (!navigator.mediaDevices?.getUserMedia) {
        alert('Browser does not support webcam access.');
        return;
    }
    navigator.mediaDevices.getUserMedia({ video: true })
        .then(stream => {
            video.srcObject = stream;
            video.onloadeddata = () => {
                if (rafId) cancelAnimationFrame(rafId);
                renderLoop();
            };
            video.play();
        })
        .catch(err => {
            console.error(err);
            alert('Could not access webcam — please allow camera permissions.');
        });
}

function stopWebcam() {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    latestPredictions = [];
    if (video.srcObject) {
        video.srcObject.getTracks().forEach(t => t.stop());
        video.srcObject = null;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// ─── Camera selector ─────────────────────────────────────────
selectEl.addEventListener('change', e => {
    const v = e.target.value;
    if (v === '0' || v === 'webcam' || v === '') {
        startWebcam();
    } else {
        stopWebcam();
    }
});
