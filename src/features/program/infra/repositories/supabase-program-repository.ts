import { BaseSupabaseRepository } from '@/features/shared/infra/repositories/base-supabase-repository';
import { Program, ProgramJSON } from '../../domain/entities/program';
import {
  ProgramRepository,
  CreateProgramDto,
  UpdateProgramDto,
} from '../../domain/repositories/program-repository';

export class SupabaseProgramRepository
  extends BaseSupabaseRepository<Program, CreateProgramDto, UpdateProgramDto>
  implements ProgramRepository
{
  constructor() {
    super('programs');
  }

  fromJson(data: ProgramJSON): Program {
    return Program.fromJson(data);
  }

  async all(params?: { ids?: Array<number> }): Promise<Array<Program>> {
    if (params?.ids) {
      return this.bulkSelectOrFail(params.ids);
    }
    return this._basicAll();
  }

  async findByUserId(userId: string): Promise<Array<Program>> {
    const { data, error } = await (await this.queryBuilder())
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Error fetching programs by user: ${error.message}`);
    }

    return (data || []).map((d) => this.fromJson(d));
  }
}
