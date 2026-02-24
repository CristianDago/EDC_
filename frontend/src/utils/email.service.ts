// email.service.ts
import { Student } from "../interface/student/student";

export const sendEnrollmentEmail = (student: Student) => {
  if (!student.email) {
    alert("El estudiante no tiene un correo electrónico registrado.");
    return;
  }

  const subject = `Información de matrícula: ${student.name} ${student.lastname}`;
  
  const body = `Estimado/a ${student.name.toUpperCase()},%0D%0A` +
               `__________________________________________________________%0D%0A%0D%0A` +
               `Le informamos que el proceso de matrícula en ${student.school}%0D%0A` +
               `ha finalizado exitosamente.%0D%0A%0D%0A` +
               `DETALLES DEL REGISTRO:%0D%0A` +
               `• Institución: ${student.school}%0D%0A` +
               `• Curso: ${student.course || "Pendiente"}%0D%0A` +
               `• Estado: MATRICULADO%0D%0A` +
               `__________________________________________________________%0D%0A%0D%0A` +
               `Para dudas o consultas, puede responder a este mismo correo.%0D%0A%0D%0A` +
               `Atentamente,%0D%0A` +
               `Administración ${student.school}`;

  const mailtoLink = `mailto:${student.email}?subject=${encodeURIComponent(subject)}&body=${body}`;
  
  window.location.href = mailtoLink;
};