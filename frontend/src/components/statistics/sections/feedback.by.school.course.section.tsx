import React from "react";
import { Table } from "../layouts/table";
import Constants from "../../../utils/constants";
import { FeedbackBySchoolCourseSectionProps } from "../../../interface/common/statistics/sections";
import { useAuth } from "../../auth/auth.context"; // Importar useAuth

export const FeedbackBySchoolCourseSection: React.FC<FeedbackBySchoolCourseSectionProps> =
  React.memo(({ filteredStatistics }) => {
    const { role } = useAuth();
    const allFeedbacks = Constants.allFeedbacks;

    const userRole = role?.toUpperCase();

    return (
      <div className="modulos">
        <h2>Estado de los estudiantes por escuela y curso</h2>
        {allFeedbacks.map((feedback) => {
          // Filtramos la data antes de pasarla a la tabla
          const tableData = filteredStatistics.studentsBySchoolCourseFeedback
            .filter((item) => {
              const matchesFeedback = item.feedback === feedback;
              // Si es ADMIN, solo importa el feedback. 
              // Si es SEDE, debe coincidir el feedback Y la escuela con su rol.
              if (!userRole || userRole === "ADMIN") return matchesFeedback;
              return matchesFeedback && item.Escuela.toUpperCase() === userRole;
            })
            .map((item) => ({
              Escuela: item.Escuela,
              Curso: item.Curso,
              Estudiantes: item.Estudiantes,
            }));

          // Si no hay datos para esta sede en este feedback, no renderizamos la sección
          if (tableData.length === 0) return null;

          return (
            <div key={feedback}>
              <h3>{feedback}</h3>
              <Table
                data={tableData}
                columns={["Escuela", "Curso", "Estudiantes"]}
              />
            </div>
          );
        })}
      </div>
    );
  });