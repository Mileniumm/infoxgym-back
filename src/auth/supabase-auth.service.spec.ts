import { ConfigService } from '@nestjs/config';
import { SupabaseService } from '../supabase/supabase.service';
import { SupabaseAuthService } from './supabase-auth.service';

/** Supabase acepta la contraseña de cualquiera; lo que se prueba es quién pasa. */
function crear(adminEmails: string) {
  const signInWithPassword = jest.fn(({ email }: { email: string }) =>
    Promise.resolve({
      data: { session: { access_token: 'token' }, user: { email } },
      error: null,
    }),
  );
  const getUser = jest.fn((email: string) =>
    Promise.resolve({ data: { user: { email } }, error: null }),
  );
  const supabase = {
    client: { auth: { getUser } },
    createIsolatedClient: () => ({ auth: { signInWithPassword } }),
  } as unknown as SupabaseService;

  return new SupabaseAuthService(
    supabase,
    new ConfigService({ ADMIN_EMAILS: adminEmails }),
  );
}

describe('SupabaseAuthService', () => {
  it('deja entrar a un correo de la lista, sin importar mayúsculas', async () => {
    const auth = crear('duenia@gym.com, Otra@gym.com');
    expect(await auth.login('otra@gym.com', 'x')).toEqual({
      token: 'token',
      email: 'otra@gym.com',
    });
  });

  it('rechaza una cuenta válida de Supabase que no es de administración', async () => {
    const auth = crear('duenia@gym.com');
    expect(await auth.login('socio@gym.com', 'x')).toBeNull();
    expect(await auth.isAdmin('socio@gym.com')).toBe(false);
  });

  it('si la lista está vacía, no entra nadie', async () => {
    expect(await crear('').login('duenia@gym.com', 'x')).toBeNull();
  });
});
