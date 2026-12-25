import { isUUID } from 'class-validator';
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SpecDocument } from './entities/spec-document.entity';

@Injectable()
export class SpecsService {
  constructor(
    @InjectRepository(SpecDocument)
    private readonly specRepo: Repository<SpecDocument>,
  ) {}

  async findAll() {
    return this.specRepo.find({
      order: { created_at: 'DESC' },
    });
  }

  async findOne(id: string) {
    if (!isUUID(id)) throw new NotFoundException('Spec document not found');
    const spec = await this.specRepo.findOne({ where: { id } });
    if (!spec) {
      throw new NotFoundException('Spec document not found');
    }
    return spec;
  }
}
