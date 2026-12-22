import { z } from "zod";

export const userSchema = z.object({
  name: z.string().min(2, { message: "Must be at least 2 characters" }),
  email: z.string().email(),
});
