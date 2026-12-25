import { ArenaController } from './arena.controller';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GamificationService } from './gamification.service';
import { GamificationController } from './gamification.controller';
import { UserGamificationStat } from '../users/entities/user-gamification-stat.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UserGamificationStat])],
  controllers: [GamificationController, ArenaController],
  providers: [GamificationService],
  exports: [GamificationService],
})
export class GamificationModule {}
