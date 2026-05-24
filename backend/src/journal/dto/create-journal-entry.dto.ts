import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateJournalEntryDto {
  @ApiProperty({ example: '2026-05-24' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, {
    message: 'date должна быть в формате YYYY-MM-DD',
  })
  @IsDateString()
  date: string;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  workTypeId: number;

  @ApiProperty({ example: 24.5 })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  volume: number;

  @ApiProperty({ example: 'Иванов Иван Иванович' })
  @IsString()
  @IsNotEmpty()
  @MinLength(2)
  @MaxLength(255)
  executorName: string;
}
