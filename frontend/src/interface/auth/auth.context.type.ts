export default interface AuthContextType {
  token: string | null;
  userId: string | null;
  email: string | null;
  role: string | null; // <-- Solo agregamos esto
  login: (token: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginError: string | null; 
}
