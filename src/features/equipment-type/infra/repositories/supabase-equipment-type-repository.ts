import { BaseSupabaseRepository } from '@/features/shared/infra/repositories/base-supabase-repository';
import { EquipmentType, EquipmentTypeJSON } from '../../domain/entities/equipment-type';
import {
  EquipmentTypeRepository,
  CreateEquipmentTypeDto,
  UpdateEquipmentTypeDto,
} from '../../domain/repositories/equipment-type-repository';

export class SupabaseEquipmentTypeRepository
  extends BaseSupabaseRepository<EquipmentType, CreateEquipmentTypeDto, UpdateEquipmentTypeDto>
  implements EquipmentTypeRepository
{
  constructor() {
    super('equipment_types');
  }

  fromJson(data: EquipmentTypeJSON): EquipmentType {
    return EquipmentType.fromJson(data);
  }

  async all(params?: { ids?: Array<number> }): Promise<Array<EquipmentType>> {
    if (params?.ids) {
      return this.bulkSelectOrFail(params.ids);
    }
    return this._basicAll();
  }

  async findBySlug(slug: string): Promise<EquipmentType | null> {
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
