"use client";

import { useState } from "react";
import { RotateCw, X, Check } from "lucide-react";
import toast from "react-hot-toast";

export default function ImagePreviewModal({
  isOpen,
  imageUrl,
  title = "Image Preview",
  canRotate = true,
  onClose,
  onSaveRotated,
}) {
  const [rotation, setRotation] = useState(0);
  const [saving, setSaving] = useState(false);

  if (!isOpen || !imageUrl) return null;

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
  };

  const handleClose = () => {
    setRotation(0);
    onClose();
  };

  const handleApplyRotation = () => {
    if (rotation === 0 || !onSaveRotated) {
      handleClose();
      return;
    }
    setSaving(true);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const isQuarterTurn = rotation === 90 || rotation === 270;
        canvas.width = isQuarterTurn ? img.naturalHeight : img.naturalWidth;
        canvas.height = isQuarterTurn ? img.naturalWidth : img.naturalHeight;
        const ctx = canvas.getContext("2d");
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

        canvas.toBlob(
          (blob) => {
            setSaving(false);
            if (!blob) {
              toast.error("Failed to rotate image.");
              return;
            }
            const file = new File([blob], `rotated_${Date.now()}.jpg`, {
              type: "image/jpeg",
            });
            onSaveRotated(file);
            setRotation(0);
            onClose();
          },
          "image/jpeg",
          0.92
        );
      } catch {
        setSaving(false);
        toast.error("Cannot rotate this remote image due to browser CORS restrictions.");
      }
    };
    img.onerror = () => {
      setSaving(false);
      toast.error("Failed to load image for rotation.");
    };
    img.src = imageUrl;
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 flex flex-col items-center justify-center p-3 sm:p-6"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-3xl bg-slate-900 rounded-2xl overflow-hidden border border-slate-700 shadow-2xl flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 text-white">
          <span className="text-sm font-semibold truncate">{title}</span>
          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 rounded-full hover:bg-slate-800 text-slate-300 hover:text-white transition-colors"
            aria-label="Close preview"
          >
            <X size={18} />
          </button>
        </div>

        {/* Image Stage */}
        <div className="flex-1 min-h-[280px] sm:min-h-[420px] bg-black flex items-center justify-center overflow-hidden p-4">
          <img
            src={imageUrl}
            alt={title}
            style={{ transform: `rotate(${rotation}deg)` }}
            className="max-w-full max-h-[65vh] object-contain transition-transform duration-200"
          />
        </div>

        {/* Footer Controls */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-800 bg-slate-900 text-white">
          <div>
            {canRotate && (
              <button
                type="button"
                onClick={handleRotate}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors"
              >
                <RotateCw size={15} />
                Rotate 90° {rotation > 0 ? `(${rotation}°)` : ""}
              </button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
            >
              Close
            </button>
            {canRotate && rotation !== 0 && (
              <button
                type="button"
                onClick={handleApplyRotation}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-700 text-white transition-colors disabled:opacity-60"
              >
                <Check size={15} />
                {saving ? "Saving..." : "Apply Rotation"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
