import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QuizService } from './quiz.service';
import { QuizController } from './quiz.controller';
import { Quiz } from './entities/quiz.entity';
import { UserVocabProgress } from '../flashcards/entities/user-vocab-progress.entity';
import { Vocabulary } from '../vocabularies/entities/vocabulary.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Quiz, UserVocabProgress, Vocabulary])],
  controllers: [QuizController],
  providers: [QuizService],
  exports: [QuizService],
})
export class QuizModule {}
