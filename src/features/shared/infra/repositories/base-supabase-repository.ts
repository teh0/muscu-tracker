import { BaseRepository } from '@/features/shared/domain/repositories/base-repository';
import { JsonSerializable } from '@/core/contracts/json-serializable';
import { createSupabaseAdminClient } from '@/vendor/supabase/client';

export abstract class BaseSupabaseRepository<
  M extends JsonSerializable,
  C extends JsonSerializable,
  U extends JsonSerializable,
> implements BaseRepository<M, C, U>
{
  constructor(public tableName: string) {}

  // Méthodes abstraites à implémenter
  abstract fromJson(data: Record<string, any>): M;
  abstract all(params?: object): Promise<Array<M>>;

  // Méthode helper pour all() simple
  protected async _basicAll(): Promise<Array<M>> {
    const { error, data } = await (await this.queryBuilder()).select();
    if (error) {
      throw new Error(`Error fetching all from ${this.tableName}: ${error.message}`);
    }
    return data.map((d: Record<string, any>) => this.fromJson(d));
  }

  // Query builder pour requêtes custom
  async queryBuilder() {
    const client = this.getSupabaseDbClient();
    return client.from(this.tableName);
  }

  // Client Supabase
  getSupabaseDbClient() {
    return createSupabaseAdminClient();
  }

  // CRUD operations
  async findByIdOrFail(id: number | string): Promise<M> {
    const { data, error } = await (await this.queryBuilder())
      .select()
      .eq('id', id)
      .single();

    if (error || !data) {
      throw new Error(`${this.tableName} not found with id: ${id}`);
    }

    return this.fromJson(data);
  }

  async createOrFail(record: C): Promise<M> {
    const { data, error } = await (await this.queryBuilder())
      .insert(record.toJson())
      .select()
      .single();

    if (error || !data) {
      throw new Error(`Error creating ${this.tableName}: ${error?.message || 'Unknown error'}`);
    }

    return this.fromJson(data);
  }

  async updateOrFail(id: number | string, record: U): Promise<void> {
    const { error } = await (await this.queryBuilder())
      .update(record.toJson())
      .eq('id', id);

    if (error) {
      throw new Error(`Error updating ${this.tableName}: ${error.message}`);
    }
  }

  async upsertOrFail(record: U): Promise<M> {
    const { data, error } = await (await this.queryBuilder())
      .upsert(record.toJson())
      .select()
      .single();

    if (error || !data) {
      throw new Error(`Error upserting ${this.tableName}: ${error?.message || 'Unknown error'}`);
    }

    return this.fromJson(data);
  }

  async delete(id: number | string): Promise<void> {
    const { error } = await (await this.queryBuilder())
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(`Error deleting ${this.tableName}: ${error.message}`);
    }
  }

  // Bulk operations
  async bulkCreateOrFail(records: Array<C>): Promise<Array<M>> {
    const { data, error } = await (await this.queryBuilder())
      .insert(records.map((r) => r.toJson()))
      .select();

    if (error || !data) {
      throw new Error(`Error bulk creating ${this.tableName}: ${error?.message || 'Unknown error'}`);
    }

    return data.map((d: Record<string, any>) => this.fromJson(d));
  }

  async bulkSelectOrFail(ids: Array<string | number>): Promise<Array<M>> {
    const { data, error } = await (await this.queryBuilder())
      .select()
      .in('id', ids);

    if (error) {
      throw new Error(`Error bulk selecting ${this.tableName}: ${error.message}`);
    }

    return (data || []).map((d: Record<string, any>) => this.fromJson(d));
  }

  async bulkUpsertOrFail(records: Array<U>): Promise<Array<M>> {
    const { data, error } = await (await this.queryBuilder())
      .upsert(records.map((r) => r.toJson()))
      .select();

    if (error || !data) {
      throw new Error(`Error bulk upserting ${this.tableName}: ${error?.message || 'Unknown error'}`);
    }

    return data.map((d: Record<string, any>) => this.fromJson(d));
  }

  // Pagination
  async *paginate(params: {
    select?: string;
    pageSize?: number;
    where?: (q: any) => any;
  }): AsyncGenerator<M[]> {
    const pageSize = params.pageSize || 100;
    const select = params.select || '*';
    let offset = 0;
    let hasMore = true;

    while (hasMore) {
      let query = (await this.queryBuilder()).select(select).range(offset, offset + pageSize - 1);

      if (params.where) {
        query = params.where(query);
      }

      const { data, error } = await query;

      if (error) {
        throw new Error(`Error paginating ${this.tableName}: ${error.message}`);
      }

      if (!data || data.length === 0) {
        hasMore = false;
        break;
      }

      yield data.map((d: Record<string, any>) => this.fromJson(d));

      if (data.length < pageSize) {
        hasMore = false;
      } else {
        offset += pageSize;
      }
    }
  }
}
