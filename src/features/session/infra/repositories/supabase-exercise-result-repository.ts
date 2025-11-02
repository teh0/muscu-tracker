import { BaseSupabaseRepository } from '@/features/shared/infra/repositories/base-supabase-repository';
import { ExerciseResult, ExerciseResultJSON } from '../../domain/entities/exercise-result';
import {
  ExerciseResultRepository,
  CreateExerciseResultDto,
  UpdateExerciseResultDto,
} from '../../domain/repositories/exercise-result-repository';

export class SupabaseExerciseResultRepository
  extends BaseSupabaseRepository<ExerciseResult, CreateExerciseResultDto, UpdateExerciseResultDto>
  implements ExerciseResultRepository
{
  constructor() {
    super('exercise_results');
  }

  fromJson(data: ExerciseResultJSON): ExerciseResult {
    return ExerciseResult.fromJson(data);
  }

  async all(params?: { ids?: Array<number> }): Promise<Array<ExerciseResult>> {
    if (params?.ids) {
      return this.bulkSelectOrFail(params.ids);
    }
    return this._basicAll();
  }

  async findByWorkoutSessionId(workoutSessionId: number): Promise<Array<ExerciseResult>> {
    const { data, error } = await (await this.queryBuilder())
      .select('*')
      .eq('workout_session_id', workoutSessionId)
      .order('exercise_id', { ascending: true })
      .order('set_number', { ascending: true });

    if (error) {
      throw new Error(`Error fetching exercise results: ${error.message}`);
    }

    return (data || []).map((d) => this.fromJson(d));
  }

  async findByExerciseId(exerciseId: number): Promise<Array<ExerciseResult>> {
    const { data, error } = await (await this.queryBuilder())
      .select('*')
      .eq('exercise_id', exerciseId)
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Error fetching exercise results by exercise: ${error.message}`);
    }

    return (data || []).map((d) => this.fromJson(d));
  }
}
