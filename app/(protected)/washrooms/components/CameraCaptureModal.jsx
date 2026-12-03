"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { Camera, RefreshCw, X } from "lucide-react";
import toast from "react-hot-toast";

export default function CameraCaptureModal({
  isOpen,
  title = "Capture Photo",
  filePrefix = "photo_capture",
  onClose,
  onCapture,
  onFallback,
}) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [facingMode, setFacingMode] = useState("environment");
  const [initializing, setInitializing] = useState(false);

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startStream = useCallback(
    async (mode) => {
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        onClose();
        onFallback?.();
        return;
      }
      stopStream();
      setInitializing(true);
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        stopStream();
        onClose();
        onFallback?.();
      } finally {
        setInitializing(false);
      }
    },
    [onClose, onFallback, stopStream]
  );

  useEffect(() => {
    if (isOpen) {
      startStream(facingMode);
    } else {
      stopStream();
    }
    return () => stopStream();
  }, [isOpen, facingMode, startStream, stopStream]);

  const handleTakePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      toast.error("Camera is still initializing. Please try again.");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          toast.error("Failed to capture photo.");
          return;
        }
        if (blob.size > 5 * 1024 * 1024) {
          toast.error("Captured image exceeds 5MB limit.");
          return;
        }
        const fileName = `${filePrefix}_${Date.now()}.jpg`;
        const file = new File([blob], fileName, { type: "image/jpeg" });
        onCapture(file);
        onClose();
      },
      "image/jpeg",
      0.92
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col sm:bg-black/80 sm:items-center sm:justify-center sm:p-6">
      <div className="relative w-full h-full bg-black flex flex-col sm:max-w-2xl sm:h-[80vh] sm:rounded-2xl sm:overflow-hidden sm:border sm:border-slate-700 shadow-2xl">
        {/* Top Overlay Bar */}
        <div className="absolute top-0 inset-x-0 z-10 flex items-center justify-between px-4 py-4 bg-gradient-to-b from-black/75 to-transparent text-white">
          <div className="flex items-center gap-2">
            <Camera size={18} className="text-cyan-400" />
            <span className="text-sm font-semibold tracking-wide">{title}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-black/40 hover:bg-black/60 text-white transition-colors"
            aria-label="Close camera"
          >
            <X size={20} />
          </button>
        </div>

        {/* Live Full-Bleed Viewfinder */}
        <div className="flex-1 w-full h-full overflow-hidden flex items-center justify-center bg-black">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-contain"
          />
          {initializing && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-white text-xs font-medium">
              Starting camera...
            </div>
          )}
        </div>

        {/* Bottom Camera Controls */}
        <div className="absolute bottom-0 inset-x-0 z-10 flex items-center justify-between px-6 py-6 bg-gradient-to-t from-black/85 via-black/40 to-transparent text-white">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-full text-xs font-semibold bg-white/15 hover:bg-white/25 backdrop-blur-sm transition-colors"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleTakePhoto}
            aria-label="Take Photo"
            className="w-16 h-16 rounded-full border-4 border-white flex items-center justify-center bg-white/20 hover:bg-white/30 active:scale-95 transition-all shadow-lg"
          >
            <span className="w-12 h-12 rounded-full bg-white block" />
          </button>

          <button
            type="button"
            onClick={() =>
              setFacingMode((prev) => (prev === "environment" ? "user" : "environment"))
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-white/15 hover:bg-white/25 backdrop-blur-sm transition-colors"
            title="Switch Camera"
          >
            <RefreshCw size={14} /> Flip
          </button>
        </div>
      </div>
    </div>
  );
}
