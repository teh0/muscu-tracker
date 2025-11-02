import { JsonSerializable } from '@/core/contracts/json-serializable';

export class User implements JsonSerializable {
  constructor(
    public id: string,
    public email: string,
    public name: string | null,
    public createdAt: Date,
    public updatedAt: Date
  ) {}

  static fromJson(json: UserJSON): User {
    return new User(
      json.id,
      json.email,
      json.name,
      new Date(json.created_at),
      new Date(json.updated_at)
    );
  }

  toJson(): UserJSON {
    return {
      id: this.id,
      email: this.email,
      name: this.name,
      created_at: this.createdAt.toISOString(),
      updated_at: this.updatedAt.toISOString(),
    };
  }

  getDisplayName(): string {
    return this.name || this.email;
  }
}

export type UserJSON = {
  id: string;
  email: string;
  name: string | null;
  created_at: string;
  updated_at: string;
};
