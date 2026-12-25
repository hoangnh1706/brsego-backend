import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SpecsService } from './specs.service';
import { SpecsController } from './specs.controller';
import { SpecDocument } from './entities/spec-document.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SpecDocument])],
  controllers: [SpecsController],
  providers: [SpecsService],
})
export class SpecsModule {}
