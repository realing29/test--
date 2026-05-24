import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  Matches,
  Max,
  Min,
} from 'class-validator';
import { IsDateRangeValid } from '../../common/validators/date-range.validator';

export class QueryJournalDto {
  @ApiPropertyOptional({ example: '2026-05-01' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'dateFrom должна быть в формате YYYY-MM-DD',
  })
  @IsDateString()
  dateFrom?: string;

  @ApiPropertyOptional({ example: '2026-05-31' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'dateTo должна быть в формате YYYY-MM-DD',
  })
  @IsDateString()
  @IsDateRangeValid()
  dateTo?: string;

  @ApiPropertyOptional({
    example: 'date:desc',
    enum: ['date:asc', 'date:desc'],
  })
  @IsOptional()
  @IsIn(['date:asc', 'date:desc'])
  sort?: 'date:asc' | 'date:desc';

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ example: 20, default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 20;
}
