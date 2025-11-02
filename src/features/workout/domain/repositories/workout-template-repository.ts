import { BaseRepository } from '@/features/shared/domain/repositories/base-repository';
import { WorkoutTemplate, WorkoutTemplateJSON } from '../entities/workout-template';
import { JsonSerializable } from '@/core/contracts/json-serializable';

// ─────────────────────────────────────────
// DTOs
// ─────────────────────────────────────────

export class CreateWorkoutTemplateDto implements JsonSerializable {
  constructor(
    public programId: number,
    public name: string,
    public order: number,
    public dayOfWeek: number | null = null
  ) {}

  toJson() {
    return {
      program_id: this.programId,
      name: this.name,
      order: this.order,
      day_of_week: this.dayOfWeek,
    };
  }
}

export class UpdateWorkoutTemplateDto implements JsonSerializable {
  public name?: string;
  public dayOfWeek?: number | null;
  public order?: number;

  constructor(params: { name?: string; dayOfWeek?: number | null; order?: number }) {
    this.name = params.name;
    this.dayOfWeek = params.dayOfWeek;
    this.order = params.order;
  }

  toJson(): Partial<WorkoutTemplateJSON> {
    const json: any = {};
    if (this.name !== undefined) json.name = this.name;
    if (this.dayOfWeek !== undefined) json.day_of_week = this.dayOfWeek;
    if (this.order !== undefined) json.order = this.order;
    return json;
  }
}

// ─────────────────────────────────────────
// Interface Repository
// ─────────────────────────────────────────

export interface WorkoutTemplateRepository
  extends BaseRepository<WorkoutTemplate, CreateWorkoutTemplateDto, UpdateWorkoutTemplateDto> {
  findByProgramId(programId: number): Promise<Array<WorkoutTemplate>>;
}
