import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { SpecsService } from './specs.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('specs')
@UseGuards(JwtAuthGuard)
export class SpecsController {
  constructor(private readonly specsService: SpecsService) {}

  @Get()
  async findAll() {
    return this.specsService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.specsService.findOne(id);
  }
}
