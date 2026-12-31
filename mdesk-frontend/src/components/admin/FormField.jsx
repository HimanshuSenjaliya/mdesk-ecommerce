import { useState } from "react";
import ImageUploader from "./ImageUploader";

function ColorTagsInput({ field, labelText, value, onChange, error }) {
  const tags = Array.isArray(value) ? value : [];
  const [draft, setDraft] = useState("");
  const [tagError, setTagError] = useState("");
  const addDraft = (raw) => {
    const additions = raw
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
    if (!additions.length) return;
    const merged = [...tags];
    additions.forEach((tag) => {
      if (!merged.some((item) => item.toLowerCase() === tag.toLowerCase()))
        merged.push(tag);
    });
    onChange(field.key, merged);
    const invalid = additions.some((tag) => !/^[a-z][a-z -]*$/i.test(tag));
    setTagError(
      invalid
        ? "Use colour names only. Remove any invalid colour before saving."
        : "",
    );
    setDraft("");
  };
  const message = error || tagError;
  return (
    <div className="field-wrap color-tags-field">
      <label htmlFor={`field-${field.key}`}>{labelText}</label>
      <div
        className={`color-tag-control${message ? " has-error" : ""}`}
        aria-invalid={!!message}
      >
        {tags.map((tag) => (
          <span
            className={`color-tag${/^[a-z][a-z -]*$/i.test(tag) ? "" : " invalid"}`}
            key={tag}
          >
            {tag}
            <button
              type="button"
              aria-label={`Remove ${tag}`}
              onClick={() => {
                const next = tags.filter((item) => item !== tag);
                onChange(field.key, next);
                setTagError(
                  next.some((item) => !/^[a-z][a-z -]*$/i.test(item))
                    ? "Use colour names only. Remove any invalid colour before saving."
                    : "",
                );
              }}
            >
              ×
            </button>
          </span>
        ))}
        <input
          id={`field-${field.key}`}
          type="text"
          value={draft}
          placeholder={tags.length ? "Add another colour" : "e.g. navy blue"}
          onChange={(event) => {
            setDraft(event.target.value);
            setTagError("");
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === ",") {
              event.preventDefault();
              addDraft(draft);
            }
          }}
          onBlur={() => addDraft(draft)}
        />
      </div>
      <small
        className={message ? "field-help field-error" : "field-help"}
        role={message ? "alert" : undefined}
      >
        {message ||
          "Enter colour names, then press Enter. Use commas for multiple colours."}
      </small>
    </div>
  );
}

/**
 * One input of an admin form. field.type: text (default) | num | date | select | check | tags | ref | images.
 * `refOptions` = [{ id, name }] for ref fields (a dropdown filled from another resource).
 */
export default function FormField({
  field,
  value,
  onChange,
  refOptions = [],
  error,
}) {
  const set = (v) => onChange(field.key, v);
  const labelText = (
    <span className="field-label-text">
      {field.label}
      {field.required && <b className="required-mark">*</b>}
    </span>
  );

  if (field.type === "tags")
    return (
      <ColorTagsInput
        field={field}
        labelText={labelText}
        value={value}
        onChange={onChange}
        error={error}
      />
    );

  if (field.type === "check")
    return (
      <label className="admin-check-field">
        <input
          type="checkbox"
          checked={!!value}
          onChange={(event) => set(event.target.checked)}
        />
        <span>{labelText}</span>
      </label>
    );

  if (field.type === "images") {
    return (
      <div className="field-wide">
        <span>{field.label}</span>
        <ImageUploader value={value} onChange={set} />
      </div>
    );
  }

  let input;
  switch (field.type) {
    case "select":
      input = (
        <select
          required={field.required}
          value={value ?? ""}
          onChange={(e) => set(e.target.value)}
        >
          <option value="">-</option>
          {field.options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      );
      break;
    case "ref":
      input = (
        <select value={value ?? ""} onChange={(e) => set(e.target.value)}>
          <option value="">{field.nullable ? "Anyone" : "-"}</option>
          {refOptions.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      );
      break;
    default:
      input = (
        <input
          type={
            field.type === "num"
              ? "number"
              : field.type === "date"
                ? "date"
                : "text"
          }
          step="any"
          min={field.min}
          required={field.required}
          aria-invalid={!!error}
          aria-describedby={error ? `field-${field.key}-error` : undefined}
          value={value ?? ""}
          onChange={(e) => set(e.target.value)}
        />
      );
  }
  return (
    <label>
      {labelText}
      {input}
      {error && (
        <small
          id={`field-${field.key}-error`}
          className="field-help field-error"
          role="alert"
        >
          {error}
        </small>
      )}
    </label>
  );
}
