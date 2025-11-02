import { JsonSerializable } from '@/core/contracts/json-serializable';

export class WorkoutSession implements JsonSerializable {
  constructor(
    public id: number,
    public userId: string,
    public workoutTemplateId: number | null,
    public date: Date,
    public completedAt: Date | null,
    public notes: string | null,
    public createdAt: Date,
    public updatedAt: Date
  ) {}

  static fromJson(json: WorkoutSessionJSON): WorkoutSession {
    return new WorkoutSession(
      json.id,
      json.user_id,
      json.workout_template_id,
      new Date(json.date),
      json.completed_at ? new Date(json.completed_at) : null,
      json.notes,
      new Date(json.created_at),
      new Date(json.updated_at)
    );
  }

  toJson(): WorkoutSessionJSON {
    return {
      id: this.id,
      user_id: this.userId,
      workout_template_id: this.workoutTemplateId,
      date: this.date.toISOString(),
      completed_at: this.completedAt?.toISOString() || null,
      notes: this.notes,
      created_at: this.createdAt.toISOString(),
      updated_at: this.updatedAt.toISOString(),
    };
  }

  isCompleted(): boolean {
    return this.completedAt !== null;
  }
}

export type WorkoutSessionJSON = {
  id: number;
  user_id: string;
  workout_template_id: number | null;
  date: string;
  completed_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};
