import { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  AlertCircle,
  Camera,
  CameraOff,
  ImageUp,
  Keyboard,
  Search,
  X,
} from 'lucide-react';

export function QrScannerPanel({ onDetected, onClose, busy }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const onDetectedRef = useRef(onDetected);
  onDetectedRef.current = onDetected;

  const [cameraActive, setCameraActive] = useState(false);
  const [startingCamera, setStartingCamera] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [manualId, setManualId] = useState('');

  const stopCamera = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
    setStartingCamera(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  useEffect(() => {
    if (!cameraActive || !streamRef.current) return;
    const video = videoRef.current;
    if (!video) return;

    let cancelled = false;
    video.srcObject = streamRef.current;
    video.setAttribute('playsinline', 'true');

    const scanFrame = () => {
      if (cancelled || !videoRef.current || !canvasRef.current || !streamRef.current) {
        return;
      }
      const vid = videoRef.current;
      if (vid.readyState >= vid.HAVE_CURRENT_DATA && vid.videoWidth > 0) {
        const canvas = canvasRef.current;
        canvas.width = vid.videoWidth;
        canvas.height = vid.videoHeight;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imgData.data, imgData.width, imgData.height, {
          inversionAttempts: 'attemptBoth',
        });
        if (code?.data) {
          stopCamera();
          onDetectedRef.current(code.data);
          return;
        }
      }
      rafRef.current = requestAnimationFrame(scanFrame);
    };

    video
      .play()
      .then(() => {
        if (!cancelled) {
          rafRef.current = requestAnimationFrame(scanFrame);
        }
      })
      .catch(() => {
        if (!cancelled) {
          stopCamera();
          setCameraError(
            'Could not start camera preview. Please allow camera permission or upload a pass image.'
          );
        }
      });

    return () => {
      cancelled = true;
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [cameraActive]);

  async function requestCameraStream() {
    try {
      return await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
    } catch {
      return navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false,
      });
    }
  }

  async function startCamera() {
    setCameraError('');
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        'Camera API requires HTTPS or is not supported in this browser. Upload a pass image or enter Pass ID below.'
      );
      return;
    }

    setStartingCamera(true);
    try {
      const stream = await requestCameraStream();
      streamRef.current = stream;
      setCameraActive(true);
      setStartingCamera(false);
    } catch {
      stopCamera();
      setCameraError(
        'Could not access camera. Allow camera permission in browser settings, upload a pass image, or enter Pass ID.'
      );
    }
  }

  function handleFileUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setCameraError('');

    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imgData.data, imgData.width, imgData.height);
        if (code?.data) {
          stopCamera();
          onDetected(code.data);
        } else {
          setCameraError(
            'No QR code found in that image. Try a clearer pass image or enter the Pass ID.'
          );
        }
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setCameraError('Could not read the selected image file.');
    };
    img.src = url;
    e.target.value = '';
  }

  function handleManualSubmit(e) {
    e.preventDefault();
    if (!manualId.trim()) return;
    stopCamera();
    onDetected(manualId.trim());
    setManualId('');
  }

  return (
    <div className="scanner-box">
      <div className="scanner-header">
        <strong>Scan Attendee Pass</strong>
        <button
          type="button"
          className="icon-btn"
          onClick={() => {
            stopCamera();
            onClose();
          }}
          aria-label="Close scanner"
        >
          <X size={16} strokeWidth={2.2} />
        </button>
      </div>

      <div className="scanner-actions">
        {!cameraActive ? (
          <button
            type="button"
            className="btn scanner-btn"
            onClick={startCamera}
            disabled={busy || startingCamera}
          >
            <Camera size={16} strokeWidth={2.2} />
            <span>{startingCamera ? 'Opening Camera...' : 'Open Camera'}</span>
          </button>
        ) : (
          <button
            type="button"
            className="btn alt scanner-btn"
            onClick={stopCamera}
          >
            <CameraOff size={16} strokeWidth={2.2} />
            <span>Stop Camera</span>
          </button>
        )}

        <label className="btn alt scanner-btn upload-btn">
          <ImageUp size={16} strokeWidth={2.2} />
          <span>Upload Pass Image</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            disabled={busy}
            hidden
          />
        </label>
      </div>

      {cameraActive && (
        <div className="video-frame">
          <video ref={videoRef} autoPlay playsInline muted />
          <div className="scan-reticle" aria-hidden="true" />
        </div>
      )}
      <canvas ref={canvasRef} hidden />

      <form className="manual-scan-form" onSubmit={handleManualSubmit}>
        <label>
          <span className="field-label">
            <Keyboard size={14} strokeWidth={2.2} />
            <span>Or enter Pass ID / QR code text</span>
          </span>
          <div className="manual-scan-row">
            <input
              type="text"
              placeholder="e.g. NIMA-A1B2C3 or DEMO-..."
              value={manualId}
              onChange={(e) => setManualId(e.target.value)}
              disabled={busy}
            />
            <button
              type="submit"
              className="btn lookup-btn"
              disabled={busy || !manualId.trim()}
            >
              <Search size={16} strokeWidth={2.2} />
              <span>Lookup</span>
            </button>
          </div>
        </label>
      </form>

      {cameraError && (
        <p className="err" role="alert">
          <AlertCircle size={15} strokeWidth={2.2} />
          <span>{cameraError}</span>
        </p>
      )}
    </div>
  );
}
