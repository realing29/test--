import { PartialType } from '@nestjs/swagger';
import { AtLeastOneField } from '../../common/validators/at-least-one-field.validator';
import { CreateJournalEntryDto } from './create-journal-entry.dto';

export class UpdateJournalEntryDto extends PartialType(CreateJournalEntryDto) {
  @AtLeastOneField()
  _atLeastOneField?: never;
}
