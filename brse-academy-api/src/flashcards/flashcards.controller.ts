import { Controller, Get, Post, Body, UseGuards, Request } from '@nestjs/common';
import { FlashcardsService } from './flashcards.service';
import { ReviewVocabDto } from './dto/review-vocab.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('flashcards')
@UseGuards(JwtAuthGuard)
export class FlashcardsController {
  constructor(private readonly flashcardsService: FlashcardsService) {}

  @Get('today')
  getTodayFlashcards(@Request() req: any) {
    const userId = req.user.userId; // Extracted from JWT
    return this.flashcardsService.getTodayFlashcards(userId);
  }

  @Post('review')
  reviewFlashcard(@Request() req: any, @Body() dto: ReviewVocabDto) {
    const userId = req.user.userId;
    return this.flashcardsService.reviewFlashcard(userId, dto);
  }
}
