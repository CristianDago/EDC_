// src/config/sequelize.ts

import { Sequelize } from "sequelize-typescript";
import { User } from "../models/user.model";
import { Student } from "../models/student.model";
import logger from "../utils/logger.util";

const createSequelizeInstance = (
  connectionString: string,
  models: any[],
  name: string
): Sequelize => {
  if (!connectionString) {
    throw new Error(`❌ Variable de entorno para la base de datos '${name}' no definida.`);
  }

  logger.info(`Inicializando conexión a base de datos '${name}'`);

  return new Sequelize(connectionString, {
    dialect: "mysql",
    models,
    logging: false, // ⚠️ En producción puede mantenerse en false o usar logging: logger.info
  });
};

export const sequelizeUser = createSequelizeInstance(
  process.env.CONNECT_DG_USERS!,
  [User],
  "userdb"
);

export const sequelizeStudent = createSequelizeInstance(
  process.env.CONNECT_DG_STUDENTS!,
  [Student],
  "profiledb"
);
