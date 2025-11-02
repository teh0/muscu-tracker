export interface JsonSerializable {
  toJson(): Record<string, any>;
}
