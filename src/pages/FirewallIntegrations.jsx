import { useEffect, useState } from "react";
import api from "../services/api";

const field = "w-full rounded-lg border border-white/20 bg-slate-950 p-2";
const panel = "rounded-xl border border-white/15 bg-black/40 p-5";
const button = "rounded-lg bg-cyan-500 px-4 py-2 font-semibold text-slate-950 disabled:opacity-40";

export default function FirewallIntegrations() {
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ name: "pfSense", enabled: false, automatic: false, protectedIPs: "" });
  const [connection, setConnection] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  function loadSettings(settings) {
    setData(settings);
    if (settings.integration) {
      setForm({ ...settings.integration, protectedIPs: settings.integration.protectedIPs.join("\n") });
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    api.get("/firewalls", { signal: controller.signal }).then(({ data }) => loadSettings(data)).catch(error => {
      if (!controller.signal.aborted) setNotice(error.response?.data?.message || "Unable to load firewall settings");
    });
    return () => controller.abort();
  }, []);

  async function save(event) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      await api.put("/firewalls", {
        name: form.name, enabled: form.enabled, automatic: form.automatic,
        protectedIPs: form.protectedIPs.split(/[\s,]+/).filter(Boolean)
      });
      const response = await api.get("/firewalls");
      loadSettings(response.data);
      setNotice("Firewall settings saved");
    } catch (error) {
      setNotice(error.response?.data?.message || "Unable to confirm firewall settings");
    } finally {
      setBusy(false);
    }
  }

  async function testConnection() {
    setBusy(true);
    setNotice("");
    try {
      const response = await api.post("/firewalls/test");
      setConnection(response.data);
      await api.get("/firewalls").then(({ data }) => setData(data)).catch(() => {
        setNotice("Connection verified. Response history could not be refreshed.");
      });
    } catch (error) {
      setConnection({ status: error.response?.data?.status || "UNKNOWN" });
      setNotice(error.response?.data?.message || "Unable to verify firewall access");
    } finally {
      setBusy(false);
    }
  }

  const endpoint = data?.connection;
  return (
    <div className="space-y-5 text-slate-100">
      <h1 className="text-3xl font-bold text-cyan-300">Firewall Integrations</h1>
      {notice && <p role="status" className="text-amber-200">{notice}</p>}
      {!data && !notice && <p role="status">Loading firewall settings…</p>}
      {data && <>
        <div className="grid gap-4 lg:grid-cols-2">
          <form className={panel + " space-y-4"} onSubmit={save}>
            <h2 className="text-xl font-semibold">Integration settings</h2>
            <label className="block">Integration name
              <input className={field} value={form.name} required maxLength={100} onChange={event => setForm({ ...form, name: event.target.value })} />
            </label>
            <p>Firewall type <strong className="ml-2">pfSense</strong></p>
            <label className="block">Additional protected IPv4 addresses
              <textarea className={field} rows={4} value={form.protectedIPs} onChange={event => setForm({ ...form, protectedIPs: event.target.value })} />
            </label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.enabled} onChange={event => setForm({ ...form, enabled: event.target.checked })} /> Enable firewall responses</label>
            <label className="flex items-center gap-2"><input type="checkbox" checked={form.automatic} onChange={event => setForm({ ...form, automatic: event.target.checked })} /> Allow approved automatic block playbooks</label>
            <button className={button} disabled={!endpoint || busy}>Save settings</button>
          </form>

          <section className={panel + " space-y-4"}>
            <h2 className="text-xl font-semibold">Connection</h2>
            {endpoint ? (
              <dl className="space-y-2">
                <div><dt className="text-slate-400">Operator-managed SSH endpoint</dt><dd>{endpoint.host}:{endpoint.port}</dd></div>
                <div><dt className="text-slate-400">Credential reference</dt><dd>{endpoint.credentialRef}</dd></div>
                <div><dt className="text-slate-400">Operator-protected IP addresses</dt><dd>{endpoint.protectedIPs.join(", ")}</dd></div>
              </dl>
            ) : <p>Ask your platform operator to provision an endpoint for this workspace.</p>}
            <div className="flex flex-wrap items-center gap-3">
              <button className={button} type="button" disabled={!endpoint || busy} onClick={testConnection}>Test connection and read table</button>
              <span role="status">{connection?.status || "Untested"}{connection?.checkedAt && ` · ${new Date(connection.checkedAt).toLocaleString()}`}</span>
            </div>
            <h3 className="font-semibold">Active firewall table entries</h3>
            {connection?.activeIPs?.length ? <ul className="max-h-52 list-inside list-disc overflow-auto">
              {connection.activeIPs.map(ip => <li key={ip}>{ip}</li>)}
            </ul> : <p>{connection?.activeIPs ? "The table is empty." : "Run a connection test to read the table."}</p>}
          </section>
        </div>

        <section className={panel}>
          <h2 className="mb-4 text-xl font-semibold">Recent response history</h2>
          {data.history.length === 0 ? <p>No firewall responses recorded.</p> :
            <div className="overflow-x-auto"><table className="w-full text-left text-sm">
              <thead className="text-slate-400"><tr>
                {["Time", "Incident", "Action", "IP", "Mode / actor", "Result", "Table verification", "Details"].map(label => <th className="p-2" key={label}>{label}</th>)}
              </tr></thead>
              <tbody>{data.history.map(action => <tr className="border-t border-white/10" key={action.id}>
                <td className="p-2">{new Date(action.details?.completedAt || action.createdAt).toLocaleString()}</td>
                <td className="p-2">{action.incidentId}</td>
                <td className="p-2">{action.action}</td>
                <td className="p-2">{action.target}</td>
                <td className="p-2">{action.details?.mode} / {action.details?.actor}</td>
                <td className="p-2">{action.status}</td>
                <td className="p-2">{action.details?.verification}</td>
                <td className="p-2">{[action.details?.reason, action.details?.error || action.details?.message].filter(Boolean).join(" · ")}</td>
              </tr>)}</tbody>
            </table></div>}
        </section>
      </>}
    </div>
  );
}
