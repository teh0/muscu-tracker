import { JsonSerializable } from '@/core/contracts/json-serializable';

export class WorkoutExercise implements JsonSerializable {
  constructor(
    public id: number,
    public workoutTemplateId: number,
    public exerciseId: number,
    public order: number,
    public sets: number,
    public reps: string,
    public restTime: number | null,
    public notes: string | null,
    public createdAt: Date,
    public updatedAt: Date
  ) {}

  static fromJson(json: WorkoutExerciseJSON): WorkoutExercise {
    return new WorkoutExercise(
      json.id,
      json.workout_template_id,
      json.exercise_id,
      json.order,
      json.sets,
      json.reps,
      json.rest_time,
      json.notes,
      new Date(json.created_at),
      new Date(json.updated_at)
    );
  }

  toJson(): WorkoutExerciseJSON {
    return {
      id: this.id,
      workout_template_id: this.workoutTemplateId,
      exercise_id: this.exerciseId,
      order: this.order,
      sets: this.sets,
      reps: this.reps,
      rest_time: this.restTime,
      notes: this.notes,
      created_at: this.createdAt.toISOString(),
      updated_at: this.updatedAt.toISOString(),
    };
  }
}

export type WorkoutExerciseJSON = {
  id: number;
  workout_template_id: number;
  exercise_id: number;
  order: number;
  sets: number;
  reps: string;
  rest_time: number | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
};
