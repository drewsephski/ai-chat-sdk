// app/api/checkout/route.ts
import { Checkout } from "@polar-sh/nextjs";
import { NextRequest } from "next/server";

export const GET = async (request: NextRequest) => {
  const { searchParams } = new URL(request.url);
  const products = searchParams.get("products");

  if (!products) {
    return new Response(
      JSON.stringify({ error: "Missing products in query params" }),
      {
        status: 400,
        headers: { "Content-Type": "application/json" }
      }
    );
  }

  return Checkout({
    accessToken: process.env.POLAR_ACCESS_TOKEN,
    successUrl: process.env.POLAR_SUCCESS_URL,
    server: "sandbox", // Use sandbox if you're testing Polar - omit the parameter or pass 'production' otherwise
    theme: "dark", // Enforces the theme - System-preferred theme will be set if left omitted
  })(request);
};
