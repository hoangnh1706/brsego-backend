import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { GamificationService } from './gamification.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('gamification')
@UseGuards(JwtAuthGuard)
export class GamificationController {
  constructor(private readonly gamificationService: GamificationService) {}

  @Get('ranking')
  ranking(@Request() req: any) {
    return this.gamificationService.ranking(req.user.userId);
  }
  @Get('stats')
  getStats(@Request() req: any) {
    return this.gamificationService.getStats(req.user.userId);
  }

  @Post('add-xp')
  addXp(@Request() req: any, @Body('xp') xp: number) {
    return this.gamificationService.addXp(req.user.userId, xp || 10);
  }
}
