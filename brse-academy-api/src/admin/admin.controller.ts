import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  Param,
  Patch,
  Post,
  Query,
  Request,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from './admin.guard';
import { AdminService } from './admin.service';
import type { UserFilterQuery } from './admin.service';
import {
  AdjustUserStatsDto,
  ResetUserPasswordDto,
  SendReminderDto,
  UpdateAdminUserDto,
  UpdateQuizDto,
  UpdateSpecDto,
  UpdateVocabularyDto,
  UpsertQuizDto,
  UpsertSpecDto,
  UpsertVocabularyDto,
} from './dto/admin.dto';

interface AuthenticatedRequest {
  user: {
    userId: string;
    email: string;
    role: string;
  };
}

@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('overview')
  getOverview(@Query('includeInternal') includeInternal?: string) {
    return this.adminService.getOverview(includeInternal);
  }

  // IMPORTANT: Declare /users/export BEFORE /users/:id
  @Get('users/export')
  @Header('Content-Type', 'text/csv; charset=utf-8')
  @Header('Content-Disposition', 'attachment; filename="brsego-users.csv"')
  async exportUsers(
    @Query() query: UserFilterQuery,
    @Res() res: Response,
  ) {
    const csv = await this.adminService.exportUsersCsv(query);
    res.send(csv);
  }

  @Get('users')
  getUsers(@Query() query: UserFilterQuery) {
    return this.adminService.getUsersPaginated(query);
  }

  @Get('users/:id')
  getUserDetail(@Param('id') id: string) {
    return this.adminService.getUserDetail(id);
  }

  @Patch('users/:id')
  updateUser(
    @Request() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: UpdateAdminUserDto,
  ) {
    return this.adminService.updateUser(
      req.user.userId,
      req.user.email,
      id,
      body,
    );
  }

  @Patch('users/:id/stats')
  adjustUserStats(
    @Request() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: AdjustUserStatsDto,
  ) {
    return this.adminService.adjustUserStats(
      req.user.userId,
      req.user.email,
      id,
      body,
    );
  }

  @Post('users/:id/reset-password')
  resetUserPassword(
    @Request() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: ResetUserPasswordDto,
  ) {
    return this.adminService.resetUserPassword(
      req.user.userId,
      req.user.email,
      id,
      body,
    );
  }

  @Delete('users/:id')
  deleteUser(
    @Request() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.adminService.deleteUser(req.user.userId, req.user.email, id);
  }

  @Post('reminders')
  sendReminder(
    @Request() req: AuthenticatedRequest,
    @Body() body: SendReminderDto,
  ) {
    return this.adminService.sendBulkReminder(
      req.user.userId,
      req.user.email,
      body,
    );
  }

  @Get('audit-logs')
  getAuditLogs(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    return this.adminService.getAuditLogs(page, limit, search);
  }

  // ===== Vocabularies =====
  @Get('vocabularies')
  listVocabularies(@Query('search') search?: string) {
    return this.adminService.listVocabularies(search);
  }

  @Post('vocabularies')
  createVocabulary(
    @Request() req: AuthenticatedRequest,
    @Body() body: UpsertVocabularyDto,
  ) {
    return this.adminService.createVocabulary(
      req.user.userId,
      req.user.email,
      body,
    );
  }

  @Patch('vocabularies/:id')
  updateVocabulary(
    @Request() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: UpdateVocabularyDto,
  ) {
    return this.adminService.updateVocabulary(
      req.user.userId,
      req.user.email,
      id,
      body,
    );
  }

  @Delete('vocabularies/:id')
  deleteVocabulary(
    @Request() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.adminService.deleteVocabulary(
      req.user.userId,
      req.user.email,
      id,
    );
  }

  // ===== Quizzes =====
  @Get('quizzes')
  listQuizzes(@Query('search') search?: string) {
    return this.adminService.listQuizzes(search);
  }

  @Post('quizzes')
  createQuiz(
    @Request() req: AuthenticatedRequest,
    @Body() body: UpsertQuizDto,
  ) {
    return this.adminService.createQuiz(req.user.userId, req.user.email, body);
  }

  @Patch('quizzes/:id')
  updateQuiz(
    @Request() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: UpdateQuizDto,
  ) {
    return this.adminService.updateQuiz(
      req.user.userId,
      req.user.email,
      id,
      body,
    );
  }

  @Delete('quizzes/:id')
  deleteQuiz(
    @Request() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.adminService.deleteQuiz(req.user.userId, req.user.email, id);
  }

  // ===== Specs =====
  @Get('specs')
  listSpecs(@Query('search') search?: string) {
    return this.adminService.listSpecs(search);
  }

  @Post('specs')
  createSpec(
    @Request() req: AuthenticatedRequest,
    @Body() body: UpsertSpecDto,
  ) {
    return this.adminService.createSpec(req.user.userId, req.user.email, body);
  }

  @Patch('specs/:id')
  updateSpec(
    @Request() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() body: UpdateSpecDto,
  ) {
    return this.adminService.updateSpec(
      req.user.userId,
      req.user.email,
      id,
      body,
    );
  }

  @Delete('specs/:id')
  deleteSpec(
    @Request() req: AuthenticatedRequest,
    @Param('id') id: string,
  ) {
    return this.adminService.deleteSpec(req.user.userId, req.user.email, id);
  }

  // ===== System =====
  @Get('system')
  getSystemStatus() {
    return this.adminService.getSystemStatus();
  }
}
