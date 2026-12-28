import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, Matches, MaxLength } from 'class-validator';
import { ScheduleData } from '../schedule.types';

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;

const recortar = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

/** Datos para crear o editar una clase. */
export class ScheduleDto implements ScheduleData {
  @Matches(HORA, { message: 'La hora de inicio tiene que ser HH:MM.' })
  start_time: string;

  @Matches(HORA, { message: 'La hora de fin tiene que ser HH:MM.' })
  end_time: string;

  @Transform(recortar)
  @IsString({ message: 'La actividad es obligatoria.' })
  @IsNotEmpty({ message: 'La actividad es obligatoria.' })
  @MaxLength(60, { message: 'La actividad es demasiado larga.' })
  activity: string;

  @Transform(recortar)
  @IsString({ message: 'El profesor es obligatorio.' })
  @IsNotEmpty({ message: 'El profesor es obligatorio.' })
  @MaxLength(60, { message: 'El nombre del profesor es demasiado largo.' })
  trainer: string;
}
