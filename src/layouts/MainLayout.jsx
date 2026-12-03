import { useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import WorkspaceSelector from "../components/WorkspaceSelector";
import { AssignmentBell } from "../pages/AssignmentWorkspace";

const groups = [
  { title: "MONITOR", links: [["Overview", "/dashboard", "◫"], ["Alert Center", "/alerts", "◉"], ["Incidents", "/incidents", "▤"], ["Reports", "/reports", "▧"], ["My Assigned Incidents", "/my-incidents", "▣"]] },
  { title: "INTELLIGENCE", links: [["Threat Intelligence", "/threat-intel", "◎"], ["IOC Database", "/ioc", "◇"]] },
  { title: "RESPONSE & ADMIN", links: [["Playbooks", "/playbooks", "⚙"], ["Firewall Integrations", "/firewalls", "▦"], ["Log Sources", "/devices", "▣"], ["Users", "/users", "♙"]] }
];
const css = `
/* Unified enterprise SOC styling for existing functional pages */
.soc-main>div{min-width:0}
.soc-main h1{font-size:30px!important;color:#eaf3ff!important;margin:0 0 26px!important;line-height:1.25}
.soc-main h2{color:#e8f1fc}
.soc-main .bg-black\/40,.soc-main .bg-white\/10,.soc-main .bg-white\/5{background:#101b2b!important;backdrop-filter:none!important}
.soc-main .border-cyan-400\/30,.soc-main .border-white\/20,.soc-main .border-white\/10{border-color:#293c55!important}
.soc-main .rounded-2xl,.soc-main .rounded-xl{border-radius:12px!important}
.soc-main .shadow-xl{box-shadow:none!important}
.soc-main .text-cyan-400,.soc-main .text-cyan-300{color:#75d7e2!important}
.soc-main .text-gray-400,.soc-main .text-gray-300{color:#9eb0c7!important}
.soc-main input,.soc-main select,.soc-main textarea{background:#0b1626!important;color:#e8f1ff!important;border:1px solid #344760!important;border-radius:8px!important;min-height:42px}
.soc-main input:focus,.soc-main select:focus,.soc-main textarea:focus{outline:2px solid #3d9daa!important;outline-offset:1px}
.soc-main input::placeholder{color:#7287a3}
.soc-main button{cursor:pointer}
.soc-main table{border-collapse:collapse;min-width:720px;width:100%;font-size:13px}
.soc-main table th{background:#15243a;color:#9eb4cd;text-transform:uppercase;letter-spacing:.06em;font-size:11px;font-weight:750}
.soc-main table td{color:#d8e4f2}
.soc-main table tr{border-bottom:1px solid #29384e}
.soc-main table tbody tr:hover{background:#17273b}
.soc-main table th,.soc-main table td{padding:14px!important;text-align:left}
.soc-main .overflow-hidden:has(table){overflow-x:auto!important}
.soc-main .grid-cols-3{grid-template-columns:repeat(auto-fit,minmax(240px,1fr))!important}
.soc-main .grid-cols-2{grid-template-columns:repeat(auto-fit,minmax(300px,1fr))!important}
.soc-main .bg-red-500\/20{background:#40252f!important}
@media(max-width:650px){.soc-main h1{font-size:25px!important}.soc-main .grid-cols-2,.soc-main .grid-cols-3{grid-template-columns:1fr!important}}

.soc-shell{min-height:100vh;background:#080e19;color:#e8eef8;font-family:Inter,ui-sans-serif,system-ui,sans-serif;display:flex}
.soc-shell *{box-sizing:border-box}
.soc-sidebar{width:252px;flex:0 0 252px;background:#0d1625;border-right:1px solid #233148;min-height:100vh;display:flex;flex-direction:column;position:sticky;top:0;height:100vh;z-index:30}
.soc-brand{display:flex;gap:12px;align-items:center;padding:25px 22px;border-bottom:1px solid #233148}
.soc-brand-icon{display:grid;place-items:center;width:39px;height:39px;border:1px solid #28798b;background:#103447;color:#80e6e8;border-radius:10px;font-size:25px}
.soc-brand-name{font-size:13px;letter-spacing:.11em;font-weight:800}.soc-brand-sub{font-size:10px;color:#8296b1;margin-top:4px;letter-spacing:.08em}
.soc-menu{padding:21px 13px;flex:1;overflow:auto}.soc-group{margin-bottom:25px}.soc-group-title{font-size:10px;letter-spacing:.18em;color:#647b9b;font-weight:800;padding:0 13px;margin-bottom:10px}
.soc-nav-link{display:flex;align-items:center;gap:12px;padding:11px 13px;border-radius:8px;color:#9eafc8;text-decoration:none;font-size:13px;font-weight:550;margin-bottom:3px;border:1px solid transparent}
.soc-nav-link:hover{background:#17253a;color:#fff}.soc-nav-link.active{background:#123343;color:#86e1e8;border-color:#225365}
.soc-nav-icon{width:22px;font-size:19px;text-align:center}.soc-sidebar-foot{border-top:1px solid #233148;padding:18px 22px;color:#7489a4;font-size:11px}
.soc-main-wrap{min-width:0;flex:1}.soc-topbar{height:74px;border-bottom:1px solid #223047;background:#0c1523;display:flex;justify-content:space-between;align-items:center;padding:0 clamp(18px,3vw,42px);gap:15px}
.soc-topbar-title{font-weight:700;font-size:15px}.soc-topbar-sub{font-size:11px;color:#8295af;margin-top:5px}
.soc-topbar-right{display:flex;align-items:center;gap:17px}.soc-environment{font-size:11px;color:#85dbcd;border:1px solid #27554e;background:#14322e;padding:7px 11px;border-radius:99px}.soc-signout{background:#17263a;color:#d7e4f2;border:1px solid #33465e;border-radius:8px;padding:9px 13px;cursor:pointer;font-size:12px}.soc-signout:hover{background:#243b55}
.soc-main{padding:clamp(18px,3vw,42px);max-width:1800px;margin:0 auto;min-width:0}
.soc-main h1{font-size:clamp(25px,2.5vw,33px);letter-spacing:-.04em;font-weight:750;color:#f0f6ff}
.soc-main input,.soc-main select{color-scheme:dark}
.soc-mobile-toggle{display:none;background:#17263a;border:1px solid #33465e;border-radius:8px;color:#fff;padding:9px 12px}
@media(max-width:900px){.soc-sidebar{position:fixed;transform:translateX(-100%);transition:transform .2s}.soc-sidebar.open{transform:translateX(0)}.soc-mobile-toggle{display:block}.soc-topbar{height:66px}.soc-environment{display:none}.soc-main{padding:20px}}
.soc-shell{width:100%;max-width:100%;align-items:flex-start}
.soc-sidebar{flex-shrink:0;left:auto;right:auto}
.soc-main-wrap{width:0;flex:1 1 0;min-width:0;overflow:hidden}
.soc-topbar{height:auto;min-height:74px;flex-wrap:wrap;padding-top:12px;padding-bottom:12px}
.soc-topbar-right{flex-wrap:wrap;min-width:0;gap:10px}
.soc-topbar-right select{max-width:100%!important;min-width:0!important}
.soc-main{width:100%;min-width:0}
.soc-main>div{width:100%;min-width:0}
.soc-main section{min-width:0;max-width:100%}
.soc-menu{scrollbar-width:thin;scrollbar-color:#344760 transparent}
@media(max-width:1100px){
.soc-sidebar{position:fixed;left:0;top:0;width:min(280px,85vw);height:100dvh;transform:translateX(-105%);visibility:hidden;transition:transform .2s,visibility .2s}
.soc-sidebar.open{transform:translateX(0);visibility:visible}
.soc-mobile-toggle{display:block}
.soc-main-wrap{width:100%;flex:1 1 100%}
.soc-topbar{padding:12px 18px}
.soc-backdrop{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:29;border:0;width:100%;height:100%}
}
@media(min-width:1101px){.soc-backdrop{display:none}}
@media(max-width:600px){.soc-topbar-right{width:100%}.soc-main{padding:16px}.soc-topbar-right>label{max-width:100%;flex-wrap:wrap}}
`;
export default function MainLayout({ children }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [role, setRole] = useState(null);
  const restricted = { "/firewalls": ["ADMIN"], "/devices": ["ADMIN","ANALYST"], "/my-incidents": ["ADMIN","ANALYST"], "/playbooks": ["ADMIN","ANALYST"], "/users": ["ADMIN"], "/reports": ["ADMIN","ANALYST"] };
  const allowed = path => !restricted[path] || restricted[path].includes(role);
  const visibleGroups = groups.map(group => ({ ...group, links: group.links.filter(([,path]) => allowed(path)) })).filter(group => group.links.length);
  const location = useLocation();
  const navigate = useNavigate();
  const page = visibleGroups.flatMap(group => group.links).find(([,path]) => location.pathname === path || (path === "/incidents" && location.pathname.startsWith("/incidents/")));
  function signOut(){ localStorage.removeItem("token"); localStorage.removeItem("siem.workspaceId"); navigate("/login",{replace:true}); }
  return <div className="soc-shell">
    <style>{css}</style>
    {menuOpen && <button className="soc-backdrop" aria-label="Close navigation" onClick={()=>setMenuOpen(false)} />}
    <aside className={`soc-sidebar ${menuOpen ? "open" : ""}`}>
      <div className="soc-brand"><span className="soc-brand-icon">◇</span><div><div className="soc-brand-name">NEXUS SIEM</div><div className="soc-brand-sub">SECURITY OPERATIONS</div></div></div>
      <nav className="soc-menu" aria-label="Main navigation">{visibleGroups.map(group=><div className="soc-group" key={group.title}><div className="soc-group-title">{group.title}</div>{group.links.map(([name,path,icon])=><NavLink key={path} to={path} onClick={()=>setMenuOpen(false)} className={({isActive})=>`soc-nav-link ${isActive ? "active" : ""}`}><span className="soc-nav-icon" aria-hidden="true">{icon}</span>{name}</NavLink>)}</div>)}</nav>
      <div className="soc-sidebar-foot">SIEM Operations Console · v1.0</div>
    </aside>
    <div className="soc-main-wrap">
      <header className="soc-topbar"><div style={{display:"flex",alignItems:"center",gap:12}}><button className="soc-mobile-toggle" aria-label="Toggle navigation" onClick={()=>setMenuOpen(v=>!v)}>☰</button><div><div className="soc-topbar-title">{page?.[0] || "Investigation Workspace"}</div><div className="soc-topbar-sub">Security operations / {page?.[0] || "Investigation"}</div></div></div><div className="soc-topbar-right"><WorkspaceSelector onRoleChange={setRole} />{["ADMIN","ANALYST"].includes(role) && <AssignmentBell />}<button className="soc-signout" onClick={()=>navigate("/change-password")}>Password</button><span className="soc-environment">● {role || "SOC"} Workspace</span><button className="soc-signout" onClick={signOut}>Sign out ↗</button></div></header>
      <main className="soc-main">{!allowed(location.pathname) ? <p role="status">{role ? "Insufficient workspace permissions" : "Waiting for workspace permissions."}</p> : children}</main>
    </div>
  </div>;
}
