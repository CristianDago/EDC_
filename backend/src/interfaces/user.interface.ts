export type allowedRoles = 
  | "admin" 
  | "QUINTA NORMAL" 
  | "BUÍN" 
  | "LA GRANJA" 
  | "ÑUÑOA" 
  | "PUDAHUEL" 
  | "SAN MIGUEL";

export interface User {
  id: string;
  email: string;
  password: string;
  role: allowedRoles;
}
