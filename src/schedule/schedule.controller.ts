import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AdminGuard } from '../auth/admin.guard';
import { ScheduleDto } from './dto/schedule.dto';
import { ScheduleService } from './schedule.service';

/** Leer los horarios es público. Modificarlos es solo para administración. */
@Controller('schedule')
export class ScheduleController {
  constructor(private readonly scheduleService: ScheduleService) {}

  @Get()
  async findAll() {
    return {
      message: 'Horario obtenido correctamente',
      data: await this.scheduleService.findAll(),
    };
  }

  @Post(':day_id')
  @UseGuards(AdminGuard)
  async create(
    @Param('day_id', ParseIntPipe) dayId: number,
    @Body() schedule: ScheduleDto,
  ) {
    return {
      message: 'Clase creada correctamente',
      data: await this.scheduleService.create(dayId, schedule),
    };
  }

  @Put(':id')
  @UseGuards(AdminGuard)
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() schedule: ScheduleDto,
  ) {
    return {
      message: 'Clase actualizada correctamente',
      data: await this.scheduleService.update(id, schedule),
    };
  }

  @Delete(':id')
  @UseGuards(AdminGuard)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.scheduleService.remove(id);
    return { message: 'Clase eliminada correctamente' };
  }
}
