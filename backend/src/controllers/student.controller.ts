import { NextFunction, Request, Response } from "express";
import { studentService } from "../services/student.service";
import { MulterRequest } from "../interfaces/express.interface";
import {
  processStudentFiles,
  normalizeStudentData,
} from "../utils/student.util";

const createStudentHandler = async (
  req: MulterRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    let studentData = normalizeStudentData(req.body);
    const uploadedFileDetails = await processStudentFiles(req);

    // CORRECCIÓN AQUÍ: Comparamos el rol en minúsculas
    const userRole = req.role?.toLowerCase();

    // Si el rol es admin, usamos lo que viene del formulario.
    // Si no, usamos el rol original (ej: "BUÍN")
    const schoolToAssign = userRole === "admin" ? studentData.school : req.role;

    const newStudentData = {
      ...studentData,
      school: schoolToAssign,
      studentImage: uploadedFileDetails.studentImage?.link,
      birthCertificate: uploadedFileDetails.birthCertificate?.link,
      studyCertificate: uploadedFileDetails.studyCertificate?.link,
      linkDni: uploadedFileDetails.linkDni?.link,
      studentImageDriveId: uploadedFileDetails.studentImage?.id,
      birthCertificateDriveId: uploadedFileDetails.birthCertificate?.id,
      studyCertificateDriveId: uploadedFileDetails.studyCertificate?.id,
      linkDniDriveId: uploadedFileDetails.linkDni?.id,
    };

    // Pasamos el rol original al servicio
    const newStudent = await studentService.createStudent(
      newStudentData,
      req.role!
    );
    res.json(newStudent);
  } catch (error) {
    next(error);
  }
};

const getAllStudentsHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // El middleware verifyToken ya puso el rol en req.role
    // El período es opcional (?applicationPeriod=2026); el service decide
    // si el rol tiene permiso para usarlo o no.
    const requestedApplicationPeriod = req.query.applicationPeriod as
      | string
      | undefined;

    const students = await studentService.getAllStudents(
      req.role!,
      requestedApplicationPeriod
    );
    res.json(students);
  } catch (error) {
    next(error);
  }
};

const getStudentByIdHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const student = await studentService.getStudentById(id, req.role);
    res.json(student);
  } catch (error) {
    next(error);
  }
};

const updateStudentHandler = async (
  req: MulterRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const existingStudent = await studentService.getStudentById(id, req.role);

    let studentData = normalizeStudentData(req.body);
    const uploadedFileDetails = await processStudentFiles(req);

    const updatedData: any = { ...studentData };

    const fileFields = [
      { field: "studentImage", idField: "studentImageDriveId" },
      { field: "birthCertificate", idField: "birthCertificateDriveId" },
      { field: "studyCertificate", idField: "studyCertificateDriveId" },
      { field: "linkDni", idField: "linkDniDriveId" },
    ];

    for (const { field, idField } of fileFields) {
      const file =
        uploadedFileDetails[field as keyof typeof uploadedFileDetails];
      if (req.body[`${field}_delete`] === "true") {
        updatedData[field] = null;
        updatedData[idField] = null;
      } else {
        updatedData[field] = file?.link ?? (existingStudent as any)[field];
        updatedData[idField] = file?.id ?? (existingStudent as any)[idField];
      }
    }

    const updatedStudent = await studentService.updateStudentById(
      id,
      updatedData,
      req.role
    );
    res.json(updatedStudent);
  } catch (error) {
    next(error);
  }
};

const deleteStudentHandler = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { id } = req.params;
    const result = await studentService.deleteStudentById(id, req.role);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const studentController = {
  createStudentHandler,
  getStudentByIdHandler,
  updateStudentHandler,
  deleteStudentHandler,
  getAllStudentsHandler,
};