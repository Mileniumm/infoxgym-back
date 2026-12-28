import { ConfigService } from '@nestjs/config';
import { SupabaseService } from '../supabase/supabase.service';
import { SupabaseScheduleRepository } from './supabase-schedule.repository';

const DATOS = {
  start_time: '09:00',
  end_time: '10:00',
  activity: 'Boxeo',
  trainer: 'Profe',
};

describe('SupabaseScheduleRepository', () => {
  const fetchOriginal = global.fetch;
  let pedidos: { url: string; method?: string; body?: string }[];

  /** Usa el cliente real de Supabase y reemplaza solo la red. */
  const conRespuesta = (respuesta: unknown) => {
    pedidos = [];
    global.fetch = ((url: string, init: RequestInit) => {
      pedidos.push({
        url: decodeURIComponent(String(url)),
        method: init.method,
        body: init.body as string | undefined,
      });
      return Promise.resolve(
        new Response(JSON.stringify(respuesta), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }),
      );
    }) as typeof fetch;

    return new SupabaseScheduleRepository(
      new SupabaseService(
        new ConfigService({
          SUPABASE_URL: 'http://localhost:54321',
          SUPABASE_SERVICE_ROLE_KEY: 'clave-de-prueba',
        }),
      ),
    );
  };

  afterEach(() => {
    global.fetch = fetchOriginal;
  });

  it('al editar manda solo los datos de la clase, sin tocar el día', async () => {
    const repositorio = conRespuesta({ ...DATOS, id: 5, day_id: 1 });

    await repositorio.update(5, DATOS);

    expect(pedidos[0].method).toBe('PATCH');
    expect(pedidos[0].url).toContain('id=eq.5');
    expect(JSON.parse(pedidos[0].body!)).toEqual(DATOS);
  });

  it('devuelve las horas sin segundos', async () => {
    const repositorio = conRespuesta([
      {
        id: 1,
        name: 'Lunes',
        schedules: [
          { ...DATOS, id: 5, start_time: '08:00:00', end_time: '09:00:00' },
        ],
      },
    ]);

    const [lunes] = await repositorio.findDays();

    expect(lunes.schedules[0]).toMatchObject({
      start_time: '08:00',
      end_time: '09:00',
    });
  });

  it('avisa cuando no había nada para eliminar', async () => {
    expect(await conRespuesta([]).remove(99)).toBe(false);
  });
});
