// SPDX-License-Identifier: GPL-3.0-only
export interface ParsedIngredient {
  original: string;
  amount: number | null;
  unit: string | null;
  name: string;
  review: string | null;
}
export interface CatalogEntry { id: string | number; name: string }
export function parseIngredient(raw: string): ParsedIngredient;
export function suggestUnit(parsed: ParsedIngredient, available: readonly CatalogEntry[]): string | null;
export function suggestProduct(parsed: ParsedIngredient, available: readonly CatalogEntry[]): string | null;
