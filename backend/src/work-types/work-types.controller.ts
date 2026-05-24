import { ApiOperation, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { Controller, Get } from '@nestjs/common';
import { WorkTypesService } from './work-types.service';

@ApiTags('work-types')
@Controller('api/work-types')
export class WorkTypesController {
  constructor(private readonly workTypesService: WorkTypesService) {}

  @Get()
  @ApiOperation({ summary: 'Справочник видов работ' })
  @ApiOkResponse({ description: 'Список видов работ' })
  findAll() {
    return this.workTypesService.findAll();
  }
}
