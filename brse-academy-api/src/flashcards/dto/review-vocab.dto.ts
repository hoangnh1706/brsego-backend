import { IsUUID, IsNumber, Min, Max } from 'class-validator';

export class ReviewVocabDto {
  @IsUUID()
  vocabId: string;

  @IsNumber()
  @Min(0)
  @Max(5)
  quality: number; // 0-5 scale for SuperMemo 2 (0=Blackout, 1=Wrong, 2=Wrong-easy, 3=Hard, 4=Good, 5=Perfect)
}
