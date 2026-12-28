/** Una clase del gimnasio dentro de un día. Las horas van como `HH:MM`. */
export interface Schedule {
  id: number;
  day_id: number;
  start_time: string;
  end_time: string;
  activity: string;
  trainer: string;
}

/** Lo que se carga en el panel. El día y el id los define la ruta. */
export type ScheduleData = Omit<Schedule, 'id' | 'day_id'>;

export interface DaySchedule {
  id: number;
  name: string;
  schedules: Omit<Schedule, 'day_id'>[];
}
