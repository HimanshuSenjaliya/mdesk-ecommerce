import { useState } from "react";
import { settingsApi } from "../../api/admin.api";
import Alert from "../../components/common/Alert";
import { useFetch } from "../../hooks/useFetch";

export default function SettingsPage() {
  const { data, error, reload } = useFetch(
    settingsApi.getAutomaticInvoicing,
    [],
  );
  const [message, setMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const toggle = async (event) => {
    const value = event.target.checked;
    setSaving(true);
    setMessage("");
    setSaveError("");
    try {
      await settingsApi.setAutomaticInvoicing(value);
      setMessage("Your setting has been saved.");
      reload();
    } catch (err) {
      setSaveError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="admin-page-header">
        <div>
          <span className="admin-kicker">STORE PREFERENCES</span>
          <h1>Settings</h1>
          <p>Choose how your store handles invoices after checkout.</p>
        </div>
      </div>
      <Alert>{error || saveError}</Alert>
      <section className="settings-card">
        <div className="settings-card-icon" aria-hidden="true">
          ▤
        </div>
        <div className="settings-card-content">
          <span className="settings-card-kicker">CHECKOUT & BILLING</span>
          <h2>Automatic invoicing</h2>
          <p>
            Choose whether a customer invoice should be created as soon as an
            online order is paid.
          </p>
          <div
            className={`setting-state ${data?.value ? "enabled" : "disabled"}`}
          >
            <i />
            {data?.value ? "Currently on" : "Currently off"}
          </div>
        </div>
        <label className="setting-switch" aria-label="Automatic invoicing">
          <input
            type="checkbox"
            checked={!!data?.value}
            onChange={toggle}
            disabled={!data || saving}
          />
          <span />
          <small>{saving ? "Saving…" : data?.value ? "On" : "Off"}</small>
        </label>
      </section>
      <section className="settings-help-card">
        <span className="settings-help-icon">i</span>
        <div>
          <b>What this setting does</b>
          <p>
            When on, a successful website payment creates a customer invoice
            immediately. When off, the sale order is created first and you can
            create the invoice later from the Sale orders page.
          </p>
        </div>
      </section>
      <Alert type="success">{message}</Alert>
    </>
  );
}
