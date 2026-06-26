import { ExternalLink } from "lucide-react";

import { Badge } from "~/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { CopyButton } from "~/components/copy-button";

/** View model for a single row in the links table. */
export type UrlListItem = {
  shortCode: string;
  shortUrl: string;
  originalUrl: string;
  clickCount: number;
  createdAt: string;
};

/** Statistics table listing every shortened URL and its click count. */
export function UrlList({ items }: { items: UrlListItem[] }) {
  if (items.length === 0) {
    return (
      <p className="text-muted-foreground py-10 text-center text-sm">
        No links yet — shorten one above to get started.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Short link</TableHead>
          <TableHead>Destination</TableHead>
          <TableHead className="text-right">Clicks</TableHead>
          <TableHead className="text-right">Created</TableHead>
          <TableHead className="w-0" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {items.map((item) => (
          <TableRow key={item.shortCode}>
            <TableCell>
              <a
                href={`/s/${item.shortCode}`}
                target="_blank"
                rel="noreferrer"
                className="text-primary inline-flex items-center gap-1 font-medium hover:underline"
              >
                /s/{item.shortCode}
                <ExternalLink className="size-3" />
              </a>
            </TableCell>
            <TableCell
              className="text-muted-foreground max-w-[15rem] truncate"
              title={item.originalUrl}
            >
              {item.originalUrl}
            </TableCell>
            <TableCell className="text-right">
              <Badge variant="secondary">{item.clickCount}</Badge>
            </TableCell>
            <TableCell className="text-muted-foreground text-right text-xs">
              {item.createdAt}
            </TableCell>
            <TableCell className="text-right">
              <CopyButton value={item.shortUrl} />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
