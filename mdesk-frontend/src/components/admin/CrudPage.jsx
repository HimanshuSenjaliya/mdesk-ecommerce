import { useEffect, useState } from "react";
import { useFetch } from "../../hooks/useFetch";
import Alert from "../common/Alert";
import DataTable from "../common/DataTable";
import FormField from "./FormField";

/** Turns the form's text/checkbox values into what the API expects. */
function toPayload(form, fields) {
  const body = { ...form };
  fields.forEach((f) => {
    if (f.type === "tags") {
      const tags = Array.isArray(body[f.key])
        ? body[f.key]
        : String(body[f.key] || "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean);
      if (tags.some((tag) => !/^[a-z][a-z -]*$/i.test(tag)))
        throw new Error("Enter colour names using letters, spaces or hyphens.");
      body[f.key] = tags;
    }
    if (f.type === "check") body[f.key] = body[f.key] ? 1 : 0;
    if (f.type === "num" || f.type === "ref")
      body[f.key] =
        body[f.key] === "" || body[f.key] == null ? null : Number(body[f.key]);
  });
  return body;
}

/**
 * Generic list + create/edit form for a REST resource.
 * Props: title, api (createResource), fields, columns, noDelete, rowActions(row, reload, setError)
 * A field may have showIf(form) to appear conditionally, and def for a default value.
 */
export default function CrudPage({
  title,
  entityName = "record",
  description,
  api,
  fields,
  columns,
  noDelete,
  rowActions,
  summary,
  tableClassName,
  validate,
}) {
  const { data: rows, error: loadError, reload } = useFetch(api.list, [api]);
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [refs, setRefs] = useState({});

  useEffect(() => {
    fields
      .filter((f) => f.type === "ref")
      .forEach((f) =>
        f.refApi
          .list()
          .then((list) => setRefs((r) => ({ ...r, [f.key]: list }))),
      );
  }, [fields]);

  const openNew = () => {
    setError("");
    setFieldErrors({});
    setForm(Object.fromEntries(fields.map((f) => [f.key, f.def ?? ""])));
  };
  const openEdit = (row) => {
    setError("");
    setFieldErrors({});
    const values = { ...row };
    fields.forEach((f) => {
      if (f.type === "tags") values[f.key] = row[f.key] || [];
    });
    setForm(values);
  };
  const save = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const validationError = validate?.(form);
      if (validationError) {
        if (typeof validationError === "string") setError(validationError);
        else setFieldErrors(validationError);
        return;
      }
      const body = toPayload(form, fields);
      if (form.id) await api.update(form.id, body);
      else await api.create(body);
      setForm(null);
      reload();
    } catch (err) {
      if (/sales price must be greater/i.test(err.message))
        setFieldErrors({ sales_price: err.message });
      else if (/colours must be names|colour names using/i.test(err.message))
        setFieldErrors({ colors: err.message });
      else setError(err.message);
    }
  };
  const remove = async (row) => {
    if (!window.confirm("Delete this record?")) return;
    try {
      await api.remove(row.id);
      reload();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div className="admin-page-header">
        <div>
          <span className="admin-kicker">STORE MANAGEMENT</span>
          <h1>{title}</h1>
          <p>
            {description || `Manage ${title.toLowerCase()} for your store.`}
          </p>
        </div>
        <button className="admin-primary-button" onClick={openNew}>
          <span aria-hidden="true">+</span> New {entityName}
        </button>
      </div>
      {summary?.(rows || [])}
      <Alert>{error || loadError}</Alert>
      {form && (
        <form className="panel admin-form-panel" onSubmit={save}>
          <div className="admin-form-heading">
            <div>
              <span className="admin-kicker">{title.toUpperCase()}</span>
              <h2>{form.id ? `Edit ${entityName}` : `New ${entityName}`}</h2>
              <p>
                Enter the details below, then save to update your {entityName}.
              </p>
            </div>
            <button
              type="button"
              className="form-dismiss"
              aria-label="Close form"
              onClick={() => {
                setForm(null);
                setError("");
              }}
            >
              ×
            </button>
          </div>
          {(() => {
            const groups = fields
              .filter((f) => !f.showIf || f.showIf(form))
              .reduce((all, field) => {
                const name = field.group || "Details";
                (all[name] ||= []).push(field);
                return all;
              }, {});
            return Object.entries(groups).map(([name, groupFields]) => (
              <section className="admin-form-section" key={name}>
                <h3>{name}</h3>
                <div className="fgrid">
                  {groupFields.map((field) => (
                    <FormField
                      key={field.key}
                      field={field}
                      value={form[field.key]}
                      error={fieldErrors[field.key]}
                      refOptions={refs[field.key]}
                      onChange={(key, value) => {
                        setForm((current) => ({ ...current, [key]: value }));
                        setFieldErrors((current) => {
                          const next = { ...current };
                          delete next[key];
                          if (key === "sales_price" || key === "purchase_price")
                            delete next.sales_price;
                          return next;
                        });
                        setError("");
                      }}
                    />
                  ))}
                </div>
              </section>
            ));
          })()}
          <div className="admin-form-footer">
            <span>
              {fields.some((field) => field.required) && (
                <>
                  Fields marked <b>*</b> are required.
                </>
              )}
            </span>
            <div className="actions">
              <button
                type="button"
                className="ghost"
                onClick={() => {
                  setForm(null);
                  setError("");
                }}
              >
                Cancel
              </button>
              <button className="admin-primary-button">
                Save {entityName}
              </button>
            </div>
          </div>
        </form>
      )}
      <DataTable
        className={tableClassName}
        columns={columns}
        rows={rows || []}
        empty="Nothing here yet. Use New to add one."
        actions={(row) => (
          <>
            <button className="ghost" onClick={() => openEdit(row)}>
              Edit
            </button>
            {rowActions?.(row, reload, setError)}
            {!noDelete && (
              <button className="ghost danger" onClick={() => remove(row)}>
                Delete
              </button>
            )}
          </>
        )}
      />
    </>
  );
}
