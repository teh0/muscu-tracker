import { BaseRepository } from '@/features/shared/domain/repositories/base-repository';
import { User, UserJSON } from '../entities/user';
import { JsonSerializable } from '@/core/contracts/json-serializable';

// ─────────────────────────────────────────
// DTOs
// ─────────────────────────────────────────

export class CreateUserDto implements JsonSerializable {
  constructor(
    public id: string,
    public email: string,
    public name: string | null = null
  ) {}

  toJson() {
    return {
      id: this.id,
      email: this.email,
      name: this.name,
    };
  }
}

export class UpdateUserDto implements JsonSerializable {
  public name?: string;
  public email?: string;

  constructor(params: { name?: string; email?: string }) {
    this.name = params.name;
    this.email = params.email;
  }

  toJson(): Partial<UserJSON> {
    const json: any = {};
    if (this.name !== undefined) json.name = this.name;
    if (this.email !== undefined) json.email = this.email;
    return json;
  }
}

// ─────────────────────────────────────────
// Interface Repository
// ─────────────────────────────────────────

export interface UserRepository
  extends BaseRepository<User, CreateUserDto, UpdateUserDto> {
  findByEmail(email: string): Promise<User | null>;
}
