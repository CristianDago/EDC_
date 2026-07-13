import React, { useState, useMemo } from "react";
import { useAuth } from "../auth/auth.context";
import { useNavigate } from "react-router-dom";
import css from "../../assets/styles/components/sidebar.module.scss";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBars,
  faTimes,
  faHouse,
  faChartPie,
  faGraduationCap,
  faSchool,
  faClockRotateLeft,
} from "@fortawesome/free-solid-svg-icons";
import logo from "../../assets/images/logo-escuelas-blanco.png";

import { generateCourseOptions } from "../../utils/navigation.options";
// import Constants from "../../utils/constants";

import DropdownOptions from "../common/dropdown-options/drop.down.options";

const Sidebar: React.FC = () => {
  // 1. EXTRAEMOS 'logout' y 'role' del contexto
  const { logout, role } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const isAdmin = role?.toLowerCase() === "admin";

  const toggleMenu = () => setIsMenuOpen((prev) => !prev);

  const handleLogout = () => {
    logout();
    navigate("/");
    setIsMenuOpen(false);
  };

  const handleItemClick = (path: string) => {
    navigate(path);
    setIsMenuOpen(false);
  };

  const handleDropdownClick = (label: string) => {
    setActiveDropdown((prev) => (prev === label ? null : label));
  };

  // 2. LÓGICA DE FILTRADO POR ROL (Corregida para ADMIN/admin)
  const dropdownItems = useMemo(() => {
    const allSchools = [
      { label: "Quinta normal", value: "QUINTA NORMAL", slug: "quinta-normal" },
      { label: "Buín", value: "BUÍN", slug: "buin" },
      { label: "La Granja", value: "LA GRANJA", slug: "la-granja" },
      { label: "Ñuñoa", value: "ÑUÑOA", slug: "nunoa" },
      { label: "Pudahuel", value: "PUDAHUEL", slug: "pudahuel" },
      { label: "San Miguel", value: "SAN MIGUEL", slug: "san-miguel" },
    ];

    // Normalizamos el rol a minúsculas para comparar con "admin"
    const userRole = role?.toLowerCase();

    // Si es administrador, ve toda la lista.
    // Si no, filtramos comparando ambos valores en mayúsculas para evitar fallos de tipeo.
    const filteredSchools =
      userRole === "admin"
        ? allSchools
        : allSchools.filter(
            (school) => school.value.toUpperCase() === role?.toUpperCase()
          );

    // Mapeamos el resultado final para la vista
    return filteredSchools.map((school) => ({
      label: school.label,
      options: generateCourseOptions(school.slug),
    }));
  }, [role]);

  return (
    <>
      {/* Botón de hamburguesa para móviles */}
      <button className={css.hamburger} onClick={toggleMenu}>
        <FontAwesomeIcon icon={isMenuOpen ? faTimes : faBars} />
      </button>

      {/* Overlay oscuro para móviles */}
      {isMenuOpen && <div className={css.overlay} onClick={toggleMenu} />}

      <div className={`${css.sidebar} ${isMenuOpen ? css.open : ""}`}>
        <div className={css.logoContainer}>
          <img src={logo} alt="Logo" className={css.logo} />
        </div>

        <ul>
          <li onClick={() => handleItemClick("/dashboard")}>
            <FontAwesomeIcon icon={faHouse} className={css.icons} />
            Inicio
          </li>
          <li onClick={() => handleItemClick("/dashboard/add-student")}>
            <FontAwesomeIcon icon={faGraduationCap} className={css.icons} />
            Agregar estudiante
          </li>
          <li onClick={() => handleItemClick("/dashboard/estadisticas")}>
            <FontAwesomeIcon icon={faChartPie} className={css.icons} />
            Estadísticas
          </li>
          {isAdmin && (
            <li onClick={() => handleItemClick("/dashboard/historial")}>
              <FontAwesomeIcon icon={faClockRotateLeft} className={css.icons} />
              Historial 2026
            </li>
          )}
        </ul>

        <h3 className={css.sectionTitle}>Colegios</h3>
        <ul>
          {dropdownItems.map((item) => (
            <li
              key={item.label}
              className={`${css.dropdownContainer} ${
                activeDropdown === item.label ? css.open : ""
              }`}
            >
              <div
                className={css.dropdownToggle}
                onClick={() => handleDropdownClick(item.label)} // El click solo aquí
              >
                <FontAwesomeIcon icon={faSchool} className={css.icons} />
                <span>{item.label}</span>
              </div>

              <DropdownOptions
                options={item.options}
                className={css.dropdownMenu}
                style={{
                  // 'max-height' se adapta al contenido. 400px es el tope, pero si
                  // hay 3 cursos, medirá exactamente lo que midan esos 3.
                  maxHeight: activeDropdown === item.label ? "400px" : "0",
                  opacity: activeDropdown === item.label ? 1 : 0,
                  overflow: "hidden",
                  transition:
                    activeDropdown === item.label
                      ? "max-height 0.5s ease-in, opacity 0.3s ease"
                      : "max-height 0.3s ease-out, opacity 0.2s ease",
                }}
              />
            </li>
          ))}
        </ul>

        <button className={css.logoutButton} onClick={handleLogout}>
          Salir
        </button>
      </div>
    </>
  );
};

export default Sidebar;