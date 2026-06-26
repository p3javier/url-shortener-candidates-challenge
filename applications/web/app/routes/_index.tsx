import { useActionData } from "react-router";
import { Link2 } from "lucide-react";

import type { Route } from "./+types/_index";
import { InvalidUrlError } from "@url-shortener/engine";
import { urlShortener } from "~/lib/url-shortener.server";
import { buildShortUrl } from "~/lib/config.server";
import { Card, CardContent } from "~/components/ui/card";
import { ShortenForm } from "~/components/shorten-form";
import { ResultCard } from "~/components/result-card";
import { UrlList, type UrlListItem } from "~/components/url-list";

// Formatting the date on the server with a fixed locale keeps SSR and client
// output identical (no hydration mismatch).
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function meta(_: Route.MetaArgs) {
  return [
    { title: "URL Shortener" },
    { name: "description", content: "Shorten your URLs quickly and easily" },
  ];
}

export async function loader() {
  const urls = await urlShortener.list();
  const items: UrlListItem[] = urls.map((url) => ({
    shortCode: url.shortCode,
    shortUrl: buildShortUrl(url.shortCode),
    originalUrl: url.originalUrl,
    clickCount: url.clickCount,
    createdAt: dateFormatter.format(url.createdAt),
  }));
  return { items };
}

type ActionData = { shortUrl?: string; error?: string };

export async function action({
  request,
}: Route.ActionArgs): Promise<ActionData> {
  const formData = await request.formData();
  const url = String(formData.get("url") ?? "");

  try {
    const shortened = await urlShortener.shorten(url);
    return { shortUrl: buildShortUrl(shortened.shortCode) };
  } catch (error) {
    if (error instanceof InvalidUrlError) {
      return { error: error.message };
    }
    console.error("Failed to shorten URL:", error);
    return { error: "Something went wrong. Please try again." };
  }
}

export default function Index({ loaderData }: Route.ComponentProps) {
  const { items } = loaderData;
  const actionData = useActionData<typeof action>();

  return (
    <main className="from-background to-muted/40 min-h-screen bg-gradient-to-b">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 py-12 sm:py-16">
        <header className="flex flex-col items-center gap-3 text-center">
          <div className="bg-primary text-primary-foreground flex size-12 items-center justify-center rounded-xl shadow-sm">
            <Link2 className="size-6" />
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold tracking-tight">
              URL Shortener
            </h1>
            <p className="text-muted-foreground">
              Paste a long URL and get a short, shareable link.
            </p>
          </div>
        </header>

        <Card>
          <CardContent>
            <ShortenForm error={actionData?.error} />
            {actionData?.shortUrl ? (
              <ResultCard shortUrl={actionData.shortUrl} />
            ) : null}
          </CardContent>
        </Card>

        <section className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between">
            <h2 className="text-lg font-medium">Your links</h2>
            <span className="text-muted-foreground text-sm">
              {items.length} total
            </span>
          </div>
          <Card>
            <CardContent className="px-2 sm:px-4">
              <UrlList items={items} />
            </CardContent>
          </Card>
        </section>
      </div>
    </main>
  );
}
