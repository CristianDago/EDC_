import { useState, ChangeEvent, FormEvent, useCallback, useEffect } from "react";
import type { Student } from "../interface/student/student";
import { DateTime } from "luxon";
import { mapStudentToFormData } from "../utils/student.form.mapper";
import { addStudent } from "../utils/fetch.students";
import { useAuth } from "../components/auth/auth.context";

export function useAddStudent(token: string | null | undefined) {
  const { role } = useAuth(); 
  const [formKey, setFormKey] = useState(Date.now());
  
  const [studentData, setStudentData] = useState<Student>({
    name: "", lastname: "", rut: "", sex: undefined, birthdate: undefined,
    nationality: "", address: "", phone: "", email: "", source: undefined,
    contact: "", contactDate: undefined, call1: "", call2: "", call3: "",
    comments1: "", comments2: "", comments3: "", positiveFeedback: "AÚN SIN RESPUESTAS",
    studentImage: undefined, birthCertificate: undefined, studyCertificate: undefined,
    linkDni: undefined, school: undefined, course: undefined,
    applicationPeriod: "", communicationPreference: undefined, createdAt: undefined,
  });

  const [successMessage, setSuccessMessage] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string>("");

  // Sincronizar escuela solo si el rol NO es admin
  useEffect(() => {
    if (role && role !== "admin") {
      setStudentData((prev) => ({ ...prev, school: role as any }));
    }
  }, [role]);

  const handleChange = useCallback((e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    // DEBUG: Descomenta la línea de abajo para ver en la consola si el cambio llega
    // console.log(`Cambiando ${name} a:`, value);

    setStudentData((prevData) => {
      if (type === "file") {
        const inputElement = e.target as HTMLInputElement;
        return { ...prevData, [name]: inputElement.files?.[0] || undefined };
      } 

      if ((name === "birthdate" || name === "contactDate") && value) {
        const dt = DateTime.fromISO(value, { zone: "America/Santiago" });
        return { ...prevData, [name]: dt.isValid ? dt.toISODate() : undefined };
      }

      // Si es el campo school y el valor es "admin", lo ignoramos
      if (name === "school" && value.toLowerCase() === "admin") {
        return { ...prevData, [name]: undefined };
      }

      return { ...prevData, [name]: value === "" ? undefined : value };
    });
  }, []);

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      setErrorMessage("");
      setSuccessMessage("");

      if (!token) {
        setErrorMessage("No estás autenticado. Por favor, inicia sesión.");
        return;
      }

      // --- CORRECCIÓN DE MAYÚSCULAS/MINÚSCULAS ---
      // Convertimos el rol a minúsculas para comparar siempre igual
      const userRole = role?.toLowerCase();
      let schoolToSubmit: string | undefined;

      if (userRole !== "admin") {
        // Si NO es admin (es decir, es un director), usamos su rol
        schoolToSubmit = role as string;
      } else {
        // Si ES admin, usamos lo que seleccionó en el formulario
        schoolToSubmit = studentData.school as unknown as string;
      }

      // LOGS DE VERIFICACIÓN (Pruébalos de nuevo)
      console.log("Rol detectado:", userRole);
      console.log("Escuela final elegida:", schoolToSubmit);

      // VALIDACIÓN DE SEGURIDAD
      if (!schoolToSubmit || schoolToSubmit === "" || schoolToSubmit.toLowerCase() === "admin") {
        setErrorMessage("Debe seleccionar una escuela válida (No puede ser ADMIN)");
        return;
      }

      const finalStudentData: Student = {
        ...studentData,
        school: schoolToSubmit as any
      };

      const formData = mapStudentToFormData(finalStudentData);

      try {
        await addStudent(token, formData);
        setSuccessMessage("Estudiante agregado con éxito.");
        
        // Reset del formulario
        setStudentData({
          name: "", lastname: "", rut: "", sex: undefined, birthdate: undefined,
          nationality: "", address: "", phone: "", email: "", source: undefined,
          contact: "", contactDate: undefined, call1: "", call2: "", call3: "",
          comments1: "", comments2: "", comments3: "", positiveFeedback: "AÚN SIN RESPUESTAS",
          studentImage: undefined, birthCertificate: undefined, studyCertificate: undefined,
          linkDni: undefined, 
          school: userRole !== "admin" ? (role as any) : undefined, 
          course: undefined, applicationPeriod: "", communicationPreference: undefined, createdAt: undefined,
        });
        setFormKey(Date.now());
      } catch (error: any) {
        console.error("Error al agregar estudiante:", error);
        setErrorMessage(error.message || "Error al agregar el estudiante.");
      }
    },
    [token, studentData, role]
  );

  return { successMessage, errorMessage, handleSubmit, studentData, handleChange, formKey };
}