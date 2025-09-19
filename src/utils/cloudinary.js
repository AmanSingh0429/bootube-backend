import { v2 as cloudinary } from 'cloudinary'
import fs from 'fs'

const configureCloudinary = () => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
  console.log('Cloudinary configured');
}

const uploadOnCloudinary = async (localFilePath) => {
  console.log('Cloudinary Config:', {
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
  try {
    console.log("Attempting to upload file:", localFilePath);

    if (!localFilePath) {
      console.log("No local file path provided");
      return null;
    }

    // Check if file actually exists
    if (!fs.existsSync(localFilePath)) {
      console.log("File does not exist at path:", localFilePath);
      return null;
    }

    console.log("File exists, proceeding with Cloudinary upload");

    // UPLOADING TO CLOUDINARY
    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: 'auto'
    });

    console.log("Cloudinary upload successful:", response.url);
    fs.unlinkSync(localFilePath);
    return response;

  } catch (error) {
    console.error("Cloudinary upload error:", error);

    // Remove the locally stored file if operation failed
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
      console.log("Removed local file after failed upload");
    }

    return null;
  }
}

export { uploadOnCloudinary, configureCloudinary }