import {
  UnifiedAppDefinitionSchema,
  type UnifiedAppDefinition,
  type UnifiedAppDefinitionInput,
} from './schemas/manifest.schema';

/**
 * Type-safe helper for authoring declarative multi-provider app definitions (`app.config.ts`).
 * Provides strict discriminated-union narrowing on `config` based on `provider` at compile time
 * and enforces Zod v4 schema invariants at runtime.
 */
export function defineApp<const T extends UnifiedAppDefinitionInput>(
  input: T
): UnifiedAppDefinition {
  return UnifiedAppDefinitionSchema.parse(input);
}
