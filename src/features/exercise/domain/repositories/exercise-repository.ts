import { BaseRepository } from '@/features/shared/domain/repositories/base-repository';
import { Exercise, ExerciseJSON } from '../entities/exercise';
import { JsonSerializable } from '@/core/contracts/json-serializable';

// ─────────────────────────────────────────
// DTOs
// ─────────────────────────────────────────

export class CreateExerciseDto implements JsonSerializable {
  constructor(
    public name: string,
    public muscleGroupId: number,
    public equipmentTypeId: number,
    public description: string | null = null
  ) {}

  toJson() {
    return {
      name: this.name,
      muscle_group_id: this.muscleGroupId,
      equipment_type_id: this.equipmentTypeId,
      description: this.description,
    };
  }
}

export class UpdateExerciseDto implements JsonSerializable {
  public name?: string;
  public description?: string | null;
  public muscleGroupId?: number;
  public equipmentTypeId?: number;

  constructor(params: {
    name?: string;
    description?: string | null;
    muscleGroupId?: number;
    equipmentTypeId?: number;
  }) {
    this.name = params.name;
    this.description = params.description;
    this.muscleGroupId = params.muscleGroupId;
    this.equipmentTypeId = params.equipmentTypeId;
  }

  toJson(): Partial<ExerciseJSON> {
    const json: any = {};
    if (this.name !== undefined) json.name = this.name;
    if (this.description !== undefined) json.description = this.description;
    if (this.muscleGroupId !== undefined) json.muscle_group_id = this.muscleGroupId;
    if (this.equipmentTypeId !== undefined) json.equipment_type_id = this.equipmentTypeId;
    return json;
  }
}

// ─────────────────────────────────────────
// Interface Repository
// ─────────────────────────────────────────

export interface ExerciseRepository
  extends BaseRepository<Exercise, CreateExerciseDto, UpdateExerciseDto> {
  findByMuscleGroupId(muscleGroupId: number): Promise<Array<Exercise>>;
  findByEquipmentTypeId(equipmentTypeId: number): Promise<Array<Exercise>>;
  searchByName(query: string): Promise<Array<Exercise>>;
}
