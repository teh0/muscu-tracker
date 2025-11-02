import { BaseSupabaseRepository } from '@/features/shared/infra/repositories/base-supabase-repository';
import { WorkoutSession, WorkoutSessionJSON } from '../../domain/entities/workout-session';
import {
  WorkoutSessionRepository,
  CreateWorkoutSessionDto,
  UpdateWorkoutSessionDto,
} from '../../domain/repositories/workout-session-repository';

export class SupabaseWorkoutSessionRepository
  extends BaseSupabaseRepository<WorkoutSession, CreateWorkoutSessionDto, UpdateWorkoutSessionDto>
  implements WorkoutSessionRepository
{
  constructor() {
    super('workout_sessions');
  }

  fromJson(data: WorkoutSessionJSON): WorkoutSession {
    return WorkoutSession.fromJson(data);
  }

  async all(params?: { ids?: Array<number> }): Promise<Array<WorkoutSession>> {
    if (params?.ids) {
      return this.bulkSelectOrFail(params.ids);
    }
    return this._basicAll();
  }

  async findByUserId(userId: string): Promise<Array<WorkoutSession>> {
    const { data, error } = await (await this.queryBuilder())
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false });

    if (error) {
      throw new Error(`Error fetching workout sessions by user: ${error.message}`);
    }

    return (data || []).map((d) => this.fromJson(d));
  }

  async findByUserIdAndDateRange(
    userId: string,
    startDate: Date,
    endDate: Date
  ): Promise<Array<WorkoutSession>> {
    const { data, error } = await (await this.queryBuilder())
      .select('*')
      .eq('user_id', userId)
      .gte('date', startDate.toISOString())
      .lte('date', endDate.toISOString())
      .order('date', { ascending: true });

    if (error) {
      throw new Error(`Error fetching workout sessions by date range: ${error.message}`);
    }

    return (data || []).map((d) => this.fromJson(d));
  }
}
