import { BaseSupabaseRepository } from '@/features/shared/infra/repositories/base-supabase-repository';
import { Exercise, ExerciseJSON } from '../../domain/entities/exercise';
import {
  ExerciseRepository,
  CreateExerciseDto,
  UpdateExerciseDto,
} from '../../domain/repositories/exercise-repository';

export class SupabaseExerciseRepository
  extends BaseSupabaseRepository<Exercise, CreateExerciseDto, UpdateExerciseDto>
  implements ExerciseRepository
{
  constructor() {
    super('exercises');
  }

  fromJson(data: ExerciseJSON): Exercise {
    return Exercise.fromJson(data);
  }

  async all(params?: { ids?: Array<number> }): Promise<Array<Exercise>> {
    if (params?.ids) {
      return this.bulkSelectOrFail(params.ids);
    }
    return this._basicAll();
  }

  async findByMuscleGroupId(muscleGroupId: number): Promise<Array<Exercise>> {
    const { data, error } = await (await this.queryBuilder())
      .select('*')
      .eq('muscle_group_id', muscleGroupId);

    if (error) {
      throw new Error(`Error fetching exercises by muscle group: ${error.message}`);
    }

    return (data || []).map((d) => this.fromJson(d));
  }

  async findByEquipmentTypeId(equipmentTypeId: number): Promise<Array<Exercise>> {
    const { data, error } = await (await this.queryBuilder())
      .select('*')
      .eq('equipment_type_id', equipmentTypeId);

    if (error) {
      throw new Error(`Error fetching exercises by equipment: ${error.message}`);
    }

    return (data || []).map((d) => this.fromJson(d));
  }

  async searchByName(query: string): Promise<Array<Exercise>> {
    const { data, error } = await (await this.queryBuilder())
      .select('*')
      .ilike('name', `%${query}%`);

    if (error) {
      throw new Error(`Error searching exercises: ${error.message}`);
    }

    return (data || []).map((d) => this.fromJson(d));
  }
}
