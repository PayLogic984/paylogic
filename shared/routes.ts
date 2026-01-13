import { z } from "zod";
import { insertCalculationSchema, calculations } from "./schema";

export const api = {
  calculations: {
    list: {
      method: "GET" as const,
      path: "/api/calculations",
      responses: {
        200: z.array(z.custom<typeof calculations.$inferSelect>()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/calculations",
      input: insertCalculationSchema,
      responses: {
        201: z.custom<typeof calculations.$inferSelect>(),
        400: z.object({ message: z.string() }),
      },
    },
  },
};
