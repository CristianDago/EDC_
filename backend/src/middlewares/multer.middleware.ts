import multer from "multer";
import path from "path";
import fs from "fs";
import { HttpError } from "../utils/http.error.util";

const uploadDir = "uploads";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: `${uploadDir}/`,
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

const allowedMimeTypes = (mimeType: string) =>
  mimeType.startsWith("image/") || mimeType === "application/pdf";

export const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB por archivo
  },
  fileFilter: (_req, file, cb) => {
    if (allowedMimeTypes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new HttpError(
          "Formato de archivo no permitido. Solo se aceptan imágenes o PDF.",
          400
        )
      );
    }
  },
});
