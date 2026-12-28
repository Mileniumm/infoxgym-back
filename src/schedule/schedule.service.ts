import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ScheduleRepository } from './schedule.repository';
import { DaySchedule, Schedule, ScheduleData } from './schedule.types';

@Injectable()
export class ScheduleService {
  constructor(private readonly schedules: ScheduleRepository) {}

  findAll(): Promise<DaySchedule[]> {
    return this.schedules.findDays();
  }

  async create(dayId: number, data: ScheduleData): Promise<Schedule> {
    this.validarHoras(data);
    const dias = await this.schedules.findDays();
    if (!dias.some((dia) => dia.id === dayId)) {
      throw new NotFoundException('No existe ese día.');
    }
    return this.schedules.create(dayId, data);
  }

  async update(id: number, data: ScheduleData): Promise<Schedule> {
    this.validarHoras(data);
    const editado = await this.schedules.update(id, data);
    if (!editado) throw new NotFoundException('No existe esa clase.');
    return editado;
  }

  async remove(id: number): Promise<void> {
    const eliminado = await this.schedules.remove(id);
    if (!eliminado) throw new NotFoundException('No existe esa clase.');
  }

  /** Con formato `HH:MM`, comparar los textos es comparar las horas. */
  private validarHoras({ start_time, end_time }: ScheduleData): void {
    if (end_time <= start_time) {
      throw new BadRequestException(
        'La hora de fin tiene que ser posterior a la de inicio.',
      );
    }
  }
}
