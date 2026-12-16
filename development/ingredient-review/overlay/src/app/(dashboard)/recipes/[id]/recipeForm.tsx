// Modified 2026-12-16 for HA Recipe Buddy ingredient review; upstream GPL v3.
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
import { parseIngredient, suggestProduct, suggestUnit } from "~/lib/ingredient-parser.mjs"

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

  if (products.isError || units.isError) {
    return <div role="alert">Unable to load Grocy products or units. <Button type="button" onClick={() => { void products.refetch(); void units.refetch() }}>Retry</Button></div>
  }
  if (!recipe || !products.data || !units.data) return <p>Loading recipe and Grocy catalog…</p>
  return <RecipeFormInner key={recipe.id} recipe={recipe} grocyBaseUrl={grocyBaseUrl} products={products.data} units={units.data} />
}

type RecipeWithIngredients = RouterOutputs["recipe"]["get"]

function RecipeFormInner({
  recipe,
  grocyBaseUrl,
  products,
  units,
}: {
  recipe: NonNullable<RecipeWithIngredients>
  grocyBaseUrl?: string
  products: RouterOutputs["grocy"]["getProducts"]
  units: RouterOutputs["grocy"]["getQuantityUnits"]
}) {
  const form = useForm<CreateRecipeInGrocyCommand>({
    resolver: zodResolver(CreateRecipeInGrocyCommandSchema),
    defaultValues: {
      ingredients: recipe.ingredients.map((a) => {
        const parsed = parseIngredient(a.scrapedName)
        return {
          scrapedName: a.scrapedName,
          amount: parsed.amount ?? undefined,
          productId: suggestProduct(parsed, products) ?? "",
          unitId: suggestUnit(parsed, units) ?? "",
          ignored: false as const,
        }
      }),
      recipeName: recipe.name,
      method: recipe.steps ?? undefined,
      imageUrl: recipe.imageUrl ?? undefined,
      recipeBuddyRecipeId: recipe.id,
      servings: recipe.servings ?? undefined,
    },
  })

  const { push } = useRouter()

  const { mutate, isLoading: mutLoading } = api.grocy.createRecipe.useMutation({
    onError: (error) => toast.error(error.message),
    onSuccess: () => {
      toast("Recipe created")
      push("/recipes")
    },
  })

  const onSubmit = (a: CreateRecipeInGrocyCommand) => mutate(a)

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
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
          <Link
            href={recipe.url}
            className="pl-1 text-lg text-muted-foreground"
            target="_blank"
          >
            View Original
          </Link>
        </div>
        <div className="flex flex-col gap-2">
          <IngredientTable grocyBaseUrl={grocyBaseUrl ?? ""} />
          <Button type="submit" isLoading={mutLoading} className="self-end">
            Create Recipe
          </Button>
        </div>
      </form>
    </FormProvider>
  )
}
