import { JsonSerializable } from '@/core/contracts/json-serializable';

export class Exercise implements JsonSerializable {
  constructor(
    public id: number,
    public name: string,
    public description: string | null,
    public muscleGroupId: number,
    public equipmentTypeId: number,
    public createdAt: Date,
    public updatedAt: Date
  ) {}

  static fromJson(json: ExerciseJSON): Exercise {
    return new Exercise(
      json.id,
      json.name,
      json.description,
      json.muscle_group_id,
      json.equipment_type_id,
      new Date(json.created_at),
      new Date(json.updated_at)
    );
  }

  toJson(): ExerciseJSON {
    return {
      id: this.id,
      name: this.name,
      description: this.description,
      muscle_group_id: this.muscleGroupId,
      equipment_type_id: this.equipmentTypeId,
      created_at: this.createdAt.toISOString(),
      updated_at: this.updatedAt.toISOString(),
    };
  }
}

export type ExerciseJSON = {
  id: number;
  name: string;
  description: string | null;
  muscle_group_id: number;
  equipment_type_id: number;
  created_at: string;
  updated_at: string;
};
