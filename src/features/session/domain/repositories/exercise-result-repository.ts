import { BaseRepository } from '@/features/shared/domain/repositories/base-repository';
import { ExerciseResult, ExerciseResultJSON } from '../entities/exercise-result';
import { JsonSerializable } from '@/core/contracts/json-serializable';

// ─────────────────────────────────────────
// DTOs
// ─────────────────────────────────────────

export class CreateExerciseResultDto implements JsonSerializable {
  constructor(
    public workoutSessionId: number,
    public exerciseId: number,
    public setNumber: number,
    public reps: number,
    public weight: number | null = null,
    public notes: string | null = null
  ) {}

  toJson() {
    return {
      workout_session_id: this.workoutSessionId,
      exercise_id: this.exerciseId,
      set_number: this.setNumber,
      reps: this.reps,
      weight: this.weight,
      notes: this.notes,
    };
  }
}

export class UpdateExerciseResultDto implements JsonSerializable {
  public reps?: number;
  public weight?: number | null;
  public notes?: string | null;

  constructor(params: { reps?: number; weight?: number | null; notes?: string | null }) {
    this.reps = params.reps;
    this.weight = params.weight;
    this.notes = params.notes;
  }

  toJson(): Partial<ExerciseResultJSON> {
    const json: any = {};
    if (this.reps !== undefined) json.reps = this.reps;
    if (this.weight !== undefined) json.weight = this.weight;
    if (this.notes !== undefined) json.notes = this.notes;
    return json;
  }
}

// ─────────────────────────────────────────
// Interface Repository
// ─────────────────────────────────────────

export interface ExerciseResultRepository
  extends BaseRepository<ExerciseResult, CreateExerciseResultDto, UpdateExerciseResultDto> {
  findByWorkoutSessionId(workoutSessionId: number): Promise<Array<ExerciseResult>>;
  findByExerciseId(exerciseId: number): Promise<Array<ExerciseResult>>;
}
