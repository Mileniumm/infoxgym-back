import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { SupabaseService } from '../supabase/supabase.service';
import { ScheduleRepository } from './schedule.repository';
import { DaySchedule, Schedule, ScheduleData } from './schedule.types';

@Injectable()
export class SupabaseScheduleRepository extends ScheduleRepository {
  private readonly logger = new Logger(SupabaseScheduleRepository.name);

  constructor(private readonly supabaseService: SupabaseService) {
    super();
  }

  async findDays(): Promise<DaySchedule[]> {
    const { data, error } = await this.supabaseService.client
      .from('days')
      .select(
        'id, name, schedules (id, start_time, end_time, activity, trainer)',
      )
      .order('id')
      .order('start_time', { referencedTable: 'schedules' });

    if (error) this.fallar('leer los horarios', error);
    return (data as DaySchedule[]).map((dia) => ({
      ...dia,
      schedules: dia.schedules.map(sinSegundos),
    }));
  }

  async create(dayId: number, data: ScheduleData): Promise<Schedule> {
    const { data: creado, error } = await this.supabaseService.client
      .from('schedules')
      .insert({ ...data, day_id: dayId })
      .select()
      .single<Schedule>();

    if (error) this.fallar('crear la clase', error);
    return sinSegundos(creado);
  }

  async update(id: number, data: ScheduleData): Promise<Schedule | null> {
    const { data: editado, error } = await this.supabaseService.client
      .from('schedules')
      .update(data)
      .eq('id', id)
      .select()
      .maybeSingle<Schedule>();

    if (error) this.fallar('editar la clase', error);
    return editado && sinSegundos(editado);
  }

  async remove(id: number): Promise<boolean> {
    const { data, error } = await this.supabaseService.client
      .from('schedules')
      .delete()
      .eq('id', id)
      .select('id');

    if (error) this.fallar('eliminar la clase', error);
    return (data ?? []).length > 0;
  }

  /** El detalle va al log del servidor; afuera sale un mensaje general. */
  private fallar(accion: string, error: { message: string }): never {
    this.logger.error(`No se pudo ${accion}: ${error.message}`);
    throw new InternalServerErrorException(`No pudimos ${accion}.`);
  }
}

/** Postgres devuelve `08:00:00`; el resto de la app trabaja con `08:00`. */
function sinSegundos<T extends Pick<Schedule, 'start_time' | 'end_time'>>(
  clase: T,
): T {
  return {
    ...clase,
    start_time: clase.start_time.slice(0, 5),
    end_time: clase.end_time.slice(0, 5),
  };
}
