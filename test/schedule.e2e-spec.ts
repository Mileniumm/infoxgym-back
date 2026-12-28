import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { AuthService } from '../src/auth/auth.service';
import { configureApp } from '../src/configure-app';
import { ScheduleRepository } from '../src/schedule/schedule.repository';
import { DaySchedule } from '../src/schedule/schedule.types';
import { SupabaseService } from '../src/supabase/supabase.service';
import { ADMIN, FakeAuthService, InMemoryScheduleRepository } from './fakes';

const CLASE = {
  start_time: '09:00',
  end_time: '10:00',
  activity: 'Crossfit',
  trainer: 'Profe D',
};

describe('Horarios (e2e)', () => {
  let app: INestApplication<App>;
  const api = () => request(app.getHttpServer());

  const entrar = async () => {
    const respuesta = await api().post('/auth/login').send(ADMIN).expect(200);
    const { data } = respuesta.body as { data: { token: string } };
    return `Bearer ${data.token}`;
  };

  const dia = async (id: number) => {
    const respuesta = await api().get('/schedule').expect(200);
    const { data } = respuesta.body as { data: DaySchedule[] };
    return data.find((d) => d.id === id)!;
  };

  beforeEach(async () => {
    const modulo = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(SupabaseService)
      .useValue({})
      .overrideProvider(AuthService)
      .useClass(FakeAuthService)
      .overrideProvider(ScheduleRepository)
      .useClass(InMemoryScheduleRepository)
      .compile();
    app = modulo.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterEach(() => app.close());

  it('cualquiera puede ver los horarios', async () => {
    expect((await dia(1)).schedules).toHaveLength(2);
  });

  it('sin sesión no se puede crear, editar ni eliminar', async () => {
    await api().post('/schedule/1').send(CLASE).expect(401);
    await api().put('/schedule/5').send(CLASE).expect(401);
    await api().delete('/schedule/5').expect(401);
    await api()
      .delete('/schedule/5')
      .set('Authorization', 'Bearer inventado')
      .expect(401);
    expect((await dia(1)).schedules).toHaveLength(2);
  });

  it('rechaza un login incorrecto', () =>
    api()
      .post('/auth/login')
      .send({ ...ADMIN, password: 'otra' })
      .expect(401));

  it('editar una clase no la cambia de día', async () => {
    await api()
      .put('/schedule/5')
      .set('Authorization', await entrar())
      .send(CLASE)
      .expect(200);

    expect((await dia(1)).schedules.map((c) => c.activity)).toEqual([
      'Crossfit',
      'Boxeo',
    ]);
    expect((await dia(5)).schedules).toEqual([]);
  });

  it('crea en el día de la ruta e ignora campos de más', async () => {
    await api()
      .post('/schedule/2')
      .set('Authorization', await entrar())
      .send({ ...CLASE, day_id: 4, id: 999 })
      .expect(201);

    const [creada] = (await dia(2)).schedules;
    expect(creada).toMatchObject(CLASE);
    expect(creada.id).not.toBe(999);
  });

  it('valida los datos', async () => {
    const sesion = await entrar();
    const invalidas = [
      { ...CLASE, activity: '   ' },
      { ...CLASE, start_time: '25:00' },
      { ...CLASE, end_time: '08:00' },
    ];
    for (const invalida of invalidas) {
      await api()
        .post('/schedule/1')
        .set('Authorization', sesion)
        .send(invalida)
        .expect(400);
    }
  });

  it('responde 404 si la clase o el día no existen', async () => {
    const sesion = await entrar();
    await api()
      .put('/schedule/99')
      .set('Authorization', sesion)
      .send(CLASE)
      .expect(404);
    await api().delete('/schedule/99').set('Authorization', sesion).expect(404);
    await api()
      .post('/schedule/99')
      .set('Authorization', sesion)
      .send(CLASE)
      .expect(404);
  });
});
