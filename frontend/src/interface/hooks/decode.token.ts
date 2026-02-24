import { JwtPayload } from "jwt-decode";

export interface DecodedToken extends JwtPayload {
  uid?: string;
  email?: string;
  role?: string;
  exp?: number;
}

export interface UseDecodeTokenResult {
  userId: string | null;
  email: string | null;
  role: string | null; // <-- Para saber si es admin o sede
  error: string | null;
  decodeToken: (token: string | null) => DecodedToken | null;
}
