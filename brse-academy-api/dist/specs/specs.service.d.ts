import { Repository } from 'typeorm';
import { SpecDocument } from './entities/spec-document.entity';
export declare class SpecsService {
    private readonly specRepo;
    constructor(specRepo: Repository<SpecDocument>);
    findAll(): Promise<SpecDocument[]>;
    findOne(id: string): Promise<SpecDocument>;
}
