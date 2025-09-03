import cv2
import time
import atexit
import threading
import numpy as np
from typing import Optional, Generator
from contextlib import contextmanager

from fastapi import FastAPI, HTTPException
from fastapi.responses import StreamingResponse

# # -------- Camera Config & Modes --------
class FocusMode:
    AUTO = "auto"
    CONTINUOUS = "continuous"
    MANUAL = "manual"


class CameraConfig:
    width: int = 640
    height: int = 480
    fps: int = 30
    format: str = "RGB888"
    jpeg_quality: int = 80
    jpeg_optimize: bool = True
    autofocus_mode: str = FocusMode.AUTO


# # -------- Camera Service Singleton --------
class CameraService:
    _instance = None
    _instance_lock = threading.Lock()

    def __new__(cls, config: Optional[CameraConfig] = None):
        with cls._instance_lock:
            if cls._instance is None:
                cls._instance = super().__new__(cls)
                cls._instance._initialized = False
            return cls._instance

    def __init__(self, config: Optional[CameraConfig] = None):
        if hasattr(self, '_initialized') and self._initialized:
            return

        self.camera = None
        self.config = config or CameraConfig()
        self._lock = threading.RLock()
        self._frame_interval = 1.0 / self.config.fps
        self._initialized = True
        self._freeze = False
        self._frozen_frame = None
        self._focus_mode = self.config.autofocus_mode
        self._lens_position = 0.0

        self._stop_event = None
        atexit.register(self.cleanup)

    def initialize(self) -> bool:
        with self._lock:
            if self.camera is not None:
                return True

            try:
                from picamera2 import Picamera2
                self.camera = Picamera2()
                config = self.camera.create_preview_configuration(
                    main={"size": (self.config.width, self.config.height), "format": self.config.format},
                    controls={"FrameRate": self.config.fps}
                )
                self.camera.configure(config)
                self._apply_focus_mode()
                self.camera.start()
                time.sleep(2)
                return True
            except (ImportError, Exception):
                return False

    def is_initialized(self) -> bool:
        with self._lock:
            return self.camera is not None

    def cleanup(self):
        with self._lock:
            if self.camera:
                try:
                    self.camera.stop()
                    self.camera.close()
                except Exception:
                    pass
                finally:
                    self.camera = None

    def get_frame(self) -> Optional[np.ndarray]:
        if self._freeze and self._frozen_frame is not None:
            return self._frozen_frame

        if not self.is_initialized():
            return self.create_mock_frame()

        try:
            with self._lock:
                frame = self.camera.capture_array()
                if self._freeze:
                    self._frozen_frame = frame.copy()
                return frame
        except Exception:
            try:
                self.cleanup()
                self.initialize()
            except Exception:
                pass
            return self.create_mock_frame()

    def generate_frames(self) -> Generator[bytes, None, None]:
        with self._lock:
            if self._stop_event is not None:
                self._stop_event.set()
            self._stop_event = threading.Event()

        stop_event = self._stop_event
        consecutive_errors, max_consecutive_errors = 0, 10

        if not self.is_initialized() and not self.initialize():
            return

        while not stop_event.is_set():
            try:
                frame = self.get_frame()
                if frame is None:
                    consecutive_errors += 1
                    if consecutive_errors >= max_consecutive_errors:
                        break
                    time.sleep(0.1)
                    continue

                consecutive_errors = 0
                ret, buffer = cv2.imencode(
                    ".jpg",
                    frame,
                    [
                        cv2.IMWRITE_JPEG_QUALITY, self.config.jpeg_quality,
                        cv2.IMWRITE_JPEG_OPTIMIZE, 1 if self.config.jpeg_optimize else 0,
                    ]
                )

                if not ret:
                    continue

                yield (
                    b"--frame\r\n"
                    b"Content-Type: image/jpeg\r\n\r\n" +
                    buffer.tobytes() +
                    b"\r\n"
                )

            except Exception:
                time.sleep(0.5)
                consecutive_errors += 1
                if consecutive_errors >= max_consecutive_errors:
                    break

        with self._lock:
            if self._stop_event is stop_event:
                self._stop_event = None

    def create_mock_frame(self) -> np.ndarray:
        frame = np.zeros((self.config.height, self.config.width, 3), dtype=np.uint8)
        cv2.putText(frame, "CAMERA UNAVAILABLE", (10, 30),
                   cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
        cv2.putText(frame, f"{time.strftime('%Y-%m-%d %H:%M:%S')}",
                   (10, self.config.height - 10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)
        return frame

    def _apply_focus_mode(self):
        # Dummy placeholder (adjust if autofocus controls available)
        return True


from fastapi import FastAPI


camera_service=CameraService()
app = FastAPI()


@app.get("/")
def read_root():
    return {"Hello": "World"}


@app.get("/video_feed")
async def video_feed():
    if not camera_service.is_initialized() and not camera_service.initialize():
        raise HTTPException(status_code=503, detail="Camera not available")

    try:
        return StreamingResponse(
            camera_service.generate_frames(),
            media_type="multipart/x-mixed-replace; boundary=frame",
            headers={
                "Cache-Control": "no-cache, no-store, must-revalidate",
                "Pragma": "no-cache",
                "Expires": "0"
            }
        )
    except Exception:
        raise HTTPException(status_code=500, detail="Failed to start video stream")
    
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)
