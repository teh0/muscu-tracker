import { BaseRepository } from '@/features/shared/domain/repositories/base-repository';
import { Program, ProgramJSON } from '../entities/program';
import { JsonSerializable } from '@/core/contracts/json-serializable';

// ─────────────────────────────────────────
// DTOs
// ─────────────────────────────────────────

export class CreateProgramDto implements JsonSerializable {
  constructor(
    public userId: string,
    public name: string,
    public description: string | null = null
  ) {}

  toJson() {
    return {
      user_id: this.userId,
      name: this.name,
      description: this.description,
    };
  }
}

export class UpdateProgramDto implements JsonSerializable {
  public name?: string;
  public description?: string | null;

  constructor(params: { name?: string; description?: string | null }) {
    this.name = params.name;
    this.description = params.description;
  }

  toJson(): Partial<ProgramJSON> {
    const json: any = {};
    if (this.name !== undefined) json.name = this.name;
    if (this.description !== undefined) json.description = this.description;
    return json;
  }
}

// ─────────────────────────────────────────
// Interface Repository
// ─────────────────────────────────────────

export interface ProgramRepository
  extends BaseRepository<Program, CreateProgramDto, UpdateProgramDto> {
  findByUserId(userId: string): Promise<Array<Program>>;
}
