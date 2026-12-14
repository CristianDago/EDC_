import React, { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import css from "../../assets/styles/components/student.table.module.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCircleRight,
  faCircleLeft,
  faRotateLeft,
} from "@fortawesome/free-solid-svg-icons";
import { StudentTableProps } from "../../interface/common/statistics/statistics";
import Constants from "../../utils/constants";

export const StudentTable: React.FC<StudentTableProps> = ({
  students,
  title,
  viewProfilePath,
}) => {
  const navigate = useNavigate();

  // --- ESTADOS INICIALIZADOS DESDE SESSION STORAGE ---
  const [searchQuery, setSearchQuery] = useState(
    () =>
      sessionStorage.getItem("table_searchQuery") ??
      sessionStorage.getItem("table_searchRut") ??
      ""
  );
  const [filterFeedback, setFilterFeedback] = useState(
    () => sessionStorage.getItem("table_filterFeedback") || ""
  );
  const [currentPage, setCurrentPage] = useState(
    () => Number(sessionStorage.getItem("table_currentPage")) || 1
  );

  const studentsPerPage = 20;

  const normalizeText = (value: string) =>
    value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");

  const colors: Record<string, string> = {
    "AÚN SIN RESPUESTAS": "#ffffff",
    "NO SE MATRICULARÁ": "#ff0000",
    INCONTACTABLE: "#ff9900",
    "PERSONA INTERESADA QUE ENVIARÁ DOCUMENTACIÓN": "#ffff00",
    "PERSONA QUE ENVIÓ DOCUMENTACIÓN PERO LE FALTA FIRMAR SU MATRÍCULA":
      "#00ffff",
    "PERSONA QUE IRÁ A MATRICULARSE DIRECTAMENTE A LA ESCUELA": "#ff00ff",
    "PERSONA CON DOCUMENTACIÓN Y MATRÍCULA FIRMADA EN ESCUELA": "#00ff00",
    "INTERESADA PARA PRÓXIMO AÑO": "#1155cc",
    "PERSONA QUE ENVÍA DOCUMENTACIÓN Y SE DEBE TRASLADAR A OTRA PLANILLA":
      "#9900ff",
  };

  const getBackgroundColor = (positiveFeedback: string) => {
    return colors[positiveFeedback] || "#FFFFFF";
  };

  // --- PERSISTENCIA DE FILTROS ---
  useEffect(() => {
    sessionStorage.setItem("table_searchQuery", searchQuery);
    sessionStorage.removeItem("table_searchRut");
    sessionStorage.setItem("table_filterFeedback", filterFeedback);
    sessionStorage.setItem("table_currentPage", currentPage.toString());
  }, [searchQuery, filterFeedback, currentPage]);

  // --- RECUPERACIÓN DE SCROLL ---
  useEffect(() => {
    const savedScroll = sessionStorage.getItem("table_scrollPosition");
    if (savedScroll && students.length > 0) {
      // Pequeño timeout para asegurar que el DOM se haya renderizado
      setTimeout(() => {
        window.scrollTo(0, parseInt(savedScroll));
      }, 100);
    }
  }, [students]);

  const memoizedFilteredStudents = useMemo(() => {
    const normalizedQuery = normalizeText(searchQuery.trim());
    const queryTokens = normalizedQuery ? normalizedQuery.split(/\s+/) : [];

    return students.filter((student) => {
      const matchesFeedback =
        filterFeedback === "" || student.positiveFeedback === filterFeedback;

      if (!matchesFeedback) return false;
      if (queryTokens.length === 0) return true;

      const searchableText = normalizeText(
        `${student.name ?? ""} ${student.lastname ?? ""} ${student.rut ?? ""}`
      );
      const cleanStudentRut = normalizeText(student.rut ?? "").replace(
        /\./g,
        ""
      );

      return queryTokens.every((token) => {
        const cleanToken = token.replace(/\./g, "");
        return (
          searchableText.includes(token) ||
          (cleanToken.length > 0 && cleanStudentRut.includes(cleanToken))
        );
      });
    });
  }, [students, searchQuery, filterFeedback]);

  const totalPages = Math.max(
    1,
    Math.ceil(memoizedFilteredStudents.length / studentsPerPage)
  );

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const indexOfLastStudent = currentPage * studentsPerPage;
  const indexOfFirstStudent = indexOfLastStudent - studentsPerPage;
  const currentStudents = memoizedFilteredStudents.slice(
    indexOfFirstStudent,
    indexOfLastStudent
  );

  const handleViewProfile = (id: string) => {
    // Guardamos el scroll antes de salir
    sessionStorage.setItem("table_scrollPosition", window.scrollY.toString());
    navigate(`${viewProfilePath}/${id}`);
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setFilterFeedback("");
    setCurrentPage(1);
    sessionStorage.removeItem("table_scrollPosition");
  };

  return (
    <>
      <h1>{title}</h1>
      <p className={css.counter}>
        Total de estudiantes: {memoizedFilteredStudents.length}
      </p>

      <div className={css.filters}>
        <input
          type="text"
          placeholder="Buscar por nombre, apellido o RUT"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
        />
        <select
          value={filterFeedback}
          onChange={(e) => {
            setFilterFeedback(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="">Todos los estados</option>
          {Constants.allFeedbacks
            .filter((feedbackOption) => feedbackOption !== "")
            .map((feedbackOption) => (
              <option key={feedbackOption} value={feedbackOption}>
                {feedbackOption}
              </option>
            ))}
        </select>

        {/* Botón opcional para resetear filtros rápidamente */}
        <button
          onClick={handleClearFilters}
          className={css.clearButton}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "5px",
            padding: "8px 12px",
            fontSize: "0.9rem",
          }}
        >
          <FontAwesomeIcon icon={faRotateLeft} />
          Limpiar Filtros
        </button>
      </div>

      <div className={css.studentTableContainer}>
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Apellido</th>
              <th>RUT</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {currentStudents.length > 0 ? (
              currentStudents.map((student) => (
                <tr key={student.id || JSON.stringify(student)}>
                  <td>{student.name}</td>
                  <td>{student.lastname}</td>
                  <td>{student.rut}</td>
                  <td
                    style={{
                      backgroundColor: getBackgroundColor(
                        student.positiveFeedback
                      ),
                      fontSize: "0.8rem",
                      fontWeight: "bold",
                    }}
                  >
                    {student.positiveFeedback}
                  </td>
                  <td>
                    <button
                      onClick={() => handleViewProfile(student.id!)}
                      className={css.viewProfileButton}
                    >
                      Ver Perfil
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={5}
                  style={{ textAlign: "center", padding: "20px" }}
                >
                  No hay estudiantes que coincidan con los filtros aplicados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className={css.pagination}>
        <button
          onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
          disabled={currentPage === 1}
          aria-label="Página anterior"
        >
          <FontAwesomeIcon icon={faCircleLeft} className={css.icons} />
        </button>
        <span>
          Página {currentPage} de {totalPages}
        </span>
        <button
          onClick={() =>
            setCurrentPage((prev) => Math.min(prev + 1, totalPages))
          }
          disabled={currentPage === totalPages}
          aria-label="Página siguiente"
        >
          <FontAwesomeIcon icon={faCircleRight} className={css.icons} />
        </button>
      </div>
    </>
  );
};
