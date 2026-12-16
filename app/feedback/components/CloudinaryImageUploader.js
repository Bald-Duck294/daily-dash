// CloudinaryImageUploader.js
"use client";

import { useState, useRef } from "react";
import { Camera, X, Upload, CheckCircle, Loader2 } from "lucide-react";
import Image from "next/image";
import { useEffect } from "react";

export default function CloudinaryImageUploader({
  images,
  onImagesChange,
  maxImages = 3,
  maxSizeKB = 500,
  takePhotoText = "Take Photo",
  uploadPhotosLabel = "Upload Photos (Optional - Max 3)",
}) {
  const [loading, setLoading] = useState(false);
  const [compressionStatus, setCompressionStatus] = useState("");
  const fileInputRef = useRef(null);
  const cameraInputRef = useRef(null);
    const [previewUrls, setPreviewUrls] = useState([]);

  useEffect(() => {
    // Revoke old URLs
    previewUrls.forEach((url) => URL.revokeObjectURL(url));

    // Create new URLs
    const newUrls = images.map((img) => URL.createObjectURL(img));
    setPreviewUrls(newUrls);

    // Cleanup on unmount
    return () => {
      newUrls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [images]);

  const compressImage = async (file) => {
    try {
      const bitmap = await createImageBitmap(file);
      const maxDim = 1920;
      let { width, height } = bitmap;
      if (width > maxDim || height > maxDim) {
        const ratio = Math.min(maxDim / width, maxDim / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(bitmap, 0, 0, width, height);
      bitmap.close?.();

      const blob = await new Promise((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.8),
      );
      if (!blob) return file;
      return new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), {
        type: "image/jpeg",
      });
    } catch {
      return file;
    }
  };

  const handleFileSelect = async (files) => {
    if (!files) return;

    const remainingSlots = maxImages - images.length;
    if (remainingSlots <= 0) {
      alert(`Maximum ${maxImages} images allowed`);
      return;
    }

    setLoading(true);
    setCompressionStatus("Processing images...");
    const newImages = [];

    try {
      for (let i = 0; i < Math.min(files.length, remainingSlots); i++) {
        const file = files[i];

        if (!file.type.startsWith("image/")) {
          alert(`File "${file.name}" is not an image`);
          continue;
        }

        setCompressionStatus(`Compressing ${file.name}...`);

        const compressedFile = await compressImage(file);
        const renamedFile = new File([compressedFile], file.name, {
          type: compressedFile.type,
          lastModified: Date.now(),
        });

        newImages.push(renamedFile);
      }

      onImagesChange([...images, ...newImages]);
      setCompressionStatus("Images processed successfully!");

      setTimeout(() => setCompressionStatus(""), 3000);
    } catch (error) {
      console.error("Error processing images:", error);
      alert("Error processing images. Please try again.");
      setCompressionStatus("");
    } finally {
      setLoading(false);
    }
  };

  const removeImage = (index) => {
    // Revoke URL before removing
    if (previewUrls[index]) {
      URL.revokeObjectURL(previewUrls[index]);
    }
    const updatedImages = images.filter((_, i) => i !== index);
    onImagesChange(updatedImages);
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  const openCamera = () => {
    cameraInputRef.current?.click();
  };

  const canAddMore = images.length < maxImages;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="flex items-center text-sm font-medium text-gray-700">
          <Camera className="h-4 w-4 mr-1" />
          {uploadPhotosLabel}
        </label>
      </div>

      <div className="grid grid-cols-1 gap-9 max-w-3xl">
        <button
          type="button"
          onClick={openCamera}
          disabled={!canAddMore || loading}
          className="flex items-center justify-center px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          <Camera className="h-5 w-5 mr-2" />
          {takePhotoText}
        </button>

        {/* <button
          type="button"
          onClick={openFileDialog}
          disabled={!canAddMore || loading}
          className="flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          <Upload className="h-5 w-5 mr-2" />
          Upload Files
        </button> */}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/*"
        onChange={(e) => handleFileSelect(e.target.files)}
        className="hidden"
        disabled={!canAddMore || loading}
      />

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={(e) => handleFileSelect(e.target.files)}
        className="hidden"
        disabled={!canAddMore || loading}
      />

      {loading && (
        <div className="flex items-center space-x-2 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
          <span className="text-sm text-blue-700">{compressionStatus}</span>
        </div>
      )}

      {compressionStatus && !loading && (
        <div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 rounded-lg">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <span className="text-sm text-green-700">{compressionStatus}</span>
        </div>
      )}

      {images.length > 0 && (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    {images.map((image, index) => (
      <div key={index} className="relative group">
      
        {previewUrls[index] ? (
          <Image
            src={previewUrls[index]}
            alt={`Photo ${index + 1}`}
            width={400}
            height={400}
            style={{
              objectFit: "cover",
              width: "100%",
              height: "250px",
              borderRadius: "0.5rem",
            }}
            unoptimized
          />
        ) : (
          // ✅ Show loading placeholder while URL is being created
          <div 
            className="w-full h-[250px] bg-gray-200 rounded-lg flex items-center justify-center"
          >
            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          </div>
        )}

        <button
          type="button"
          onClick={() => removeImage(index)}
          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
        >
          <X size={14} />
        </button>

        <div className="mt-2 text-xs text-gray-600 text-center">
          <div className="font-medium truncate">{image.name}</div>
          <div className="text-gray-500">
            {Math.round(image.size / 1024)}KB
            {image.size <= maxSizeKB * 1024 && (
              <span className="text-green-600 ml-1">✓</span>
            )}
          </div>
        </div>
      </div>
    ))}
  </div>
)}

    </div>
  );
}
