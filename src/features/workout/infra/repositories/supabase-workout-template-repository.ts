import { BaseSupabaseRepository } from '@/features/shared/infra/repositories/base-supabase-repository';
import { WorkoutTemplate, WorkoutTemplateJSON } from '../../domain/entities/workout-template';
import {
  WorkoutTemplateRepository,
  CreateWorkoutTemplateDto,
  UpdateWorkoutTemplateDto,
} from '../../domain/repositories/workout-template-repository';

export class SupabaseWorkoutTemplateRepository
  extends BaseSupabaseRepository<WorkoutTemplate, CreateWorkoutTemplateDto, UpdateWorkoutTemplateDto>
  implements WorkoutTemplateRepository
{
  constructor() {
    super('workout_templates');
  }

  fromJson(data: WorkoutTemplateJSON): WorkoutTemplate {
    return WorkoutTemplate.fromJson(data);
  }

  async all(params?: { ids?: Array<number> }): Promise<Array<WorkoutTemplate>> {
    if (params?.ids) {
      return this.bulkSelectOrFail(params.ids);
    }
    return this._basicAll();
  }

  async findByProgramId(programId: number): Promise<Array<WorkoutTemplate>> {
    const { data, error } = await (await this.queryBuilder())
      .select('*')
      .eq('program_id', programId)
      .order('order', { ascending: true });

    if (error) {
      throw new Error(`Error fetching workout templates by program: ${error.message}`);
    }

    return (data || []).map((d) => this.fromJson(d));
  }
}
