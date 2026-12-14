import { useEffect, useState } from "react";
import { useAuth } from "../components/auth/auth.context";
import { fetchStudentsList } from "../utils/fetch.students";
import type { Student } from "../interface/student/student";

export const useStudentsList = (
  applicationPeriod?: string,
  enabled: boolean = true
) => {
  const { token } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!enabled) {
        setLoading(false);
        return;
      }
      if (!token) {
        setError("Token no proporcionado");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const data: Student[] = await fetchStudentsList(
          token,
          applicationPeriod
        );

        const sortedData = [...data].sort((a, b) => {
          const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return dateB - dateA;
        });

        setStudents(sortedData);
      } catch (err: any) {
        setError(err.message || "Error desconocido al obtener estudiantes");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, applicationPeriod, enabled]);

  return { students, error, loading };
};