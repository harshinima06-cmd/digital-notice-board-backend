import { v2 as cloudinary } from "cloudinary";
import fs from "fs/promises";

// Reads the CLOUDINARY_URL environment variable automatically
cloudinary.config({ secure: true });

const cloudinaryUpload = async (req, res, next) => {
  if (!req.file) return next();

  try {
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: "notice-board",
      resource_type: "auto",
    });
    await fs.unlink(req.file.path);
    req.file.path = result.secure_url;
    next();
  } catch (error) {
    next(new Error(`File upload failed: ${error.message}`));
  }
};

export default cloudinaryUpload;