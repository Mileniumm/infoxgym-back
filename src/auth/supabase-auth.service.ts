import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SupabaseService } from '../supabase/supabase.service';
import { AuthService, Session } from './auth.service';

/**
 * Login con Supabase Auth. Tener cuenta en Supabase no alcanza: el correo
 * también tiene que estar en `ADMIN_EMAILS`.
 */
@Injectable()
export class SupabaseAuthService extends AuthService {
  private readonly admins: ReadonlySet<string>;

  constructor(
    private readonly supabaseService: SupabaseService,
    config: ConfigService,
  ) {
    super();
    this.admins = new Set(
      (config.get<string>('ADMIN_EMAILS') ?? '')
        .split(',')
        .map((email) => email.trim().toLowerCase())
        .filter(Boolean),
    );
  }

  async login(email: string, password: string): Promise<Session | null> {
    // Un cliente nuevo por login: iniciar sesión cambia los permisos del
    // cliente, y el compartido tiene que seguir usando la clave del servidor.
    const { data, error } = await this.supabaseService
      .createIsolatedClient()
      .auth.signInWithPassword({ email, password });

    if (error || !data.session || !this.esAdmin(data.user?.email)) return null;
    return { token: data.session.access_token, email };
  }

  async isAdmin(token: string): Promise<boolean> {
    const { data, error } =
      await this.supabaseService.client.auth.getUser(token);
    return !error && this.esAdmin(data.user?.email);
  }

  private esAdmin(email: string | undefined): boolean {
    return email !== undefined && this.admins.has(email.toLowerCase());
  }
}
