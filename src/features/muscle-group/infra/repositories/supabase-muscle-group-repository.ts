import { BaseSupabaseRepository } from '@/features/shared/infra/repositories/base-supabase-repository';
import { MuscleGroup, MuscleGroupJSON } from '../../domain/entities/muscle-group';
import {
  MuscleGroupRepository,
  CreateMuscleGroupDto,
  UpdateMuscleGroupDto,
} from '../../domain/repositories/muscle-group-repository';

export class SupabaseMuscleGroupRepository
  extends BaseSupabaseRepository<MuscleGroup, CreateMuscleGroupDto, UpdateMuscleGroupDto>
  implements MuscleGroupRepository
{
  constructor() {
    super('muscle_groups');
  }

  fromJson(data: MuscleGroupJSON): MuscleGroup {
    return MuscleGroup.fromJson(data);
  }

  async all(params?: { ids?: Array<number> }): Promise<Array<MuscleGroup>> {
    if (params?.ids) {
      return this.bulkSelectOrFail(params.ids);
    }
    return this._basicAll();
  }

  async findBySlug(slug: string): Promise<MuscleGroup | null> {
    const { data, error } = await (await this.queryBuilder())
      .select('*')
      .eq('slug', slug)
      .single();

    if (error || !data) {
      return null;
    }

    return this.fromJson(data);
  }
}
