import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CreateJournalEntryDto } from './dto/create-journal-entry.dto';
import { QueryJournalDto } from './dto/query-journal.dto';
import { UpdateJournalEntryDto } from './dto/update-journal-entry.dto';
import { JournalService } from './journal.service';

@ApiTags('journal')
@Controller('api/journal')
export class JournalController {
  constructor(private readonly journalService: JournalService) {}

  @Get()
  @ApiOperation({
    summary: 'Список записей журнала с фильтрацией и пагинацией',
  })
  @ApiOkResponse({ description: 'Пагинированный список записей' })
  findAll(@Query() query: QueryJournalDto) {
    return this.journalService.findAll(query);
  }

  @Post()
  @ApiOperation({ summary: 'Создание записи журнала' })
  @ApiCreatedResponse({ description: 'Созданная запись' })
  create(@Body() dto: CreateJournalEntryDto) {
    return this.journalService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Частичное обновление записи' })
  @ApiOkResponse({ description: 'Обновлённая запись' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateJournalEntryDto,
  ) {
    return this.journalService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Удаление записи' })
  @ApiOkResponse({ description: 'Результат удаления' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.journalService.remove(id);
  }
}
