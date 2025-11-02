import { JsonSerializable } from '@/core/contracts/json-serializable';

export interface BaseRepository<
  M extends JsonSerializable,
  C extends JsonSerializable,
  U extends JsonSerializable,
> {
  // Lecture
  all(params?: object): Promise<Array<M>>;
  findByIdOrFail(id: number | string): Promise<M>;

  // Écriture
  createOrFail(record: C): Promise<M>;
  updateOrFail(id: number | string, record: U): Promise<void>;
  upsertOrFail(record: U): Promise<M>;
  delete(id: number | string): Promise<void>;

  // Bulk operations
  bulkCreateOrFail(records: Array<C>): Promise<Array<M>>;
  bulkSelectOrFail(ids: Array<string | number>): Promise<Array<M>>;
  bulkUpsertOrFail(records: Array<U>): Promise<Array<M>>;

  // Utilitaires
  queryBuilder(): Promise<any>;
  paginate(params: {
    select?: string;
    pageSize?: number;
    where?: (q: any) => any;
  }): AsyncGenerator<M[]>;
}
