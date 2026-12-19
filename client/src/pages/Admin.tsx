import { useEffect, useState, type FormEvent } from "react";
import { ArrowLeft, CheckCircle2, ClipboardList, ImagePlus, LogIn, Megaphone, Settings2, Tag, Users } from "lucide-react";
import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";

const rows = [
  ["Membership plans", "Contact for Price", "Editable"],
  ["Student offers", "Awaiting owner content", "Editable"],
  ["WhatsApp number", "Not configured", "Needs owner input"],
  ["Opening hours", "Provisional schedule", "Editable"],
];

export default function Admin() {
  const auth = useAuth();
  const isAdmin = auth.user?.role === "admin";
  const snapshot = trpc.gym.adminSnapshot.useQuery(undefined, { enabled: isAdmin, retry: false });
  const approveMutation = trpc.gym.setFeedbackApproval.useMutation({ onSuccess: () => snapshot.refetch() });
  const [tab, setTab] = useState<"overview" | "feedback" | "enquiries">("overview");
  const [adminConfig, setAdminConfig] = useState<{ manusOAuth: boolean; passwordLogin: boolean; database: boolean } | null>(null);
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/config", { credentials: "include" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (!cancelled && data) {
          setAdminConfig({ manusOAuth: Boolean(data.manusOAuth), passwordLogin: Boolean(data.passwordLogin), database: Boolean(data.database) });
        }
      })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, []);

  const manusOAuthAvailable = adminConfig
    ? adminConfig.manusOAuth
    : Boolean(window.__MANUS_CONFIG__?.oauthPortalUrl && window.__MANUS_CONFIG__?.projectId);

  async function handlePasswordLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoggingIn(true);
    setLoginError(null);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: loginPassword }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) throw new Error(data.error || "Unable to log in.");
      setLoginPassword("");
      await auth.refresh();
    } catch (error) {
      setLoginError(error instanceof Error ? error.message : "Unable to log in.");
    } finally {
      setLoggingIn(false);
    }
  }

  const loginControls = !auth.isAuthenticated && (
    <>
      {manusOAuthAvailable && <button className="button button--red" onClick={startLogin}><LogIn size={17} /> Log in to manage</button>}
      {adminConfig?.passwordLogin && (
        <form className="form-card form-card--small" onSubmit={handlePasswordLogin} style={{ marginTop: 24 }}>
          <div className="form-title"><span>Admin password</span><small>Use the ADMIN_PASSWORD configured for this deployment.</small></div>
          <label>Password<input type="password" value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} required placeholder="Enter admin password" autoComplete="current-password" /></label>
          {loginError && <p className="admin-warning">{loginError}</p>}
          <button className="button button--red" type="submit" disabled={loggingIn}><LogIn size={17} /> {loggingIn ? "Checking..." : "Log in"}</button>
        </form>
      )}
      {adminConfig && !adminConfig.manusOAuth && !adminConfig.passwordLogin && (
        <p className="admin-warning">Admin login is not configured for this deployment yet. Set ADMIN_PASSWORD (or the Manus OAuth environment variables) in your Vercel project settings, then redeploy.</p>
      )}
    </>
  );

  return <div className="admin-shell"><header className="admin-header"><a href="/" className="back-link"><ArrowLeft size={16} /> Back to site</a><span className="admin-lock"><Settings2 size={16} /> Admin workspace</span></header><main className="admin-main"><div className="admin-hero"><p className="eyebrow">I GYMHOLIC 2.0 / Control room</p><h1>Keep the brand<br /><span>current.</span></h1><p>{manusOAuthAvailable ? "Secure admin functionality is wired to the project’s Manus OAuth foundation. Log in to manage plans, offers, enquiries, reviews, hours, gallery media, contact details and festival campaigns." : "Secure admin functionality is protected by your deployment login. Log in to manage plans, offers, enquiries, reviews, hours, gallery media, contact details and festival campaigns."}</p>{loginControls}{adminConfig && !adminConfig.database && <p className="admin-warning">Database is not connected yet. Set DATABASE_URL in your hosting environment and run the database migrations so enquiries, reviews and plans can be saved.</p>}{auth.isAuthenticated && !isAdmin && <p className="admin-warning">Signed in as {auth.user?.name ?? "a user"}. This account does not have admin access.</p>}{isAdmin && <div className="admin-tabs"><button className={tab === "overview" ? "filter filter--active" : "filter"} onClick={() => setTab("overview")}>Overview</button><button className={tab === "feedback" ? "filter filter--active" : "filter"} onClick={() => setTab("feedback")}>Feedback</button><button className={tab === "enquiries" ? "filter filter--active" : "filter"} onClick={() => setTab("enquiries")}>Enquiries</button></div>}</div>{isAdmin && snapshot.data ? <section className="admin-grid"><div className="admin-panel"><div className="panel-head"><h2>{tab === "overview" ? "Business settings" : tab === "feedback" ? "Feedback moderation" : "Customer enquiries"}</h2><span>Live data</span></div>{tab === "overview" && rows.map(([title, value, status]) => <div className="admin-row" key={title}><span>{title}</span><strong>{value}</strong><em>{status}</em></div>)}{tab === "feedback" && snapshot.data.feedback.map((item) => <div className="admin-row admin-row--review" key={item.id}><span><strong>{item.name}</strong><small>{item.rating}/5 · {item.message}</small></span><button className="filter filter--active" onClick={() => approveMutation.mutate({ id: item.id, approved: !Boolean(item.approved) })}>{item.approved ? "Approved" : "Approve"}</button></div>)}{tab === "enquiries" && snapshot.data.enquiries.map((item) => <div className="admin-row admin-row--review" key={item.id}><span><strong>{item.fullName}</strong><small>{item.phone} · {item.plan}</small></span><em>{item.email ?? "No email"}</em></div>)}{tab !== "overview" && !snapshot.data.feedback.length && tab === "feedback" && <p className="admin-empty">No feedback submitted yet.</p>}{tab !== "overview" && !snapshot.data.enquiries.length && tab === "enquiries" && <p className="admin-empty">No enquiries submitted yet.</p>}</div><div className="admin-panel admin-panel--cards"><div className="panel-head"><h2>Workflow</h2><span>Admin only</span></div><div className="admin-action"><Users size={20} /><div><strong>Enquiries</strong><p>{snapshot.data.enquiries.length} stored request(s)</p></div></div><div className="admin-action"><ClipboardList size={20} /><div><strong>Review moderation</strong><p>{snapshot.data.feedback.filter((item) => !item.approved).length} waiting for approval</p></div></div><div className="admin-action"><ImagePlus size={20} /><div><strong>Gallery manager</strong><p>Upload genuine gym photographs and videos.</p></div></div><div className="admin-action"><Tag size={20} /><div><strong>Offers + pricing</strong><p>{snapshot.data.plans.length} plan record(s) ready for editing.</p></div></div><div className="admin-action"><Megaphone size={20} /><div><strong>Campaigns</strong><p>Activate seasonal and festival banners.</p></div></div></div></section> : <section className="admin-grid"><div className="admin-panel"><div className="panel-head"><h2>Business settings</h2><span>Preview</span></div>{rows.map(([title, value, status]) => <div className="admin-row" key={title}><span>{title}</span><strong>{value}</strong><em>{status}</em></div>)}</div><div className="admin-panel admin-panel--cards"><div className="panel-head"><h2>What you can manage</h2><span>Admin only</span></div><div className="admin-action"><Users size={20} /><div><strong>Enquiries</strong><p>View membership and contact requests.</p></div></div><div className="admin-action"><ClipboardList size={20} /><div><strong>Review moderation</strong><p>Approve feedback before it goes public.</p></div></div><div className="admin-action"><ImagePlus size={20} /><div><strong>Gallery manager</strong><p>Upload genuine gym media.</p></div></div></div></section>}<div className="admin-note"><CheckCircle2 size={18} /><p>Safe defaults are active: no prices, WhatsApp number, credentials, testimonials or discounts are invented in the public site.</p></div></main></div>;
}
