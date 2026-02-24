import jwt from "jsonwebtoken";

const secret = process.env.JWT_SECRET;

if (!secret) {
  throw new Error("JWT_SECRET must be provided");
}

// Añadimos 'role' como parámetro
export const generateAccessToken = (
  email: string,
  uid: string,
  role: string
) => {
  return jwt.sign({ email, uid, role }, secret, {
    expiresIn: "24h",
  });
};

export const verifyAccessToken = (token: string) => {
  return jwt.verify(token, secret) as jwt.JwtPayload;
};
