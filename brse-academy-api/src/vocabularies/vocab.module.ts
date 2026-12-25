import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VocabService } from './vocab.service';
import { VocabController } from './vocab.controller';
import { Vocabulary } from './entities/vocabulary.entity';
import { UserVocabProgress } from '../flashcards/entities/user-vocab-progress.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Vocabulary, UserVocabProgress])],
  controllers: [VocabController],
  providers: [VocabService],
  exports: [VocabService],
})
export class VocabModule {}
