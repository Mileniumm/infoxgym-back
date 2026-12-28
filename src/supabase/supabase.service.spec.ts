import { ConfigService } from '@nestjs/config';
import { SupabaseService } from './supabase.service';

const config = (valores: Record<string, string>) => new ConfigService(valores);

describe('SupabaseService', () => {
  it('avisa si faltan las variables de entorno', () => {
    expect(() => new SupabaseService(config({}))).toThrow('SUPABASE_URL');
  });

  it('cada cliente aislado es distinto del compartido', () => {
    const servicio = new SupabaseService(
      config({
        SUPABASE_URL: 'http://localhost:54321',
        SUPABASE_SERVICE_ROLE_KEY: 'clave-de-prueba',
      }),
    );
    expect(servicio.createIsolatedClient()).not.toBe(servicio.client);
  });
});
