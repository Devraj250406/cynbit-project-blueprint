"use client";

import type { Option } from "@/lib/blueprint/catalog";

type ChoiceProps<T extends string> = {
  legend: string;
  name: string;
  options: (Option<T> & { icon?: string })[];
  value: T | null;
  onChange: (value: T) => void;
  columns?: string;
};

/** Accessible radio group rendered as cards (native inputs, keyboard friendly). */
export function ChoiceCards<T extends string>({ legend, name, options, value, onChange, columns = "sm:grid-cols-2" }: ChoiceProps<T>) {
  return (
    <fieldset>
      <legend className="mb-3 font-display font-bold text-ink">{legend}</legend>
      <div className={`grid gap-2.5 ${columns}`}>
        {options.map((o) => {
          const checked = value === o.id;
          return (
            <label
              key={o.id}
              className={`relative flex cursor-pointer gap-3 rounded-2xl border p-4 transition has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-brand/40 ${
                checked ? "border-brand bg-brand-soft/60 shadow-sm" : "border-line bg-white hover:border-brand/40"
              }`}
            >
              <input
                type="radio"
                name={name}
                value={o.id}
                checked={checked}
                onChange={() => onChange(o.id)}
                className="sr-only"
              />
              {o.icon && (
                <span aria-hidden className="text-2xl leading-none">
                  {o.icon}
                </span>
              )}
              <span className="min-w-0">
                <span className={`block font-semibold ${checked ? "text-brand" : "text-ink"}`}>{o.label}</span>
                {o.hint && <span className="mt-0.5 block text-sm text-muted">{o.hint}</span>}
              </span>
              <span
                aria-hidden
                className={`ml-auto mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 ${
                  checked ? "border-brand bg-brand" : "border-line"
                }`}
              >
                {checked && <span className="size-1.5 rounded-full bg-white" />}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

type CheckProps = {
  legend: string;
  description?: string;
  options: (Option & { effort?: number })[];
  values: string[];
  onToggle: (id: string) => void;
  error?: string;
};

export function CheckCards({ legend, description, options, values, onToggle, error }: CheckProps) {
  const errorId = `${legend.replace(/\W+/g, "-").toLowerCase()}-error`;
  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="font-display font-bold text-ink">{legend}</legend>
      {description && <p className="mb-3 mt-0.5 text-sm text-muted">{description}</p>}
      <div className="grid gap-2.5 sm:grid-cols-2">
        {options.map((o) => {
          const checked = values.includes(o.id);
          return (
            <label
              key={o.id}
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-brand/40 ${
                checked ? "border-brand bg-brand-soft/60" : "border-line bg-white hover:border-brand/40"
              }`}
            >
              <input type="checkbox" checked={checked} onChange={() => onToggle(o.id)} className="sr-only" />
              <span
                aria-hidden
                className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border-2 text-xs font-bold text-white ${
                  checked ? "border-brand bg-brand" : "border-line"
                }`}
              >
                {checked && "✓"}
              </span>
              <span className={`text-[15px] font-medium ${checked ? "text-brand" : "text-ink"}`}>{o.label}</span>
            </label>
          );
        })}
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-2 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}

type FieldProps = {
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  placeholder?: string;
  multiline?: boolean;
};

export function TextField({ label, name, value, onChange, error, type = "text", required, autoComplete, placeholder, multiline }: FieldProps) {
  const id = `field-${name}`;
  const cls = `mt-1.5 w-full rounded-2xl border bg-surface px-4 py-3 text-ink outline-none transition placeholder:text-muted/70 focus:border-brand focus:bg-white ${
    error ? "border-red-400" : "border-transparent"
  }`;
  return (
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label} {!required && <span className="font-normal text-muted">(optional)</span>}
      </label>
      {multiline ? (
        <textarea
          id={id}
          name={name}
          rows={3}
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cls}
        />
      ) : (
        <input
          id={id}
          name={name}
          type={type}
          value={value}
          required={required}
          autoComplete={autoComplete}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cls}
        />
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
