import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { z } from "zod";

export const appRouter = router({
    // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  stock: router({
    getPrice: publicProcedure
      .input(z.object({ symbol: z.string() }))
      .query(async ({ input }) => {
        try {
          const apiKey = process.env.VITE_ALPHA_VANTAGE_API_KEY;
          if (!apiKey) {
            throw new Error("Alpha Vantage API key not configured");
          }

          const response = await fetch(
            `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${input.symbol}&apikey=${apiKey}`
          );

          if (!response.ok) {
            throw new Error(`API request failed: ${response.statusText}`);
          }

          const data = await response.json();

          if (data.Note || data.Error) {
            throw new Error(data.Note || data.Error);
          }

          const quote = data["Global Quote"];
          if (!quote || !quote["05. price"]) {
            throw new Error(`No price data found for ${input.symbol}`);
          }

          const price = parseFloat(quote["05. price"]);
          return {
            symbol: input.symbol,
            price,
            timestamp: new Date().toISOString(),
          };
        } catch (error) {
          console.error(`Error fetching price for ${input.symbol}:`, error);
          throw error;
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
