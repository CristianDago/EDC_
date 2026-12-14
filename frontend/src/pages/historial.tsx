import { Navigate } from "react-router-dom";
import { Grid } from "../components/common/grid/grid";
import { useStudentsList } from "../hooks/use.students.list";
import { StudentTable } from "../components/student-table/student.table";
import { useAuth } from "../components/auth/auth.context";

const HISTORIAL_APPLICATION_PERIOD = "2026";

export default function Historial() {
  const { role } = useAuth();
  const isAdmin = role?.toLowerCase() === "admin";

  const { students, error, loading } = useStudentsList(
    HISTORIAL_APPLICATION_PERIOD,
    isAdmin
  );

  // Doble resguardo: aunque el backend ya fuerza el período vigente para
  // roles que no son admin, si alguien entra directo a esta URL sin ser
  // admin lo mandamos de vuelta al dashboard normal.
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  if (loading) return <p>Cargando estudiantes...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <Grid>
      <StudentTable
        students={students}
        title={`Historial ${HISTORIAL_APPLICATION_PERIOD} (${students.length})`}
        viewProfilePath="/dashboard/student"
      />
    </Grid>
  );
}