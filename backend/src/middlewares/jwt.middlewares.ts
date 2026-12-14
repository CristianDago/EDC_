import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/auth.util";

declare module "express-serve-static-core" {
  interface Request {
    email?: string;
    uid?: string;
    role?: string; 
  }
}
export const verifyToken = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    res.status(401).json({ error: "No se proporcionó un token" });
    return;
  }

  const token = authHeader.split(" ")[1];

  try {
    const payload = verifyAccessToken(token);
    req.email = payload.email;
    req.uid = payload.uid;
    req.role = payload.role; // Aseguramos que el rol también esté disponible en la solicitud
    next();
  } catch (error) {
    res.status(401).json({ error: "Token inválido" });
  }
};

export const requireAdmin = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (req.role?.toLowerCase() !== "admin") {
    res.status(403).json({
      error: "Acceso denegado: se requieren permisos de administrador",
    });
    return;
  }
  next();
};
