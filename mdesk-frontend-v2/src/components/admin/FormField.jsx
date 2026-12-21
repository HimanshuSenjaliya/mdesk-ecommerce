import ImageUploader from "./ImageUploader";

/**
 * One input of an admin form. field.type: text (default) | num | date | select | check | tags | ref | images.
 * `refOptions` = [{ id, name }] for ref fields (a dropdown filled from another resource).
 */
export default function FormField({ field, value, onChange, refOptions = [] }) {
  const set = (v) => onChange(field.key, v);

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
    case "check":
      input = (
        <input
          type="checkbox"
          checked={!!value}
          onChange={(e) => set(e.target.checked)}
        />
      );
      break;
    case "select":
      input = (
        <select value={value ?? ""} onChange={(e) => set(e.target.value)}>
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
          value={value ?? ""}
          onChange={(e) => set(e.target.value)}
        />
      );
  }
  return (
    <label>
      {field.label}
      {input}
    </label>
  );
}
