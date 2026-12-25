import { Controller, Get, Post, Query, Body, Request, UseGuards } from '@nestjs/common';
import { QuizService } from './quiz.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('quizzes')
@UseGuards(JwtAuthGuard)
export class QuizController {
  constructor(private readonly quizService: QuizService) {}

  @Get('random')
  getRandomQuizzes(@Query('limit') limit?: number) {
    const fetchLimit = limit ? Math.min(Number(limit), 20) : 5;
    return this.quizService.getRandomQuizzes(fetchLimit);
  }

  @Get('category')
  getQuizzesByCategory(@Query('type') type: string, @Query('limit') limit?: number) {
    const fetchLimit = limit ? Math.min(Number(limit), 20) : 5;
    return this.quizService.getQuizzesByCategory(type, fetchLimit);
  }

  @Get('harness-review')
  getHarnessReviewQuizzes(@Request() req: any, @Query('limit') limit?: number) {
    const fetchLimit = limit ? Math.min(Number(limit), 50) : 10;
    return this.quizService.getHarnessReviewQuizzes(req.user.userId, fetchLimit);
  }

  @Post('harness-submit')
  submitHarnessQuiz(@Request() req: any, @Body() body: { results: { progress_id: string; isCorrect: boolean }[] }) {
    return this.quizService.submitHarnessQuiz(req.user.userId, body.results);
  }
}
