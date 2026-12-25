import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { VocabModule } from './vocabularies/vocab.module';
import { FlashcardsModule } from './flashcards/flashcards.module';
import { QuizModule } from './quiz/quiz.module';
import { GamificationModule } from './gamification/gamification.module';

import { User } from './users/entities/user.entity';
import { UserGamificationStat } from './users/entities/user-gamification-stat.entity';
import { Vocabulary } from './vocabularies/entities/vocabulary.entity';
import { UserVocabProgress } from './flashcards/entities/user-vocab-progress.entity';
import { Quiz } from './quiz/entities/quiz.entity';
import { SpecsModule } from './specs/specs.module';
import { SpecDocument } from './specs/entities/spec-document.entity';
import { AiModule } from './ai/ai.module';
import { AdminModule } from './admin/admin.module';
import { AdminAuditLog } from './admin/entities/admin-audit-log.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    AuthModule,
    VocabModule,
    FlashcardsModule,
    QuizModule,
    GamificationModule,
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,
      entities: [
        User,
        UserGamificationStat,
        Vocabulary,
        UserVocabProgress,
        Quiz,
        SpecDocument,
        AdminAuditLog,
      ],
      synchronize: true, // Only for dev
      ssl: true,
      extra: {
        ssl: {
          rejectUnauthorized: false,
        },
      },
    }),
    SpecsModule,
    AiModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
