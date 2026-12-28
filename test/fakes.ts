import { AuthService, Session } from '../src/auth/auth.service';
import { ScheduleRepository } from '../src/schedule/schedule.repository';
import {
  DaySchedule,
  Schedule,
  ScheduleData,
} from '../src/schedule/schedule.types';

export const ADMIN = { email: 'admin@ejemplo.com', password: 'prueba' };
const TOKEN = 'token-de-prueba';

export class FakeAuthService extends AuthService {
  login(email: string, password: string): Promise<Session | null> {
    const ok = email === ADMIN.email && password === ADMIN.password;
    return Promise.resolve(ok ? { token: TOKEN, email } : null);
  }

  isAdmin(token: string): Promise<boolean> {
    return Promise.resolve(token === TOKEN);
  }
}

const DIAS = [
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
].map((name, indice) => ({ id: indice + 1, name }));

/** Los horarios en memoria. El id 5 está en el día 1 a propósito. */
export class InMemoryScheduleRepository extends ScheduleRepository {
  private siguienteId = 10;
  private clases: Schedule[] = [
    clase(5, 1, '08:00', '09:00', 'Funcional', 'Profe A'),
    clase(6, 1, '18:30', '19:30', 'Boxeo', 'Profe B'),
    clase(7, 3, '10:00', '11:00', 'Yoga', 'Profe C'),
  ];

  findDays(): Promise<DaySchedule[]> {
    return Promise.resolve(
      DIAS.map((dia) => ({
        ...dia,
        schedules: this.clases
          .filter((c) => c.day_id === dia.id)
          .sort((a, b) => a.start_time.localeCompare(b.start_time)),
      })),
    );
  }

  create(dayId: number, data: ScheduleData): Promise<Schedule> {
    const nueva = { ...data, id: this.siguienteId++, day_id: dayId };
    this.clases.push(nueva);
    return Promise.resolve(nueva);
  }

  update(id: number, data: ScheduleData): Promise<Schedule | null> {
    const actual = this.clases.find((c) => c.id === id);
    if (!actual) return Promise.resolve(null);
    const editada = { ...actual, ...data };
    this.clases = this.clases.map((c) => (c.id === id ? editada : c));
    return Promise.resolve(editada);
  }

  remove(id: number): Promise<boolean> {
    const antes = this.clases.length;
    this.clases = this.clases.filter((c) => c.id !== id);
    return Promise.resolve(this.clases.length < antes);
  }
}

function clase(
  id: number,
  day_id: number,
  start_time: string,
  end_time: string,
  activity: string,
  trainer: string,
): Schedule {
  return { id, day_id, start_time, end_time, activity, trainer };
}
