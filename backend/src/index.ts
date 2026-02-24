import "dotenv/config";
import app from "./app";
import { sequelizeStudent, sequelizeUser } from "./config/sequelize";
import { createServer } from "http";
import logger from "./utils/logger.util";

const port = process.env.PORT || 3000;
const server = createServer(app);

const main = async () => {
  // --- USER DB: Conexión segura ---
  try {
    await sequelizeUser.authenticate();
    // sync() sin parámetros: solo crea tablas si NO existen. Jamás borra datos.
    await sequelizeUser.sync(); 
    logger.info("Base de datos 'userdb' conectada y sincronizada (safe).");
  } catch (error) {
    logger.error("Error conectando a 'userdb':", error);
    process.exit(1);
  }

  // --- STUDENT DB: Conexión ultra-segura ---
  // Eliminamos RESET_STUDENTS para que no dependa de variables externas peligrosas
  try {
    await sequelizeStudent.authenticate();
    
    /* MODIFICACIÓN DE SEGURIDAD:
       Cambiamos cualquier lógica de 'force' por un sync() simple.
       Esto garantiza que los datos existentes se mantengan intactos.
    */
    await sequelizeStudent.sync(); 
    logger.info("'profiledb' (students) conectada y sincronizada en modo seguro (No-Drop).");

  } catch (error) {
    logger.error("Error conectando/sincronizando 'profiledb':", error);
    process.exit(1);
  }

  server.listen(port, () => {
    logger.info(`Servidor iniciado en puerto ${port}`);
  });

  // --- APAGADO CONTROLADO ---
  const gracefulShutdown = async (signal: string) => {
    logger.warn(`${signal} recibido. Iniciando apagado del servidor...`);
    try {
      await new Promise<void>((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
      await sequelizeUser.close();
      await sequelizeStudent.close();
      logger.info("Conexiones a BD cerradas correctamente.");
      process.exit(0);
    } catch (error) {
      logger.error("Error durante el apagado:", error);
      process.exit(1);
    }
  };

  process.on("SIGTERM", () => gracefulShutdown("SIGTERM"));
  process.on("SIGINT", () => gracefulShutdown("SIGINT"));
};

main();