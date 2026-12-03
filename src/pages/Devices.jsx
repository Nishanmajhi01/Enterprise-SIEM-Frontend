import { useEffect, useState } from "react";
import api from "../services/api";



const DEVICE_TYPES = ["WINDOWS", "LINUX", "FIREWALL", "SERVER", "ROUTER", "APPLICATION"];


export default function Devices(){

    const [devices, setDevices] = useState([]);
    const [isAdmin, setIsAdmin] = useState(false);

    const [form, setForm] = useState({
        name: "",
        hostname: "",
        type: "LINUX",
        ipAddress: "",
        location: ""
    });

    const [error, setError] = useState("");
    const [revealedKey, setRevealedKey] = useState(null);


    useEffect(() => {

        fetchDevices();
        api.get("/auth/workspaces").then(({data}) => {
            const workspaceId = localStorage.getItem("siem.workspaceId");
            const workspaces = Array.isArray(data?.workspaces) ? data.workspaces : [];
            setIsAdmin(workspaces.find(w => w.id === workspaceId)?.role === "ADMIN");
        }).catch(() => setIsAdmin(false));

    }, []);


    const fetchDevices = async () => {

        try {

            const res = await api.get("/devices");

            setDevices(res.data.devices || []);

        } catch (err) {

            setError(err.response?.data?.message || "Unable to load or update devices.");

        }

    };


    const handleCreate = async (e) => {

        e.preventDefault();
        if (!isAdmin) return;

        setError("");

        try {

            const res = await api.post("/devices", form);

            setRevealedKey({
                name: res.data.device.name,
                apiKey: res.data.apiKey
            });

            setForm({
                name: "",
                hostname: "",
                type: "LINUX",
                ipAddress: "",
                location: ""
            });

            fetchDevices();

        } catch (err) {

            setError(
                err.response?.data?.error || "Failed to register device"
            );

        }

    };


    const handleToggleStatus = async (device) => {

        if (!isAdmin) return;
        const nextStatus = device.status === "ACTIVE" ? "DISABLED" : "ACTIVE";

        try {

            const res = await api.patch(`/devices/${device.id}/status`, {
                status: nextStatus
            });

            setDevices(prev =>
                prev.map(d => d.id === device.id ? { ...d, ...res.data.device } : d)
            );

        } catch (err) {

            console.log(err);

        }

    };


    const handleRegenerate = async (id) => {
        if (!isAdmin) return;

        try {

            const res = await api.patch(`/devices/${id}/regenerate-key`);

            setRevealedKey({
                name: devices.find(d => d.id === id)?.name || "Device",
                apiKey: res.data.apiKey
            });

            fetchDevices();

        } catch (err) {

            console.log(err);

        }

    };


    return (

        <div>

            <h1 className="
            text-4xl
            font-bold
            mb-8
            text-cyan-400
            ">

                🖥 Log Source Devices

            </h1>


            <p className="text-gray-400 mb-6 text-sm max-w-2xl">
                Connect authorized computers, servers and network devices to your workspace. Administrators can register devices and configure collectors using a unique API key.
            </p>


            {isAdmin && (
                <section className="rounded-2xl border border-cyan-400/30 bg-black/40 p-6 mb-8 space-y-3">
                    <h2 className="text-xl font-bold text-cyan-300">Connect a Windows device</h2>
                    <p className="text-sm text-gray-300">Windows x64 agent (preview). Install only on computers you are authorized to monitor.</p>
                    <a href="https://github.com/Nishanmajhi01/Enterprise-SIEM-Platform/releases/download/agent-v0.1.0-preview/NexusSIEM-Windows-x64.zip" className="inline-block rounded-xl bg-cyan-500/80 px-4 py-3 font-bold text-black hover:bg-cyan-400">Download Windows Agent</a>
                    <ol className="list-decimal pl-5 space-y-2 text-sm text-gray-300">
                        <li>Register a Windows device below and securely copy its unique API key.</li>
                        <li>Download and extract the ZIP. Open PowerShell as Administrator in the extracted folder.</li>
                        <li>Run the installer with your SIEM HTTPS ingestion endpoint:</li>
                    </ol>
                    <pre className="overflow-x-auto rounded-lg bg-black/40 p-3 text-sm text-cyan-200">{'.\\Install.ps1 -IngestUrl https://YOUR-SIEM-HOST/api/ingest'}</pre>
                    <p className="text-sm text-gray-300">Replace YOUR-SIEM-HOST with the actual server hostname. Enter the device key when prompted. Check the device heartbeat after installation.</p>
                    <p className="text-xs text-yellow-300">Unsigned preview package. Validate the package before installation. HTTPS is required outside an isolated lab.</p>
                </section>
            )}

            {revealedKey && (

                <div className="
                bg-yellow-500/10
                border
                border-yellow-400/40
                rounded-2xl
                p-5
                mb-8
                ">

                    <p className="text-yellow-300 font-bold mb-1">
                        API key for {revealedKey.name} (copy it now — shown once)
                    </p>

                    <code className="text-sm break-all text-white">
                        {revealedKey.apiKey}
                    </code>

                    <button
                        onClick={() => setRevealedKey(null)}
                        className="block mt-3 text-xs text-gray-400 hover:text-white"
                    >
                        Dismiss
                    </button>

                </div>

            )}


            {isAdmin && <form

                onSubmit={handleCreate}

                

                className="
                bg-black/40
                backdrop-blur-xl
                border
                border-cyan-400/30
                rounded-2xl
                p-6
                shadow-xl
                mb-8
                grid
                grid-cols-1
                md:grid-cols-5
                gap-4
                items-end
                "
            >

                <div>
                    <label className="text-sm text-gray-400">Name</label>
                    <input
                        required
                        placeholder="e.g. Ubuntu Log Server"
                        value={form.name}
                        onChange={e => setForm({ ...form, name: e.target.value })}
                        className="w-full p-3 rounded-xl bg-white/10 border border-white/20 outline-none mt-1"
                    />
                </div>

                <div>
                    <label className="text-sm text-gray-400">Hostname</label>
                    <input
                        placeholder="e.g. ubuntu-target"
                        value={form.hostname}
                        onChange={e => setForm({ ...form, hostname: e.target.value })}
                        className="w-full p-3 rounded-xl bg-white/10 border border-white/20 outline-none mt-1"
                    />
                </div>

                <div>
                    <label className="text-sm text-gray-400">Type</label>
                    <select
                        value={form.type}
                        onChange={e => setForm({ ...form, type: e.target.value })}
                        className="w-full p-3 rounded-xl bg-white/10 border border-white/20 outline-none mt-1"
                    >
                        {DEVICE_TYPES.map(type => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="text-sm text-gray-400">IP Address</label>
                    <input
                        required
                        placeholder="e.g. 10.10.10.20"
                        value={form.ipAddress}
                        onChange={e => setForm({ ...form, ipAddress: e.target.value })}
                        className="w-full p-3 rounded-xl bg-white/10 border border-white/20 outline-none mt-1"
                    />
                </div>

                <button
                    type="submit"
                    className="
                    p-3
                    rounded-xl
                    bg-cyan-500/80
                    hover:bg-cyan-400
                    text-black
                    font-bold
                    transition
                    "
                >
                    + Register Device
                </button>

                {error && (
                    <p className="md:col-span-5 text-red-400 text-sm">{error}</p>
                )}

            </form>}


            <div className="
            bg-black/40
            backdrop-blur-xl
            border
            border-cyan-400/30
            rounded-2xl
            overflow-hidden
            shadow-xl
            ">

                <table className="w-full text-left">

                    <thead className="bg-white/5 text-gray-400 text-sm">
                        <tr>
                            <th className="p-4">Name</th>
                            <th className="p-4">Type</th>
                            <th className="p-4">IP Address</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Last Heartbeat</th>
                            <th className="p-4">Connectivity</th>
                            <th className="p-4"></th>
                        </tr>
                    </thead>

                    <tbody>

                        {devices.length === 0 && (
                            <tr>
                                <td colSpan={7} className="p-6 text-center text-gray-400">
                                    No devices registered yet
                                </td>
                            </tr>
                        )}

                        {devices.map(device => (
                            <tr key={device.id} className="border-t border-white/10">
                                <td className="p-4">{device.name}</td>
                                <td className="p-4 text-cyan-300">{device.type}</td>
                                <td className="p-4">{device.ipAddress}</td>
                                <td className="p-4">
                                    {isAdmin ? <button
                                        onClick={() => { if(window.confirm(`Change ingestion status for ${device.name}?`)) handleToggleStatus(device); }}
                                        className={
                                            device.status === "ACTIVE"
                                                ? "text-green-400"
                                                : "text-gray-500"
                                        }
                                    >
                                        {device.status}
                                    </button> : <span className={device.status === "ACTIVE" ? "text-green-400" : "text-gray-500"}>{device.status}</span>}
                                </td>
                                <td className="p-4 text-sm text-gray-400">
                                    {device.lastHeartbeat
                                        ? new Date(device.lastHeartbeat).toLocaleString()
                                        : "Never"}
                                </td>
                                <td className="p-4">{device.status === "DISABLED" ? "Disabled" : !device.lastHeartbeat ? "Never connected" : Date.now() - new Date(device.lastHeartbeat).getTime() <= 300000 ? "Recently seen" : "Stale heartbeat"}</td>
                                <td className="p-4">
                                    {isAdmin && <button
                                        onClick={() => { if(window.confirm(`Regenerate the API key for ${device.name}? The existing collector key will stop working until updated.`)) handleRegenerate(device.id); }}
                                        className="text-cyan-400 hover:text-cyan-300 text-sm"
                                    >
                                        Regenerate Key
                                    </button>}
                                </td>
                            </tr>
                        ))}

                    </tbody>

                </table>

            </div>

        </div>

    );

}
