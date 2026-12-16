export interface ParsedIngredient {
  original: string
  amount: number | null
  unit: string | null
  name: string
  review: string | null
}
export interface CatalogItem { id: string | number; name: string }
export function parseIngredient(raw: string): ParsedIngredient
export function suggestUnit(parsed: ParsedIngredient, available: readonly CatalogItem[]): string | null
export function suggestProduct(parsed: ParsedIngredient, available: readonly CatalogItem[]): string | null
