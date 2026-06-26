import { Check } from "lucide-react";

import { CopyButton } from "~/components/copy-button";

export function ResultCard({ shortUrl }: { shortUrl: string }) {
  return (
    <div className="bg-muted/50 mt-4 flex flex-col gap-2 rounded-lg border p-4">
      <div className="text-muted-foreground flex items-center gap-2 text-sm font-medium">
        <Check className="size-4 text-emerald-600" />
        Your short link is ready
      </div>
      <div className="flex items-center gap-2">
        <a
          href={shortUrl}
          target="_blank"
          rel="noreferrer"
          className="text-primary flex-1 truncate font-medium hover:underline"
        >
          {shortUrl}
        </a>
        <CopyButton value={shortUrl} />
      </div>
    </div>
  );
}
