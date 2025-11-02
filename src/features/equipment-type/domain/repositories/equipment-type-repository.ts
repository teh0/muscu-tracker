import { BaseRepository } from '@/features/shared/domain/repositories/base-repository';
import { EquipmentType, EquipmentTypeJSON } from '../entities/equipment-type';
import { JsonSerializable } from '@/core/contracts/json-serializable';

// ─────────────────────────────────────────
// DTOs
// ─────────────────────────────────────────

export class CreateEquipmentTypeDto implements JsonSerializable {
  constructor(
    public name: string,
    public slug: string,
    public description: string | null = null
  ) {}

  toJson() {
    return {
      name: this.name,
      slug: this.slug,
      description: this.description,
    };
  }
}

export class UpdateEquipmentTypeDto implements JsonSerializable {
  public name?: string;
  public slug?: string;
  public description?: string | null;

  constructor(params: {
    name?: string;
    slug?: string;
    description?: string | null;
  }) {
    this.name = params.name;
    this.slug = params.slug;
    this.description = params.description;
  }

  toJson(): Partial<EquipmentTypeJSON> {
    const json: any = {};
    if (this.name !== undefined) json.name = this.name;
    if (this.slug !== undefined) json.slug = this.slug;
    if (this.description !== undefined) json.description = this.description;
    return json;
  }
}

// ─────────────────────────────────────────
// Interface Repository
// ─────────────────────────────────────────

export interface EquipmentTypeRepository
  extends BaseRepository<EquipmentType, CreateEquipmentTypeDto, UpdateEquipmentTypeDto> {
  findBySlug(slug: string): Promise<EquipmentType | null>;
}
