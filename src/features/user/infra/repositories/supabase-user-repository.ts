import { BaseSupabaseRepository } from '@/features/shared/infra/repositories/base-supabase-repository';
import { User, UserJSON } from '../../domain/entities/user';
import {
  UserRepository,
  CreateUserDto,
  UpdateUserDto,
} from '../../domain/repositories/user-repository';

export class SupabaseUserRepository
  extends BaseSupabaseRepository<User, CreateUserDto, UpdateUserDto>
  implements UserRepository
{
  constructor() {
    super('users');
  }

  // ─────────────────────────────────────────
  // Méthode abstraite obligatoire
  // ─────────────────────────────────────────

  fromJson(data: UserJSON): User {
    return User.fromJson(data);
  }

  // ─────────────────────────────────────────
  // Override de all() (méthode abstraite)
  // ─────────────────────────────────────────

  async all(params?: { ids?: Array<string> }): Promise<Array<User>> {
    if (params?.ids) {
      return this.bulkSelectOrFail(params.ids);
    }
    return this._basicAll();
  }

  // ─────────────────────────────────────────
  // Méthodes custom du domaine
  // ─────────────────────────────────────────

  async findByEmail(email: string): Promise<User | null> {
    const { data, error } = await (await this.queryBuilder())
      .select('*')
      .eq('email', email)
      .single();

    if (error || !data) {
      return null;
    }

    return this.fromJson(data);
  }
}
