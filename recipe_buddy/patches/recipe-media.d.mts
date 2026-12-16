// SPDX-License-Identifier: GPL-3.0-only
export function httpUrl(value: unknown, base?: string): string | undefined;
export function selectRecipeImage(metadata: unknown, base: string, fallback?: unknown[]): string | undefined;
export function appendOriginalRecipe(method: string | null | undefined, originalUrl: string): string;
export function imageExtension(bytes: Uint8Array): string | undefined;
