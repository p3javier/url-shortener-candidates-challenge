import { redirect } from "react-router";
import type { Route } from "./+types/s.$code";
import { UrlNotFoundError } from "@url-shortener/engine";
import { urlShortener } from "~/lib/url-shortener.server";

export async function loader({ params }: Route.LoaderArgs) {
  const { code } = params;

  try {
    // Records the click (side effect) and returns the destination.
    const originalUrl = await urlShortener.visit(code);
    return redirect(originalUrl);
  } catch (error) {
    if (error instanceof UrlNotFoundError) {
      throw new Response("Not Found", { status: 404 });
    }
    throw error;
  }
}
