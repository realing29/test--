import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateJournalEntryDto } from './dto/create-journal-entry.dto';
import { QueryJournalDto } from './dto/query-journal.dto';
import { UpdateJournalEntryDto } from './dto/update-journal-entry.dto';

@Injectable()
export class JournalService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryJournalDto) {
    const where = this.buildWhere(query);
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const skip = (page - 1) * limit;

    const orderBy: Prisma.JournalEntryOrderByWithRelationInput = {
      date: query.sort === 'date:asc' ? 'asc' : 'desc',
    };

    const [data, total] = await Promise.all([
      this.prisma.journalEntry.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: { workType: true },
      }),
      this.prisma.journalEntry.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  async create(dto: CreateJournalEntryDto) {
    await this.ensureWorkTypeExists(dto.workTypeId);

    return this.prisma.journalEntry.create({
      data: {
        date: this.parseDate(dto.date),
        workTypeId: dto.workTypeId,
        volume: dto.volume,
        executorName: dto.executorName.trim(),
      },
      include: { workType: true },
    });
  }

  async update(id: number, dto: UpdateJournalEntryDto) {
    if (dto.workTypeId !== undefined) {
      await this.ensureWorkTypeExists(dto.workTypeId);
    }

    try {
      return await this.prisma.journalEntry.update({
        where: { id },
        data: {
          ...(dto.date !== undefined ? { date: this.parseDate(dto.date) } : {}),
          ...(dto.workTypeId !== undefined
            ? { workTypeId: dto.workTypeId }
            : {}),
          ...(dto.volume !== undefined ? { volume: dto.volume } : {}),
          ...(dto.executorName !== undefined
            ? { executorName: dto.executorName.trim() }
            : {}),
        },
        include: { workType: true },
      });
    } catch (error) {
      this.handlePrismaNotFound(error, id);
      throw error;
    }
  }

  async remove(id: number) {
    try {
      await this.prisma.journalEntry.delete({ where: { id } });
      return { success: true };
    } catch (error) {
      this.handlePrismaNotFound(error, id);
      throw error;
    }
  }

  private buildWhere(query: QueryJournalDto): Prisma.JournalEntryWhereInput {
    const where: Prisma.JournalEntryWhereInput = {};

    if (query.dateFrom || query.dateTo) {
      where.date = {};
      if (query.dateFrom) {
        where.date.gte = this.parseDate(query.dateFrom);
      }
      if (query.dateTo) {
        where.date.lte = this.parseDate(query.dateTo);
      }
    }

    return where;
  }

  private parseDate(value: string) {
    const date = new Date(`${value}T00:00:00.000Z`);
    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException('Некорректная дата');
    }
    return date;
  }

  private async ensureWorkTypeExists(workTypeId: number) {
    const workType = await this.prisma.workType.findUnique({
      where: { id: workTypeId },
    });
    if (!workType) {
      throw new NotFoundException(`Вид работ с id=${workTypeId} не найден`);
    }
  }

  private handlePrismaNotFound(error: unknown, id: number): void {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new NotFoundException(`Запись журнала с id=${id} не найдена`);
    }
  }
}
