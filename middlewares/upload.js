import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../lib/cloudinary.js";

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    let folder = "jobportal/attachments";
    let resource_type = "image";
    let allowed_formats = ["jpg", "jpeg", "png"];

    if (file.fieldname === "resume") {
      folder = "jobportal/resumes";
      resource_type = "raw"; 
      allowed_formats = ["pdf", "doc", "docx"];
    }

    return {
      folder,
      resource_type,
      allowed_formats,
    };
  },
});

const upload = multer({ storage });
export default upload;
