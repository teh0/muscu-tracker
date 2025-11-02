import { BaseRepository } from '@/features/shared/domain/repositories/base-repository';
import { WorkoutExercise, WorkoutExerciseJSON } from '../entities/workout-exercise';
import { JsonSerializable } from '@/core/contracts/json-serializable';

// ─────────────────────────────────────────
// DTOs
// ─────────────────────────────────────────

export class CreateWorkoutExerciseDto implements JsonSerializable {
  constructor(
    public workoutTemplateId: number,
    public exerciseId: number,
    public order: number,
    public sets: number,
    public reps: string,
    public restTime: number | null = null,
    public notes: string | null = null
  ) {}

  toJson() {
    return {
      workout_template_id: this.workoutTemplateId,
      exercise_id: this.exerciseId,
      order: this.order,
      sets: this.sets,
      reps: this.reps,
      rest_time: this.restTime,
      notes: this.notes,
    };
  }
}

export class UpdateWorkoutExerciseDto implements JsonSerializable {
  public order?: number;
  public sets?: number;
  public reps?: string;
  public restTime?: number | null;
  public notes?: string | null;

  constructor(params: {
    order?: number;
    sets?: number;
    reps?: string;
    restTime?: number | null;
    notes?: string | null;
  }) {
    this.order = params.order;
    this.sets = params.sets;
    this.reps = params.reps;
    this.restTime = params.restTime;
    this.notes = params.notes;
  }

  toJson(): Partial<WorkoutExerciseJSON> {
    const json: any = {};
    if (this.order !== undefined) json.order = this.order;
    if (this.sets !== undefined) json.sets = this.sets;
    if (this.reps !== undefined) json.reps = this.reps;
    if (this.restTime !== undefined) json.rest_time = this.restTime;
    if (this.notes !== undefined) json.notes = this.notes;
    return json;
  }
}

// ─────────────────────────────────────────
// Interface Repository
// ─────────────────────────────────────────

export interface WorkoutExerciseRepository
  extends BaseRepository<WorkoutExercise, CreateWorkoutExerciseDto, UpdateWorkoutExerciseDto> {
  findByWorkoutTemplateId(workoutTemplateId: number): Promise<Array<WorkoutExercise>>;
}
