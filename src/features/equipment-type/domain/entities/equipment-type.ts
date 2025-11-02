import { JsonSerializable } from '@/core/contracts/json-serializable';

export class EquipmentType implements JsonSerializable {
  constructor(
    public id: number,
    public name: string,
    public slug: string,
    public description: string | null,
    public createdAt: Date,
    public updatedAt: Date
  ) {}

  static fromJson(json: EquipmentTypeJSON): EquipmentType {
    return new EquipmentType(
      json.id,
      json.name,
      json.slug,
      json.description,
      new Date(json.created_at),
      new Date(json.updated_at)
    );
  }

  toJson(): EquipmentTypeJSON {
    return {
      id: this.id,
      name: this.name,
      slug: this.slug,
      description: this.description,
      created_at: this.createdAt.toISOString(),
      updated_at: this.updatedAt.toISOString(),
    };
  }
}

export type EquipmentTypeJSON = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
  updated_at: string;
};
