import JSZip from "jszip";
import { saveAs } from "file-saver";
import axiosInstance from "@/shared/api/axios.instance";

export const downloadImagesAsZip = async (photos, setProgress = null) => {
  if (!photos || photos.length === 0) return;

  const zip = new JSZip();
  const folder = zip.folder("Washroom_Images");

  try {
    for (let i = 0; i < photos.length; i++) {
      const photo = photos[i];
      const fileName =
        photo.file_name ||
        photo.image_url?.split("/").pop() ||
        `image_${i + 1}.jpg`;

      let blob;
      try {
        // Use backend proxy to avoid GCS CORS restrictions
        const response = await axiosInstance.get("/photo/download", {
          params: { url: photo.image_url, filename: fileName },
          responseType: "blob",
        });
        blob = new Blob([response.data]);
      } catch {
        const response = await fetch(photo.image_url);
        if (!response.ok) throw new Error(`Failed to fetch ${fileName}`);
        blob = await response.blob();
      }

      folder.file(fileName, blob);

      if (setProgress) {
        setProgress(Math.round(((i + 1) / photos.length) * 100));
      }
    }

    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, "washroom_images.zip");
  } catch (error) {
    console.error("Error generating ZIP:", error);
    throw error;
  }
};