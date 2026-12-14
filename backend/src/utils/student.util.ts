import { MulterRequest } from "../interfaces/express.interface";
import {
  uploadFileToDrive,
  setFilePublic,
} from "../services/google.drive.service";
import fs from "fs";
import path from "path";
import { DateTime } from "luxon";

/**
 * Transforma strings a mayúsculas excepto campos protegidos.
 * Si el campo es 'school' y viene como 'admin' (minúscula), lo respetamos
 * para no romper la lógica de superusuario si así está en tu DB.
 */
export function transformStringsToUppercase(obj: any): any {
  if (typeof obj !== "object" || obj === null) {
    return obj;
  }

  const transformedObj: any = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const value = obj[key];

      // CAMPOS PROTEGIDOS: No se transforman a mayúsculas automáticamente
      const protectedFields = [
        "school",
        "email",
        "course",
        "applicationPeriod",
      ];

      if (protectedFields.includes(key)) {
        // Mantenemos el valor tal cual viene del frontend
        transformedObj[key] = value;
      } else if (typeof value === "string" && value !== "undefined") {
        // Campos de texto general (nombres, apellidos) a MAYÚSCULAS
        transformedObj[key] = value.toUpperCase();
      } else if (typeof value === "object" && value !== null) {
        transformedObj[key] = transformStringsToUppercase(value);
      } else {
        transformedObj[key] = value;
      }
    }
  }
  return transformedObj;
}

const handleFileUpload = async (file: Express.Multer.File) => {
  const filePath = path.join("uploads", file.filename);
  try {
    const uploadedFile = await uploadFileToDrive(
      filePath,
      file.filename,
      file.mimetype
    );

    await setFilePublic(uploadedFile.id ?? "");

    return {
      link: uploadedFile.webViewLink || uploadedFile.webContentLink,
      id: uploadedFile.id,
    };
  } catch (error) {
    console.error("Error en carga de archivo a Drive:", error);
    return null;
  } finally {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
};

export const processStudentFiles = async (
  req: MulterRequest
): Promise<{
  studentImage?: { link: string | null; id: string | null };
  birthCertificate?: { link: string | null; id: string | null };
  studyCertificate?: { link: string | null; id: string | null };
  linkDni?: { link: string | null; id: string | null };
}> => {
  const files = req.files as
    | { [fieldname: string]: Express.Multer.File[] }
    | undefined;

  const uploadedFiles: any = {};

  const fieldNames = [
    "studentImage",
    "birthCertificate",
    "studyCertificate",
    "linkDni",
  ];

  for (const field of fieldNames) {
    if (files?.[field]?.[0]) {
      const uploaded = await handleFileUpload(files[field][0]);
      uploadedFiles[field] = {
        link: uploaded?.link ?? null,
        id: uploaded?.id ?? null,
      };
    } else {
      uploadedFiles[field] = { link: null, id: null };
    }
  }

  return uploadedFiles;
};

/**
 * Normaliza los datos del estudiante antes de enviarlos a la base de datos.
 */
export const normalizeStudentData = (rawData: any): any => {
  const data = { ...rawData };

  // Limpiar valores "undefined" en string que envía a veces el FormData
  for (const key in data) {
    if (data[key] === "undefined") {
      data[key] = null;
    }
  }

  // Aplicamos la transformación selectiva de mayúsculas
  const uppercased = transformStringsToUppercase(data);

  // Formateo de fechas para que MySQL las entienda
  if (uppercased.birthdate) {
    uppercased.birthdate = DateTime.fromISO(uppercased.birthdate).toJSDate();
  }

  if (uppercased.contactDate) {
    uppercased.contactDate = DateTime.fromISO(
      uppercased.contactDate
    ).toJSDate();
  }

  return uppercased;
};
