import { JsonSerializable } from '@/core/contracts/json-serializable';

export class WorkoutTemplate implements JsonSerializable {
  constructor(
    public id: number,
    public programId: number,
    public name: string,
    public dayOfWeek: number | null,
    public order: number,
    public createdAt: Date,
    public updatedAt: Date
  ) {}

  static fromJson(json: WorkoutTemplateJSON): WorkoutTemplate {
    return new WorkoutTemplate(
      json.id,
      json.program_id,
      json.name,
      json.day_of_week,
      json.order,
      new Date(json.created_at),
      new Date(json.updated_at)
    );
  }

  toJson(): WorkoutTemplateJSON {
    return {
      id: this.id,
      program_id: this.programId,
      name: this.name,
      day_of_week: this.dayOfWeek,
      order: this.order,
      created_at: this.createdAt.toISOString(),
      updated_at: this.updatedAt.toISOString(),
    };
  }
}

export type WorkoutTemplateJSON = {
  id: number;
  program_id: number;
  name: string;
  day_of_week: number | null;
  order: number;
  created_at: string;
  updated_at: string;
};
