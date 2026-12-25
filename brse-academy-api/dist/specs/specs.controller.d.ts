import { SpecsService } from './specs.service';
export declare class SpecsController {
    private readonly specsService;
    constructor(specsService: SpecsService);
    findAll(): Promise<import("./entities/spec-document.entity").SpecDocument[]>;
    findOne(id: string): Promise<import("./entities/spec-document.entity").SpecDocument>;
}
