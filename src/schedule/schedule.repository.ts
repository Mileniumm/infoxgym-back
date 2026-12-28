import { DaySchedule, Schedule, ScheduleData } from './schedule.types';

/**
 * De dónde salen los horarios. El servicio depende de esta clase y no de
 * Supabase, así los tests usan una versión en memoria.
 */
export abstract class ScheduleRepository {
  abstract findDays(): Promise<DaySchedule[]>;
  abstract create(dayId: number, data: ScheduleData): Promise<Schedule>;
  /** `null` si no existe una clase con ese id. */
  abstract update(id: number, data: ScheduleData): Promise<Schedule | null>;
  /** `false` si no existe una clase con ese id. */
  abstract remove(id: number): Promise<boolean>;
}
