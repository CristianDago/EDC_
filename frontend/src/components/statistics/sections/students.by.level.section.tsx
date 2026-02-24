import React, { useMemo } from "react";
import { Table } from "../layouts/table";
import { StudentsByLevelSectionProps } from "../../../interface/common/statistics/sections";
import { useAuth } from "../../auth/auth.context"; // Importar useAuth

export const StudentsByLevelSection: React.FC<StudentsByLevelSectionProps> =
  React.memo(({ filteredStatistics }) => {
    const { role } = useAuth();

    const studentsBySchoolCourseData = useMemo(() => {
      const userRole = role?.toUpperCase();
      
      return Object.entries(filteredStatistics.studentsByCollegeCourse)
        // FILTRO: Si no es admin, solo mostrar la escuela que coincida con el rol
        .filter(([school]) => {
          if (!userRole || userRole === "ADMIN") return true;
          return school.toUpperCase() === userRole;
        })
        .map(([school, courses]) => {
          const courseData = Object.entries(courses).map(([course, count]) => ({
            Curso: course,
            Estudiantes: count || 0,
          }));

          return {
            school,
            courses: courseData,
          };
        });
    }, [filteredStatistics, role]);

    return (
      <div className="modulos">
        <h2>Estudiantes por nivel</h2>
        {studentsBySchoolCourseData.map((schoolData) => (
          <div key={schoolData.school}>
            <h3>{schoolData.school}</h3>
            <Table
              data={schoolData.courses}
              columns={["Curso", "Estudiantes"]}
            />
          </div>
        ))}
        
        {/* Solo mostrar "Sin colegio" si el usuario es Admin */}
        {(role?.toUpperCase() === "ADMIN") && (
          <Table
            data={[
              {
                "Estudiantes sin colegio/curso":
                  filteredStatistics.studentsWithoutSchoolAndCourse,
              },
            ]}
            columns={["Estudiantes sin colegio/curso"]}
          />
        )}
      </div>
    );
  });