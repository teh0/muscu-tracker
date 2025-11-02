import { BaseSupabaseRepository } from '@/features/shared/infra/repositories/base-supabase-repository';
import { WorkoutExercise, WorkoutExerciseJSON } from '../../domain/entities/workout-exercise';
import {
  WorkoutExerciseRepository,
  CreateWorkoutExerciseDto,
  UpdateWorkoutExerciseDto,
} from '../../domain/repositories/workout-exercise-repository';

export class SupabaseWorkoutExerciseRepository
  extends BaseSupabaseRepository<WorkoutExercise, CreateWorkoutExerciseDto, UpdateWorkoutExerciseDto>
  implements WorkoutExerciseRepository
{
  constructor() {
    super('workout_exercises');
  }

  fromJson(data: WorkoutExerciseJSON): WorkoutExercise {
    return WorkoutExercise.fromJson(data);
  }

  async all(params?: { ids?: Array<number> }): Promise<Array<WorkoutExercise>> {
    if (params?.ids) {
      return this.bulkSelectOrFail(params.ids);
    }
    return this._basicAll();
  }

  async findByWorkoutTemplateId(workoutTemplateId: number): Promise<Array<WorkoutExercise>> {
    const { data, error } = await (await this.queryBuilder())
      .select('*')
      .eq('workout_template_id', workoutTemplateId)
      .order('order', { ascending: true });

    if (error) {
      throw new Error(`Error fetching workout exercises: ${error.message}`);
    }

    return (data || []).map((d) => this.fromJson(d));
  }
}
