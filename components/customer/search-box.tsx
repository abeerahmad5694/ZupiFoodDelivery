"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, X, ChevronRight, Loader2 } from "lucide-react";
import { fuzzyScore } from "@/lib/search";
import { formatPKR, imgSrc } from "@/lib/utils";

export type SuggestItem = {
  id: number;
  slug: string;
  name: string;
  description?: string | null;
  pricePaisa: number;
  imageUrl?: string | null;
  category?: string | null;
};

/**
 * Live fuzzy-search box with dropdown suggestions.
 * Used on the homepage and menu page — type → instant suggestions,
 * Enter → full results, click → product page.
 */
export function SearchBox({
  items,
  initialQuery = "",
  actionPath = "/menu",
  placeholder = "Search burgers, shawarma, fries...",
  autoFocus = false,
}: {
  items: SuggestItem[];
  initialQuery?: string;
  actionPath?: string;
  placeholder?: string;
  autoFocus?: boolean;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initialQuery);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const suggestions = useMemo(() => {
    const query = q.trim();
    if (query.length < 1) return [];
    return items
      .map(it => ({ it, s: fuzzyScore(query, it) }))
      .filter(x => x.s >= 20)
      .sort((a, b) => b.s - a.s)
      .slice(0, 6)
      .map(x => x.it);
  }, [q, items]);

  const go = (path: string) => {
    setOpen(false);
    inputRef.current?.blur();
    router.push(path);
  };

  const submit = () => {
    const query = q.trim();
    if (!query) return;
    if (active >= 0 && suggestions[active]) go(`/product/${suggestions[active].slug}`);
    else go(`${actionPath}?q=${encodeURIComponent(query)}`);
  };

  return (
    <div ref={wrapRef} className="relative">
      <form
        action={actionPath}
        method="get"
        onSubmit={e => {
          e.preventDefault();
          submit();
        }}
        className="relative"
      >
        <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        <input
          ref={inputRef}
          name="q"
          value={q}
          autoFocus={autoFocus}
          autoComplete="off"
          onChange={e => {
            setQ(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={e => {
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              setActive(a => Math.min(a + 1, suggestions.length - 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive(a => Math.max(a - 1, -1));
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
          placeholder={placeholder}
          className="w-full rounded-full border border-gray-200 bg-white py-3.5 pl-12 pr-11 text-sm shadow-sm outline-none focus:border-brand-red focus:ring-2 focus:ring-red-100"
          role="combobox"
          aria-expanded={open && suggestions.length > 0}
          aria-autocomplete="list"
        />
        {q && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setQ("");
              setOpen(false);
              inputRef.current?.focus();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-gray-100 p-1.5 text-gray-500 hover:bg-gray-200"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </form>

      {open && q.trim() && (
        <div className="absolute left-0 right-0 top-[calc(100%+6px)] z-50 overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-2xl" role="listbox">
          {suggestions.length === 0 ? (
            <div className="px-4 py-3 text-sm text-gray-500">
              No matches for “{q}” — try “burger”, “shawarma”, “fries”…
            </div>
          ) : (
            <>
              {suggestions.map((it, i) => (
                <button
                  key={it.id}
                  type="button"
                  role="option"
                  aria-selected={i === active}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => go(`/product/${it.slug}`)}
                  className={`flex w-full items-center gap-3 px-3 py-2.5 text-left transition ${i === active ? "bg-red-50" : "bg-white"} ${i > 0 ? "border-t border-gray-50" : ""}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgSrc(it.imageUrl, 120)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="h-11 w-11 shrink-0 rounded-2xl object-cover"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-brand-ink">{it.name}</span>
                    {it.description && <span className="block truncate text-xs text-gray-500">{it.description}</span>}
                  </span>
                  <span className="shrink-0 text-sm font-black text-brand-red">{formatPKR(it.pricePaisa)}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-gray-300" />
                </button>
              ))}
              <button
                type="button"
                onClick={() => go(`${actionPath}?q=${encodeURIComponent(q.trim())}`)}
                className="flex w-full items-center justify-center gap-1 border-t border-gray-100 bg-gray-50 px-4 py-3 text-sm font-black text-brand-red hover:bg-gray-100"
              >
                See all results for “{q.trim()}” <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
