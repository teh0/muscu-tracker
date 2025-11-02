import { BaseRepository } from '@/features/shared/domain/repositories/base-repository';
import { WorkoutSession, WorkoutSessionJSON } from '../entities/workout-session';
import { JsonSerializable } from '@/core/contracts/json-serializable';

// ─────────────────────────────────────────
// DTOs
// ─────────────────────────────────────────

export class CreateWorkoutSessionDto implements JsonSerializable {
  constructor(
    public userId: string,
    public date: Date,
    public workoutTemplateId: number | null = null,
    public notes: string | null = null
  ) {}

  toJson() {
    return {
      user_id: this.userId,
      workout_template_id: this.workoutTemplateId,
      date: this.date.toISOString(),
      notes: this.notes,
    };
  }
}

export class UpdateWorkoutSessionDto implements JsonSerializable {
  public completedAt?: Date | null;
  public notes?: string | null;

  constructor(params: { completedAt?: Date | null; notes?: string | null }) {
    this.completedAt = params.completedAt;
    this.notes = params.notes;
  }

  toJson(): Partial<WorkoutSessionJSON> {
    const json: any = {};
    if (this.completedAt !== undefined) {
      json.completed_at = this.completedAt?.toISOString() || null;
    }
    if (this.notes !== undefined) json.notes = this.notes;
    return json;
  }
}

// ─────────────────────────────────────────
// Interface Repository
// ─────────────────────────────────────────

export interface WorkoutSessionRepository
  extends BaseRepository<WorkoutSession, CreateWorkoutSessionDto, UpdateWorkoutSessionDto> {
  findByUserId(userId: string): Promise<Array<WorkoutSession>>;
  findByUserIdAndDateRange(
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<Array<WorkoutSession>>;
}
