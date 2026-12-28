export interface Session {
  token: string;
  email: string;
}

/**
 * Quién puede entrar al panel. El controller y el guard dependen de esta
 * clase; hoy la resuelve Supabase Auth.
 */
export abstract class AuthService {
  /** `null` si los datos no son correctos o la cuenta no es de administración. */
  abstract login(email: string, password: string): Promise<Session | null>;
  abstract isAdmin(token: string): Promise<boolean>;
}
