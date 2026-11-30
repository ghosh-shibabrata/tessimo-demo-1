import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { suggestCart } from "./ai-cart.server";

export const getSuggestedCart = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ request: z.string().trim().min(3).max(300) }).parse(d))
  .handler(async ({ data }) => suggestCart(data.request));
