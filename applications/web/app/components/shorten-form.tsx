import { Form, useNavigation } from "react-router";
import { Loader2 } from "lucide-react";

import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";

/** URL input form with inline validation feedback and a submit loading state. */
export function ShortenForm({ error }: { error?: string }) {
  const navigation = useNavigation();
  const busy = navigation.state !== "idle";

  return (
    <Form method="post" className="flex flex-col gap-2">
      <Label htmlFor="url">Long URL</Label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id="url"
          name="url"
          type="url"
          inputMode="url"
          autoComplete="off"
          placeholder="https://example.com/a/very/long/link"
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "url-error" : undefined}
          className="flex-1"
        />
        <Button type="submit" disabled={busy} className="sm:w-32">
          {busy ? (
            <>
              <Loader2 className="animate-spin" />
              Shortening…
            </>
          ) : (
            "Shorten"
          )}
        </Button>
      </div>
      {error ? (
        <p id="url-error" role="alert" className="text-destructive text-sm">
          {error}
        </p>
      ) : null}
    </Form>
  );
}
