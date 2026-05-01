import { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  RefreshCw,
  Trash2,
  ExternalLink,
  Search,
  X,
  Copy,
  Check,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  clearSeoImageWarnings,
  getSeoImageWarnings,
  subscribeSeoImageWarnings,
  type SeoImageWarning,
} from "@/lib/seoImage";

const formatTime = (ts: number) => {
  const diff = Date.now() - ts;
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return new Date(ts).toLocaleString();
};

const AdminSeoWarnings = () => {
  const [items, setItems] = useState<SeoImageWarning[]>(getSeoImageWarnings());
  const [query, setQuery] = useState("");
  const [contextFilter, setContextFilter] = useState<string>("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => subscribeSeoImageWarnings(setItems), []);

  const handleCopy = async (id: string, value: string) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      toast.success("URL copied to clipboard");
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1500);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const contexts = useMemo(() => {
    const set = new Set(items.map((i) => i.context));
    return Array.from(set).sort();
  }, [items]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((w) => {
      if (contextFilter !== "all" && w.context !== contextFilter) return false;
      if (!q) return true;
      return (
        w.reason.toLowerCase().includes(q) ||
        w.context.toLowerCase().includes(q) ||
        w.value.toLowerCase().includes(q)
      );
    });
  }, [items, query, contextFilter]);

  const hasFilters = query.trim().length > 0 || contextFilter !== "all";
  const clearFilters = () => {
    setQuery("");
    setContextFilter("all");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <p className="font-elegant text-xs text-muted-foreground tracking-widest uppercase">
            Diagnostics
          </p>
          <h1 className="font-display text-2xl md:text-3xl text-foreground">
            SEO Image Warnings
          </h1>
          <p className="text-sm text-muted-foreground mt-1 max-w-xl">
            Recent invalid Open Graph or JSON-LD image URLs caught at runtime.
            Each was replaced with the branded fallback before reaching crawlers.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setItems(getSeoImageWarnings())}
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={clearSeoImageWarnings}
            disabled={items.length === 0}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear
          </Button>
        </div>
      </div>

      {items.length > 0 && (
        <div className="flex flex-col md:flex-row gap-3 md:items-center">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search reason or URL…"
              className="pl-9 pr-9 bg-[hsl(0,0%,7%)]"
              aria-label="Search warnings"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <Select value={contextFilter} onValueChange={setContextFilter}>
            <SelectTrigger className="md:w-[180px] bg-[hsl(0,0%,7%)]">
              <SelectValue placeholder="Context" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All contexts</SelectItem>
              {contexts.map((c) => (
                <SelectItem key={c} value={c} className="capitalize">
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Reset
            </Button>
          )}
          <p className="text-xs text-muted-foreground md:ml-auto whitespace-nowrap">
            {filtered.length} of {items.length}
          </p>
        </div>
      )}

      {items.length === 0 ? (
        <div className="border border-border rounded-sm bg-[hsl(0,0%,7%)] p-12 text-center">
          <AlertTriangle className="w-8 h-8 text-muted-foreground mx-auto mb-3 opacity-40" />
          <p className="font-display text-lg text-foreground">All clear</p>
          <p className="text-sm text-muted-foreground mt-1">
            No SEO image issues detected this session.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="border border-border rounded-sm bg-[hsl(0,0%,7%)] p-12 text-center">
          <Search className="w-8 h-8 text-muted-foreground mx-auto mb-3 opacity-40" />
          <p className="font-display text-lg text-foreground">No matches</p>
          <p className="text-sm text-muted-foreground mt-1">
            Try adjusting your search or filter.
          </p>
        </div>
      ) : (
        <div className="border border-border rounded-sm bg-[hsl(0,0%,7%)] overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[120px]">When</TableHead>
                <TableHead className="w-[110px]">Context</TableHead>
                <TableHead>Reason</TableHead>
                <TableHead>Value</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((w) => (
                <TableRow key={w.id}>
                  <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                    {formatTime(w.at)}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="uppercase text-[10px] tracking-wider">
                      {w.context}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">{w.reason}</TableCell>
                  <TableCell className="font-mono text-xs text-muted-foreground max-w-[280px]">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="truncate" title={w.value}>
                        {w.value || <em className="opacity-60">(empty)</em>}
                      </span>
                      {w.value && (
                        <button
                          type="button"
                          onClick={() => handleCopy(w.id, w.value)}
                          className="text-muted-foreground hover:text-foreground shrink-0 transition-colors"
                          aria-label="Copy URL"
                          title="Copy URL"
                        >
                          {copiedId === w.id ? (
                            <Check className="w-3.5 h-3.5 text-primary" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                      {/^https?:\/\//i.test(w.value) && (
                        <a
                          href={w.value}
                          target="_blank"
                          rel="noreferrer"
                          className="text-primary hover:opacity-80 shrink-0"
                          aria-label="Open URL"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <p className="text-xs text-muted-foreground">
        Note: warnings are kept in memory for the current session only and reset on reload.
      </p>
    </div>
  );
};

export default AdminSeoWarnings;
