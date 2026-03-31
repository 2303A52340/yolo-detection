import { useRef, useEffect, useCallback } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

// Cross-browser rounded rect (ctx.roundRect is Chrome 99+ only)
function drawRoundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export default function WebcamDetector({
  isRunning,
  confidence,
  onDetections,
  onFpsUpdate,
  onError,
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const overlayRef = useRef(null);
  const streamRef = useRef(null);
  const animRef = useRef(null);
  const lastDetections = useRef([]);
  const fpsCounterRef = useRef({ frames: 0, last: Date.now() });
  const isProcessing = useRef(false);

  // Start webcam
  useEffect(() => {
    if (isRunning) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isRunning]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch (err) {
      onError("Camera access denied. Please allow camera permissions.");
    }
  };

  const stopCamera = () => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (overlayRef.current) {
      const ctx = overlayRef.current.getContext("2d");
      ctx.clearRect(0, 0, overlayRef.current.width, overlayRef.current.height);
    }
    lastDetections.current = [];
  };

  // Capture frame and send to API
  const captureAndDetect = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current || isProcessing.current) return;
    const video = videoRef.current;
    if (video.readyState < 2) return;

    isProcessing.current = true;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const imageData = canvas.toDataURL("image/jpeg", 0.7);

    try {
      const res = await fetch(`${API_URL}/detect/frame`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: imageData, confidence }),
      });
      const data = await res.json();
      lastDetections.current = data.detections || [];
      onDetections(data);
    } catch {
      // silently skip failed frames
    } finally {
      isProcessing.current = false;
    }
  }, [confidence, onDetections]);

  // Render loop — draw bounding boxes on overlay
  const renderLoop = useCallback(() => {
    if (!overlayRef.current || !videoRef.current) return;
    const video = videoRef.current;
    const overlay = overlayRef.current;

    overlay.width = video.videoWidth || 640;
    overlay.height = video.videoHeight || 480;

    const ctx = overlay.getContext("2d");
    ctx.clearRect(0, 0, overlay.width, overlay.height);

    const W = overlay.width;
    const H = overlay.height;

    lastDetections.current.forEach((d) => {
      const { x1, y1, x2, y2 } = d.bbox;
      const bx = x1 * W, by = y1 * H, bw = (x2 - x1) * W, bh = (y2 - y1) * H;
      const [r, g, b] = d.color;
      const color = `rgb(${r},${g},${b})`;
      const alpha = `rgba(${r},${g},${b},0.15)`;

      // Box fill
      ctx.fillStyle = alpha;
      ctx.fillRect(bx, by, bw, bh);

      // Corner brackets instead of full box (looks cleaner)
      const cs = Math.min(bw, bh) * 0.2; // corner size
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      // Top-left
      ctx.moveTo(bx, by + cs); ctx.lineTo(bx, by); ctx.lineTo(bx + cs, by);
      // Top-right
      ctx.moveTo(bx + bw - cs, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by + cs);
      // Bottom-right
      ctx.moveTo(bx + bw, by + bh - cs); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx + bw - cs, by + bh);
      // Bottom-left
      ctx.moveTo(bx + cs, by + bh); ctx.lineTo(bx, by + bh); ctx.lineTo(bx, by + bh - cs);
      ctx.stroke();

      // Label pill
      const label = `${d.label}  ${Math.round(d.confidence * 100)}%`;
      ctx.font = "bold 13px 'DM Mono', monospace";
      const tw = ctx.measureText(label).width;
      const ph = 22, pw = tw + 16, pr = 5;
      const lx = bx, ly = by - ph - 4;

      ctx.fillStyle = color;
      drawRoundRect(ctx, lx, ly, pw, ph, pr);
      ctx.fill();

      ctx.fillStyle = "#fff";
      ctx.fillText(label, lx + 8, ly + 15);
    });

    // FPS counter
    const fps = fpsCounterRef.current;
    fps.frames++;
    const now = Date.now();
    if (now - fps.last >= 1000) {
      onFpsUpdate(fps.frames);
      fps.frames = 0;
      fps.last = now;
    }

    animRef.current = requestAnimationFrame(renderLoop);
  }, [onFpsUpdate]);

  // Start inference polling every 200ms (5fps API calls)
  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(captureAndDetect, 200);
    animRef.current = requestAnimationFrame(renderLoop);
    return () => {
      clearInterval(interval);
      if (animRef.current) cancelAnimationFrame(animRef.current);
    };
  }, [isRunning, captureAndDetect, renderLoop]);

  return (
    <div className="webcam-container">
      {!isRunning && (
        <div className="webcam-placeholder">
          <div className="placeholder-icon">◎</div>
          <p>Press <strong>Start</strong> to begin detection</p>
          <p className="placeholder-sub">Make sure your webcam is connected</p>
        </div>
      )}
      <video
        ref={videoRef}
        className="webcam-video"
        autoPlay
        playsInline
        muted
        style={{ display: isRunning ? "block" : "none" }}
      />
      <canvas ref={overlayRef} className="webcam-overlay" />
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
}
