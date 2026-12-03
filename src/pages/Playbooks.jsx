import { useEffect, useState } from "react";
import api from "../services/api";



const SEVERITIES = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];

const ACTIONS = ["BLOCK_IP", "ISOLATE_HOST", "DISABLE_ACCOUNT"];


export default function Playbooks(){

    const [playbooks, setPlaybooks] = useState([]);
    const [workspaceRole, setWorkspaceRole] = useState(null);
    const isAdmin = workspaceRole === "ADMIN";

    useEffect(() => {
        const controller = new AbortController();
        api.get("/auth/workspaces", { signal: controller.signal }).then(({ data }) => {
            const workspaceId = localStorage.getItem("siem.workspaceId");
            setWorkspaceRole(data.workspaces?.find(workspace => workspace.id === workspaceId)?.role || null);
        }).catch(() => {});
        return () => controller.abort();
    }, []);

    const [form, setForm] = useState({
        name: "",
        triggerType: "BRUTE_FORCE",
        severity: "HIGH",
        action: "ISOLATE_HOST"
    });

    const [error, setError] = useState("");


    useEffect(() => {

        fetchPlaybooks();

    }, []);


    const fetchPlaybooks = async () => {

        try {

            const res = await api.get("/playbooks");

            setPlaybooks(res.data.playbooks || []);

        } catch (err) {

            setError(err.response?.data?.message || "Playbook request failed.");

        }

    };


    const handleCreate = async (e) => {

        e.preventDefault();

        setError("");

        try {

            await api.post("/playbooks", form);

            setForm({
                name: "",
                triggerType: "BRUTE_FORCE",
                severity: "HIGH",
                action: "ISOLATE_HOST"
            });

            fetchPlaybooks();

        } catch (err) {

            setError(
                err.response?.data?.error || "Failed to create playbook"
            );

        }

    };


    const handleToggle = async (id) => {

        try {

            const res = await api.patch(`/playbooks/${id}/toggle`);

            setPlaybooks(prev =>
                prev.map(p => p.id === id ? res.data.playbook : p)
            );

        } catch (err) {

            console.log(err);

        }

    };


    const approve = async playbook => {
        try {
            const { data } = await api.put(`/playbooks/${playbook.id}`, {
                firewallApproved: !playbook.firewallApproved
            });
            setPlaybooks(previous => previous.map(item => item.id === playbook.id ? data.playbook : item));
        } catch (error) {
            setError(error.response?.data?.error || "Could not change firewall approval");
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

                Response Playbooks

            </h1>


            <p className="text-gray-400 mb-6">Configure detection-triggered response. Automatic blocking requires administrator approval and an enabled firewall integration. ISOLATE_HOST and DISABLE_ACCOUNT are simulated.</p>
            <form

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

                <div className="md:col-span-2">
                    <label className="text-sm text-gray-400">Playbook Name</label>
                    <input
                        required
                        placeholder="e.g. Block Brute Force Source IP"
                        value={form.name}
                        onChange={e => setForm({ ...form, name: e.target.value })}
                        className="w-full p-3 rounded-xl bg-white/10 border border-white/20 outline-none mt-1"
                    />
                </div>

                <div>
                    <label className="text-sm text-gray-400">Trigger Attack Type</label>
                    <input
                        required
                        placeholder="e.g. BRUTE_FORCE"
                        value={form.triggerType}
                        onChange={e => setForm({ ...form, triggerType: e.target.value.toUpperCase() })}
                        className="w-full p-3 rounded-xl bg-white/10 border border-white/20 outline-none mt-1"
                    />
                </div>

                <div>
                    <label className="text-sm text-gray-400">Severity</label>
                    <select
                        value={form.severity}
                        onChange={e => setForm({ ...form, severity: e.target.value })}
                        className="w-full p-3 rounded-xl bg-white/10 border border-white/20 outline-none mt-1"
                    >
                        {SEVERITIES.map(s => (
                            <option key={s} value={s}>{s}</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="text-sm text-gray-400">Action</label>
                    <select
                        value={form.action}
                        onChange={e => setForm({ ...form, action: e.target.value })}
                        className="w-full p-3 rounded-xl bg-white/10 border border-white/20 outline-none mt-1"
                    >
                        {ACTIONS.filter(action => isAdmin || action !== "BLOCK_IP").map(a => (
                            <option key={a} value={a}>{a}</option>
                        ))}
                    </select>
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
                    md:col-span-5
                    "
                >
                    + Create Playbook
                </button>

                {error && (
                    <p className="md:col-span-5 text-red-400 text-sm">{error}</p>
                )}

            </form>


            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {playbooks.length === 0 && (
                    <p className="text-gray-400">No playbooks configured yet.</p>
                )}

                {playbooks.map(playbook => (

                    <div

                        key={playbook.id}

                        

                        className="
                        bg-black/40
                        backdrop-blur-xl
                        border
                        border-cyan-400/30
                        rounded-2xl
                        p-6
                        shadow-xl
                        "
                    >

                        <div className="flex justify-between items-start">

                            <h2 className="text-xl font-bold text-white">
                                {playbook.name}
                            </h2>

                            <button
                                disabled={!isAdmin && ["BLOCK_IP", "UNBLOCK_IP"].includes(playbook.action)}
                                onClick={() => { if(window.confirm(`${playbook.enabled ? "Disable" : "Enable"} playbook ${playbook.name}?`)) handleToggle(playbook.id); }}
                                className={
                                    playbook.enabled
                                        ? "px-3 py-1 rounded-full text-xs font-bold bg-green-500/20 text-green-400 border border-green-400/40"
                                        : "px-3 py-1 rounded-full text-xs font-bold bg-gray-500/20 text-gray-400 border border-gray-400/40"
                                }
                            >
                                {playbook.enabled ? "ENABLED" : "DISABLED"}
                            </button>

                        </div>

                        <div className="mt-4 space-y-2 text-gray-300 text-sm">

                            <p><strong className="font-medium text-gray-400">Trigger:</strong> <span className="text-cyan-300">{playbook.triggerType}</span></p>

                            <p><strong className="font-medium text-gray-400">Severity:</strong> <span className="text-purple-300">{playbook.severity}</span></p>

                            <p><strong className="font-medium text-gray-400">Action:</strong> <span className="text-red-400 font-bold">{playbook.action}</span> <span className="text-xs text-gray-400">({playbook.action === "BLOCK_IP" ? playbook.firewallApproved ? "Approved" : "Approval required" : playbook.action === "UNBLOCK_IP" ? "Manual response only" : "Simulated action"})</span></p>

                            {isAdmin && playbook.action === "BLOCK_IP" && playbook.triggerType === "BRUTE_FORCE" && playbook.severity === "HIGH" && (
                                <button type="button" className="rounded border border-cyan-400/40 px-3 py-1 text-cyan-200"
                                    onClick={() => { if (window.confirm("Change automatic firewall approval for this playbook?")) approve(playbook); }}>
                                    {playbook.firewallApproved ? "Revoke firewall approval" : "Approve automatic blocking"}
                                </button>
                            )}

                        </div>

                    </div>

                ))}

            </div>

        </div>

    );

}
