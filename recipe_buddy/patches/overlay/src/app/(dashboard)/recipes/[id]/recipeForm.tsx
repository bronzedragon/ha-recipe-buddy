// Modified for Home Assistant Recipe Buddy, 2026-12-16 (GPL-3.0).
"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  CreateRecipeInGrocyCommand,
  CreateRecipeInGrocyCommandSchema,
} from "~/server/api/modules/grocy/procedures/createRecipeInGrocySchema"
import { api } from "~/trpc/react"
import { RouterOutputs } from "~/trpc/shared"
import { Controller, FormProvider, useForm } from "react-hook-form"
import { toast } from "sonner"

import { Button } from "~/components/ui/button"
import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "~/components/ui/form"
import { Input } from "~/components/ui/input"
import { IngredientTable } from "~/components/ingredient-table"
import { RecipeTitleInput } from "~/components/recipe-title-input"
import { parseIngredient, suggestProduct, suggestUnit } from "~/lib/ingredient-parser.mjs"
import type { CatalogEntry } from "~/lib/ingredient-parser.mjs"
import { appendOriginalRecipe } from "~/lib/recipe-media.mjs"

type RecipeFormProps = {
  recipeId: number
  grocyBaseUrl: string
}

export function RecipeForm({ recipeId, grocyBaseUrl }: RecipeFormProps) {
  const { data: recipe } = api.recipe.get.useQuery({
    id: recipeId,
  })

  const products = api.grocy.getProducts.useQuery()
  const units = api.grocy.getQuantityUnits.useQuery()

  if (!recipe || products.isLoading || units.isLoading) {
    return <p role="status">Loading recipe and Grocy catalog…</p>
  }

  return (
    <RecipeFormInner
      key={recipe.id}
      recipe={recipe}
      grocyBaseUrl={grocyBaseUrl}
      products={products.data ?? []}
      units={units.data ?? []}
      catalogError={products.isError || units.isError}
    />
  )
}

type RecipeWithIngredients = RouterOutputs["recipe"]["get"]

function RecipeFormInner({
  recipe,
  grocyBaseUrl,
  products,
  units,
  catalogError,
}: {
  recipe: NonNullable<RecipeWithIngredients>
  grocyBaseUrl?: string
  products: CatalogEntry[]
  units: CatalogEntry[]
  catalogError: boolean
}) {
  const form = useForm<CreateRecipeInGrocyCommand>({
    resolver: zodResolver(CreateRecipeInGrocyCommandSchema),
    defaultValues: {
      ingredients: recipe.ingredients.map((a) => {
        const parsed = parseIngredient(a.scrapedName)
        return {
          scrapedName: parsed.original,
          amount: parsed.amount ?? undefined,
          productId: suggestProduct(parsed, products) ?? "",
          unitId: suggestUnit(parsed, units) ?? "",
          note: /\bto\s+taste\b/i.test(parsed.original) ? "To taste" : undefined,
          ignored: false as const,
        }
      }),
      recipeName: recipe.name,
      method: appendOriginalRecipe(recipe.steps, recipe.url),
      imageUrl: recipe.imageUrl ?? undefined,
      recipeBuddyRecipeId: recipe.id,
      servings: recipe.servings ?? undefined,
    },
  })

  const { push } = useRouter()

  const { mutate, isLoading: mutLoading } = api.grocy.createRecipe.useMutation({
    onSuccess: () => {
      toast("Recipe created")
      push("/recipes")
    },
    onError: (error) => toast.error(error.message),
  })

  const onSubmit = (a: CreateRecipeInGrocyCommand) => mutate(a)

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit, () => toast.error("Review missing or invalid recipe fields before importing."))}>
        <input hidden {...form.register("recipeBuddyRecipeId")} />
        <div className="flex flex-col gap-2">
          <Controller
            render={({ field }) => (
              <RecipeTitleInput value={field.value} onChange={field.onChange} />
            )}
            name="recipeName"
            control={form.control}
          />
          <FormField
            render={({ field }) => (
              <FormItem className="flex items-center gap-2">
                <FormLabel>Servings</FormLabel>
                <FormControl>
                  <Input className="max-w-[70px]" type="number" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
            name="servings"
            control={form.control}
          />
          <FormField
            name="imageUrl"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Recipe picture URL</FormLabel>
                <FormControl>
                  <Input type="url" {...field} value={field.value ?? ""} onChange={(event) => field.onChange(event.target.value)} placeholder="No recipe picture found" />
                </FormControl>
                <FormMessage />
                <p className="text-xs text-muted-foreground">The picture will be downloaded and stored in Grocy. Clear the URL to import without a picture.</p>
                {field.value && /^https?:\/\//i.test(field.value) && (
                  <a href={field.value} target="_blank" rel="noreferrer" className="text-sm underline">View selected picture</a>
                )}
              </FormItem>
            )}
          />
          <Link
            href={recipe.url}
            className="pl-1 text-lg text-muted-foreground"
            target="_blank"
          >
            View Original
          </Link>
          <p className="text-xs text-muted-foreground">The original recipe link is included as the last line of the imported instructions.</p>
        </div>
        <div className="flex flex-col gap-2">
          {catalogError && (
            <p role="alert" className="text-sm text-destructive">
              Grocy catalog could not be loaded completely. Check the connection and reload before importing.
            </p>
          )}
          <p className="text-sm text-muted-foreground">
            Review all suggested products and quantities. “To taste” defaults to 1 Dash.
            Recipe units are preserved; no automatic unit conversions are applied.
          </p>
          <IngredientTable grocyBaseUrl={grocyBaseUrl ?? ""} />
          <Button type="submit" disabled={catalogError} isLoading={mutLoading} className="self-end">
            Create Recipe
          </Button>
        </div>
      </form>
    </FormProvider>
  )
}
