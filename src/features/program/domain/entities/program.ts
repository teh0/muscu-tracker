import { JsonSerializable } from '@/core/contracts/json-serializable';

export class Program implements JsonSerializable {
  constructor(
    public id: number,
    public userId: string,
    public name: string,
    public description: string | null,
    public createdAt: Date,
    public updatedAt: Date
  ) {}

  static fromJson(json: ProgramJSON): Program {
    return new Program(
      json.id,
      json.user_id,
      json.name,
      json.description,
      new Date(json.created_at),
      new Date(json.updated_at)
    );
  }

  toJson(): ProgramJSON {
    return {
      id: this.id,
      user_id: this.userId,
      name: this.name,
      description: this.description,
      created_at: this.createdAt.toISOString(),
      updated_at: this.updatedAt.toISOString(),
    };
  }
}

export type ProgramJSON = {
  id: number;
  user_id: string;
  name: string;
  description: string | null;
  created_at: string;
  updated_at: string;
};
