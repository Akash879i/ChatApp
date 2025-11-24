// utils/uploadImage.ts
import axios from "axios";

export const uploadToCloudinary = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", "Akashpk"); // Your upload preset

  try {
    const res = await axios.post(
      "https://api.cloudinary.com/v1_1/dk4fqnzav/image/upload", // Replace with your cloud name
      formData,
      {
        onUploadProgress: (progressEvent) => {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          console.log(`Uploading: ${progress}%`);
        },
      }
    );
    return res.data.secure_url; // Get the image URL
  } catch (error) {
    console.error("Upload failed", error);
    throw error;
  }
};
