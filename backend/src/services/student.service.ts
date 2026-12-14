import { Student } from "../models/student.model";
import { HttpError } from "../utils/http.error.util";
import { CreationAttributes } from "sequelize";
import { googleDriveService } from "./google.drive.service";

const CURRENT_APPLICATION_PERIOD = "2027";

/**
 * Crea un estudiante asignando automáticamente el colegio según el rol del usuario
 */
const createStudent = async (
  studentData: Partial<CreationAttributes<Student>>,
  userRole: string
): Promise<Omit<Student, "id">> => {
  const { phone, name, lastname } = studentData;

  // Validaciones básicas
  const validateField = (field: any, fieldName: string): void => {
    if (!field) {
      throw new HttpError(`${fieldName} es obligatorio`, 400);
    }
  };

  validateField(name, "El nombre");
  validateField(lastname, "El apellido");
  validateField(phone, "El número de teléfono");

  const existingStudent = await Student.findOne({ where: { phone } });
  if (existingStudent) {
    throw new HttpError("El número de teléfono ya está registrado", 409);
  }

  // --- LÓGICA DE ASIGNACIÓN DE COLEGIO CORREGIDA ---
  // Normalizamos a minúsculas para que "ADMIN" y "admin" actúen igual
  const normalizedRole = userRole.toLowerCase();

  if (normalizedRole !== "admin") {
    // Si es un director (ej: su rol es "BUÍN"), forzamos su sede
    studentData.school = userRole as any;
  } else {
    // SI ES ADMIN:
    // Verificamos que lo que viene del front no sea nulo, vacío o el texto "ADMIN"
    const selectedSchool = studentData.school?.toString().toUpperCase();

    if (
      !selectedSchool ||
      selectedSchool === "ADMIN" ||
      selectedSchool === ""
    ) {
      throw new HttpError(
        "Como administrador, debes seleccionar un colegio válido (no puede ser ADMIN)",
        400
      );
    }
    // Si pasó la validación, Sequelize guardará el valor que venía en studentData.school
  }

  if (
    !studentData.applicationPeriod ||
    studentData.applicationPeriod.toString().trim() === ""
  ) {
    studentData.applicationPeriod = CURRENT_APPLICATION_PERIOD;
  }

  const newStudent = await Student.create(
    studentData as CreationAttributes<Student>
  );
  const { id, ...studentWithoutId } = newStudent.toJSON();

  return studentWithoutId;
};

/**
 * Obtiene todos los estudiantes filtrados por el rol (sede) del usuario
 * y por período de postulación.
 *
 * Reglas de negocio:
 * - Los roles de colegio (no admin) SIEMPRE ven únicamente el período vigente
 *   (CURRENT_APPLICATION_PERIOD), sin importar qué se les pida desde el front.
 * - Solo el rol "admin" puede solicitar otro período (ej. "2026" para historial).
 *   Si no especifica ninguno, también ve el período vigente por defecto.
 */
const getAllStudents = async (
  userRole: string,
  requestedApplicationPeriod?: string
): Promise<Student[]> => {
  const options: any = { where: {} };
  const normalizedRole = userRole.toLowerCase();

  if (normalizedRole !== "admin") {
    // Si no es admin, filtramos los resultados para que solo vea los de su sede
    options.where.school = userRole;
    // Y jamás puede ver historial: se fuerza el período vigente
    options.where.applicationPeriod = CURRENT_APPLICATION_PERIOD;
  } else {
    // El admin puede pedir el período que quiera; por defecto, el vigente
    options.where.applicationPeriod =
      requestedApplicationPeriod || CURRENT_APPLICATION_PERIOD;
  }

  const students = await Student.findAll(options);
  return students.map((student) => student.toJSON());
};

const assertSchoolAccess = (student: Student, userRole?: string): void => {
  if (!userRole || userRole.toLowerCase() === "admin") {
    return;
  }

  const normalize = (value?: string | null) =>
    (value ?? "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  if (normalize(student.school) !== normalize(userRole)) {
    throw new HttpError(
      "No tienes permiso para acceder a un estudiante de otra sede",
      403
    );
  }
};

const getStudentById = async (
  id: string,
  userRole?: string
): Promise<Student> => {
  const student = await Student.findByPk(id);
  if (!student) throw new HttpError("El ID de estudiante no es válido", 404);
  assertSchoolAccess(student, userRole);
  return student;
};

const updateStudentById = async (
  id: string,
  studentData: Partial<Student>,
  userRole?: string
): Promise<Omit<Student, "id">> => {
  const studentToUpdate = await Student.findByPk(id);

  if (!studentToUpdate) {
    throw new HttpError("No se pudo actualizar: ID inválido", 400);
  }

  assertSchoolAccess(studentToUpdate, userRole);

  if (userRole && userRole.toLowerCase() !== "admin") {
    studentData.school = studentToUpdate.school;
  }

  // Limpieza de archivos en Google Drive si se marcan como nulos o se reemplazan
  const driveFields: Array<{
    linkKey: "studentImage" | "birthCertificate" | "studyCertificate" | "linkDni";
    idKey:
      | "studentImageDriveId"
      | "birthCertificateDriveId"
      | "studyCertificateDriveId"
      | "linkDniDriveId";
  }> = [
    { linkKey: "studentImage", idKey: "studentImageDriveId" },
    { linkKey: "birthCertificate", idKey: "birthCertificateDriveId" },
    { linkKey: "studyCertificate", idKey: "studyCertificateDriveId" },
    { linkKey: "linkDni", idKey: "linkDniDriveId" },
  ];

  for (const { linkKey, idKey } of driveFields) {
    const previousDriveId = studentToUpdate[idKey];
    const nextLink = studentData[linkKey];
    const nextDriveId = studentData[idKey];

    if (nextLink === null && previousDriveId) {
      await googleDriveService.deleteFile(previousDriveId);
      studentData[idKey] = null;
    } else if (
      nextDriveId &&
      previousDriveId &&
      nextDriveId !== previousDriveId
    ) {
      try {
        await googleDriveService.deleteFile(previousDriveId);
      } catch {
        // No bloquear la actualización si falla la limpieza del archivo anterior
      }
    }
  }

  await studentToUpdate.update(studentData);
  const { id: studentId, ...studentWithoutId } = studentToUpdate.toJSON();

  return studentWithoutId;
};

const deleteStudentById = async (id: string, userRole?: string) => {
  const student = await Student.findByPk(id);
  if (!student) {
    throw new HttpError("No se encontró el estudiante para eliminar", 404);
  }
  assertSchoolAccess(student, userRole);

  const driveIds = [
    student.studentImageDriveId,
    student.birthCertificateDriveId,
    student.studyCertificateDriveId,
    student.linkDniDriveId,
  ].filter((driveId): driveId is string => Boolean(driveId));

  for (const driveId of driveIds) {
    try {
      await googleDriveService.deleteFile(driveId);
    } catch {
      // Continuamos con la eliminación del estudiante aunque un archivo en Drive falle
    }
  }

  await student.destroy();
  return { message: "Estudiante eliminado correctamente" };
};

export const studentService = {
  createStudent,
  getStudentById,
  getAllStudents,
  updateStudentById,
  deleteStudentById,
};