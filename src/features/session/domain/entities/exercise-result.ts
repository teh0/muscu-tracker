import { JsonSerializable } from '@/core/contracts/json-serializable';

export class ExerciseResult implements JsonSerializable {
  constructor(
    public id: number,
    public workoutSessionId: number,
    public exerciseId: number,
    public setNumber: number,
    public reps: number,
    public weight: number | null,
    public notes: string | null,
    public createdAt: Date,
    public updatedAt: Date
  ) {}

  static fromJson(json: ExerciseResultJSON): ExerciseResult {
    return new ExerciseResult(
      json.id,
      json.workout_session_id,
      json.exercise_id,
      json.set_number,
      json.reps,
      json.weight,
      json.notes,
      new Date(json.created_at),
      new Date(json.updated_at)
    );
  }

  toJson(): ExerciseResultJSON {
    return {
      id: this.id,
      workout_session_id: this.workoutSessionId,
      exercise_id: this.exerciseId,
      set_number: this.setNumber,
      reps: this.reps,
      weight: this.weight,
      notes: this.notes,
      created_at: this.createdAt.toISOString(),
      updated_at: this.updatedAt.toISOString(),
    };
  }
}

export type ExerciseResultJSON = {
  id: number;
  workout_session_id: number;
  exercise_id: number;
  set_number: number;
  reps: number;
  weight: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};
