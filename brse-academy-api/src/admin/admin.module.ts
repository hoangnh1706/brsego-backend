import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { UserGamificationStat } from '../users/entities/user-gamification-stat.entity';
import { UserVocabProgress } from '../flashcards/entities/user-vocab-progress.entity';
import { Vocabulary } from '../vocabularies/entities/vocabulary.entity';
import { Quiz } from '../quiz/entities/quiz.entity';
import { SpecDocument } from '../specs/entities/spec-document.entity';
import { AdminAuditLog } from './entities/admin-audit-log.entity';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      UserGamificationStat,
      UserVocabProgress,
      Vocabulary,
      Quiz,
      SpecDocument,
      AdminAuditLog,
    ]),
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
