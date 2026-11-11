"use client";

import { useId, useState } from "react";

/**
 * A simple list staff can add to and remove from, one line per item.
 * It is sent with the form as plain text, one item per line, under `name`.
 */
export function ListEditor({
  name,
  label,
  defaultItems = [],
  addLabel = "Add item",
  placeholder,
  hint,
}: {
  name: string;
  label: string;
  defaultItems?: string[];
  addLabel?: string;
  placeholder?: string;
  hint?: string;
}) {
  const id = useId();
  const start = defaultItems.length ? defaultItems : [""];
  const [items, setItems] = useState<Array<{ key: number; text: string }>>(() => start.map((text, key) => ({ key, text })));
  const [next, setNext] = useState(start.length + 1);
  const [focusKey, setFocusKey] = useState<number | null>(null);

  const update = (key: number, text: string) => setItems((list) => list.map((i) => (i.key === key ? { ...i, text } : i)));
  const remove = (key: number) => setItems((list) => (list.length > 1 ? list.filter((i) => i.key !== key) : [{ key, text: "" }]));
  const add = () => {
    setItems((list) => [...list, { key: next, text: "" }]);
    setNext((n) => n + 1);
    setFocusKey(next);
  };

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium">{label}</legend>
      <input type="hidden" name={name} value={items.map((i) => i.text.trim()).filter(Boolean).join("\n")} />
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={item.key} className="flex items-center gap-2">
            <span className="w-6 shrink-0 text-right text-xs text-muted-foreground" aria-hidden="true">
              {index + 1}.
            </span>
            <input
              id={`${id}-${item.key}`}
              ref={(el) => {
                if (el && item.key === focusKey) {
                  el.focus();
                  setFocusKey(null);
                }
              }}
              value={item.text}
              onChange={(e) => update(item.key, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  add();
                }
              }}
              placeholder={placeholder}
              aria-label={`${label}, item ${index + 1}`}
              className="block w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <button
              type="button"
              onClick={() => remove(item.key)}
              aria-label={`Remove item ${index + 1}`}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground hover:border-destructive hover:text-destructive"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={add}
        className="mt-2 ml-8 inline-flex items-center gap-1.5 rounded-full border border-foreground/40 px-3 py-1.5 text-sm font-medium text-foreground hover:bg-foreground/5"
      >
        <span aria-hidden="true">+</span> {addLabel}
      </button>
      {hint ? <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p> : null}
    </fieldset>
  );
}
