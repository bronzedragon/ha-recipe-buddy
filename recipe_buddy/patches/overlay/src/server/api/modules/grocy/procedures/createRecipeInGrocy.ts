// Modified for Home Assistant Recipe Buddy, 2026-12-16 (GPL-3.0).
import {
  CreateRecipeInGrocyCommandSchema,
  UnignoredIngredient,
} from "~/server/api/modules/grocy/procedures/createRecipeInGrocySchema"
import { grocyFetch } from "~/server/api/modules/grocy/service/client"
import { getGrocyProducts } from "~/server/api/modules/grocy/service/getGrocyProducts"
import { deleteRecipe } from "~/server/api/modules/recipes/service/deleteRecipe"
import { protectedProcedure } from "~/server/api/trpc"
import { db } from "~/server/db"
import { recipes } from "~/server/db/schema"
import { eq } from "drizzle-orm"
import { httpUrl, appendOriginalRecipe, imageExtension } from "~/lib/recipe-media.mjs"
import slugify from "slugify"
import { v4 } from "uuid"
import z from "zod"

import { logger } from "~/lib/logger"

export const createRecipeInGrocyProcedure = protectedProcedure
  .input(CreateRecipeInGrocyCommandSchema)
  .mutation(async ({ input }) => {
    let imageFilename: string | undefined = undefined

    const grocyProducts = await getGrocyProducts()

    const [originalRecipe] = await db.select({ url: recipes.url }).from(recipes)
      .where(eq(recipes.id, input.recipeBuddyRecipeId)).limit(1)
    if (!originalRecipe) throw new Error("Original recipe not found in Recipe Buddy")

    if (input.imageUrl) {
      const url = httpUrl(input.imageUrl)
      if (!url) throw new Error("Recipe image must use HTTP or HTTPS")
      const image = await fetch(url, {
        signal: AbortSignal.timeout(20000),
        headers: { Accept: "image/*" },
      })
      if (!image.ok || !image.body) {
        throw new Error("Recipe picture download failed (HTTP " + image.status + "). Change the image URL or clear it to import without a picture.")
      }
      const limit = 10 * 1024 * 1024
      if (Number(image.headers.get("content-length")) > limit) {
        await image.body.cancel()
        throw new Error("Recipe picture exceeds the 10 MB limit")
      }
      const reader = image.body.getReader()
      const chunks: Uint8Array[] = []
      let size = 0
      try {
        for (;;) {
          const { done, value } = await reader.read()
          if (done) break
          size += value.byteLength
          if (size > limit) {
            await reader.cancel()
            throw new Error("Recipe picture exceeds the 10 MB limit")
          }
          chunks.push(value)
        }
      } finally {
        reader.releaseLock()
      }
      const bytes = new Uint8Array(size)
      let offset = 0
      for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength }
      const extension = imageExtension(bytes)
      if (!extension) throw new Error("Recipe picture is not a supported JPEG, PNG, WebP or GIF image. Change the URL or clear it to import without a picture.")
      const slug = slugify(input.recipeName, { strict: true, lower: true }).slice(0, 80) || "recipe"
      imageFilename = slug + "-" + v4() + "." + extension
      const upload = await grocyFetch(`/files/recipepictures/${encodeURIComponent(btoa(imageFilename))}`, {
        method: "PUT",
        body: new Blob([bytes]),
        headers: { "Content-Type": "application/octet-stream" },
      })
      if (!upload.ok) throw new Error("Grocy recipe picture upload failed (HTTP " + upload.status + ").")
      logger.info({ imageFilename }, "Uploaded recipe picture to Grocy")
    }

    logger.info(input, "Creating recipe in Grocy")

    const recipeBody = {
      name: input.recipeName,
      description: appendOriginalRecipe(input.method, originalRecipe.url),
      picture_file_name: imageFilename,
      base_servings: input.servings,
    }

    const recipeResponse = await grocyFetch("/objects/recipes", {
      method: "POST",
      body: JSON.stringify(recipeBody),
      headers: { "Content-Type": "application/json" },
    })

    if (!recipeResponse.ok) throw new Error("Grocy recipe creation failed (HTTP " + recipeResponse.status + ").")
    const recipeJson = await recipeResponse.json()

    logger.info(recipeJson, "Recipe created")

    const recipeId = z.coerce.string().parse(recipeJson.created_object_id)

    const filteredIngredients = input.ingredients.filter(
      (a): a is UnignoredIngredient => !a.ignored
    )

    for (const ingredient of filteredIngredients) {
      logger.info(ingredient, `Creating ingredient [${ingredient.scrapedName}]`)

      const grocyProduct = grocyProducts.find(
        (a) => a.id === ingredient.productId
      )

      if (!grocyProduct) continue

      const useAnyUnit: "1" | "0" =
        ingredient.unitId === grocyProduct.qu_id_stock ? "0" : "1"

      const body = {
        recipe_id: recipeId,
        product_id: ingredient.productId,
        amount: ingredient.amount,
        qu_id: ingredient.unitId,
        only_check_single_unit_in_stock: useAnyUnit,
        note: ingredient.note,
        ingredient_group: ingredient.group,
      }

      const ingredientResponse = await grocyFetch("/objects/recipes_pos", {
        method: "POST",
        body: JSON.stringify(body),
        headers: { "Content-Type": "application/json" },
      })

      const ingredientJson = await ingredientResponse.json()

      if (!ingredientResponse.ok) {
        throw new Error(ingredientJson.error_message ?? "An error occurred")
      }

      logger.info(ingredientJson, "Ingredient created")
    }

    logger.info("Recipe creation success, deleting recipe from Recipe Buddy")

    await deleteRecipe(input.recipeBuddyRecipeId)
  })
