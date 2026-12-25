import { IsString, IsOptional } from 'class-validator';

export class FindVocabDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  lesson_id?: string;

  @IsOptional()
  @IsString()
  language?: string;
}
