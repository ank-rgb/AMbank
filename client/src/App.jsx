import { useState, useEffect, useCallback } from "react";

// ─── CONFIG ───────────────────────────────────────────────────────────────────
const API = "http://localhost:3000/api";

// ─── API HELPERS ─────────────────────────────────────────────────────────────
const api = {
  post: async (path, body, token) => {
    const res = await fetch(`${API}${path}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(body),
    });
    return res.json();
  },
  get: async (path, token) => {
    const res = await fetch(`${API}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
  },
};

// ─── ICONS ───────────────────────────────────────────────────────────────────
const Icon = {
  Bank: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-6 h-6">
      <path d="M3 21h18M3 10h18M5 6l7-3 7 3M4 10v11M20 10v11M8 10v11M12 10v11M16 10v11" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Send: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
      <path d="M22 2L11 13M22 2L15 22l-4-9-9-4 20-7z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  History: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
      <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Dashboard: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
      <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  User: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
      <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Logout: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
      <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  ArrowUp: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
      <path d="M5 10l7-7m0 0l7 7m-7-7v18" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  ArrowDown: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
      <path d="M19 14l-7 7m0 0l-7-7m7 7V3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Eye: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
      <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  EyeOff: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-5 h-5">
      <path d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Copy: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4">
      <path d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Check: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
      <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
  Refresh: () => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-4 h-4">
      <path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  ),
};

// ─── TOAST ────────────────────────────────────────────────────────────────────
function Toast({ toasts, removeToast }) {
  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2" style={{ maxWidth: 360 }}>
      {toasts.map((t) => (
        <div key={t.id} onClick={() => removeToast(t.id)}
          className="flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl cursor-pointer text-sm font-medium"
          style={{
            animation: "slideIn 0.3s ease-out",
            backdropFilter: "blur(12px)",
            background: t.type === "success" ? "rgba(16,185,129,0.92)" : t.type === "error" ? "rgba(239,68,68,0.92)" : "rgba(51,65,85,0.95)",
            border: `1px solid ${t.type === "success" ? "rgba(52,211,153,0.4)" : t.type === "error" ? "rgba(248,113,113,0.4)" : "rgba(100,116,139,0.4)"}`,
            color: "white"
          }}>
          <span style={{ fontSize: 16 }}>{t.type === "success" ? "✓" : t.type === "error" ? "✕" : "ℹ"}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

// ─── BG EFFECTS ──────────────────────────────────────────────────────────────
function BgEffects() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      <div style={{ position: "absolute", top: "-20%", left: "-10%", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle, rgba(29,78,216,0.1), transparent)" }} />
      <div style={{ position: "absolute", bottom: "-20%", right: "-10%", width: 500, height: 500, borderRadius: "50%", background: "radial-gradient(circle, rgba(14,165,233,0.08), transparent)" }} />
      <div className="absolute inset-0" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.012) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.012) 1px,transparent 1px)", backgroundSize: "60px 60px" }} />
    </div>
  );
}

// ─── AUTH PAGE ────────────────────────────────────────────────────────────────
function AuthPage({ onLogin, addToast }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ email: "", password: "", name: "" });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [registered, setRegistered] = useState(false);

  const handle = async () => {
    if (!form.email || !form.password || (mode === "register" && !form.name)) {
      addToast("Please fill all fields", "error"); return;
    }
    setLoading(true);
    try {
      const data = await api.post(
        mode === "login" ? "/auth/login" : "/auth/register",
        mode === "login"
          ? { email: form.email, password: form.password }
          : { email: form.email, password: form.password, name: form.name }
      );

      if (data.success) {
        if (mode === "register") {
          // ── Just registered — show success banner, switch to login tab ──
          setRegistered(true);
          setMode("login");
          setForm({ email: form.email, password: "", name: "" });
          addToast("You are registered to AMbank! Please login.", "success");
        } else {
          // ── Logged in — go to app ─────────────────────────────────────
          addToast("Welcome back!", "success");
          onLogin(data.token, data.user);
        }
      } else {
        addToast(data.message || "Something went wrong", "error");
      }
    } catch {
      addToast("Cannot connect to server. Is your backend running?", "error");
    }
    setLoading(false);
  };

  const inputStyle = {
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.08)",
    color: "white", outline: "none", width: "100%",
    padding: "12px 16px", borderRadius: 12, fontSize: 14,
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ background: "#050d1a", fontFamily: "'DM Sans', sans-serif" }}>
      <BgEffects />
      <div className="w-full max-w-md relative z-10">

        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 text-white"
            style={{ background: "linear-gradient(135deg,#1d4ed8,#0ea5e9)", boxShadow: "0 0 40px rgba(29,78,216,0.4)" }}>
            <Icon.Bank />
          </div>
          <h1 className="text-3xl font-bold text-white" style={{ letterSpacing: "-0.02em" }}>
            AM<span style={{ color: "#38bdf8" }}>bank</span>
          </h1>
          <p className="text-sm mt-1" style={{ color: "#64748b" }}>Secure Digital Banking</p>
        </div>

        {/* Registration success banner */}
        {registered && (
          <div className="mb-5 px-5 py-4 rounded-2xl"
            style={{ background: "rgba(16,185,129,0.08)", border: "1px solid rgba(52,211,153,0.3)" }}>
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: "rgba(52,211,153,0.2)", color: "#34d399" }}>
                <Icon.Check />
              </div>
              <div>
                <p className="text-sm font-bold" style={{ color: "#34d399" }}>
                  You are registered to AMbank! 🎉
                </p>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: "#64748b" }}>
                  Your user account has been created. Please login to continue and set up your bank account separately.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Card */}
        <div className="rounded-2xl p-8"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 25px 60px rgba(0,0,0,0.5)" }}>

          {/* Tabs */}
          <div className="flex rounded-xl p-1 mb-8" style={{ background: "rgba(255,255,255,0.05)" }}>
            {["login", "register"].map((m) => (
              <button key={m} onClick={() => { setMode(m); setRegistered(false); }}
                className="flex-1 py-2.5 rounded-lg text-sm font-semibold capitalize transition-all"
                style={mode === m
                  ? { background: "linear-gradient(135deg,#1d4ed8,#0284c7)", color: "white" }
                  : { color: "#94a3b8" }}>
                {m}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "#64748b" }}>Full Name</label>
                <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                  placeholder="John Doe" onKeyDown={e => e.key === "Enter" && handle()} style={inputStyle}
                  onFocus={e => (e.target.style.borderColor = "#3b82f6")}
                  onBlur={e => (e.target.style.borderColor = "rgba(255,255,255,0.08)")} />
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "#64748b" }}>Email</label>
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com" onKeyDown={e => e.key === "Enter" && handle()} style={inputStyle}
                onFocus={e => (e.target.style.borderColor = "#3b82f6")}
                onBlur={e => (e.target.style.borderColor = "rgba(255,255,255,0.08)")} />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "#64748b" }}>Password</label>
              <div className="relative">
                <input type={showPass ? "text" : "password"} value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••" onKeyDown={e => e.key === "Enter" && handle()}
                  style={{ ...inputStyle, paddingRight: 44 }}
                  onFocus={e => (e.target.style.borderColor = "#3b82f6")}
                  onBlur={e => (e.target.style.borderColor = "rgba(255,255,255,0.08)")} />
                <button onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  style={{ color: "#64748b" }}>
                  {showPass ? <Icon.EyeOff /> : <Icon.Eye />}
                </button>
              </div>
            </div>
          </div>

          <button onClick={handle} disabled={loading}
            className="w-full mt-6 py-3.5 rounded-xl font-bold text-white text-sm transition-all"
            style={{ background: loading ? "#1e3a5f" : "linear-gradient(135deg,#1d4ed8,#0284c7)", boxShadow: "0 4px 20px rgba(29,78,216,0.35)", opacity: loading ? 0.7 : 1 }}>
            {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Register"}
          </button>

          {/* Note under register */}
          {mode === "register" && (
            <p className="text-center text-xs mt-4" style={{ color: "#334155" }}>
              Registration creates your user account only. Bank account setup is done after login.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── ACCOUNT SETUP PAGE ───────────────────────────────────────────────────────
// Shows when user is logged in but has no bank account yet
function AccountSetupPage({ token, user, onAccountCreated, onLogout, addToast }) {
  const [loading, setLoading] = useState(false);

  const createAccount = async () => {
    setLoading(true);
    try {
      const data = await api.post("/account/", {}, token);
      if (data.success) {
        addToast("Bank account created successfully! 🎉", "success");
        onAccountCreated();
      } else {
        addToast(data.message || "Failed to create account", "error");
      }
    } catch {
      addToast("Server error. Try again.", "error");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ background: "#050d1a", fontFamily: "'DM Sans', sans-serif" }}>
      <BgEffects />
      <div className="w-full max-w-md relative z-10">

        {/* Logo */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-4 text-white"
            style={{ background: "linear-gradient(135deg,#1d4ed8,#0ea5e9)", boxShadow: "0 0 40px rgba(29,78,216,0.4)" }}>
            <Icon.Bank />
          </div>
          <h1 className="text-3xl font-bold text-white" style={{ letterSpacing: "-0.02em" }}>
            AM<span style={{ color: "#38bdf8" }}>bank</span>
          </h1>
        </div>

        <div className="rounded-2xl p-8"
          style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 25px 60px rgba(0,0,0,0.5)" }}>

          {/* Welcome */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-white mx-auto mb-4"
              style={{ background: "linear-gradient(135deg,#1d4ed8,#0ea5e9)" }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <h2 className="text-xl font-bold text-white">Welcome, {user?.name?.split(" ")[0]}!</h2>
            <p className="text-sm mt-2" style={{ color: "#64748b" }}>
              You're logged in but don't have a bank account yet.
            </p>
          </div>

          {/* Info */}
          <div className="rounded-xl p-5 mb-6"
            style={{ background: "rgba(29,78,216,0.1)", border: "1px solid rgba(59,130,246,0.2)" }}>
            <div className="flex items-start gap-3">
              <span style={{ fontSize: 22 }}>🏦</span>
              <div>
                <p className="text-sm font-semibold text-white mb-1">Create Your Bank Account</p>
                <p className="text-xs leading-relaxed" style={{ color: "#64748b" }}>
                  This is a separate step from registration. Your bank account lets you send and receive money, and track your balance.
                </p>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="space-y-3 mb-8">
            {[
              ["💸", "Send money to any AMbank account"],
              ["📥", "Receive money from others"],
              ["📊", "Full transaction history"],
              ["🔒", "Ledger-based secure balance"],
            ].map(([icon, text]) => (
              <div key={text} className="flex items-center gap-3">
                <span>{icon}</span>
                <span className="text-sm" style={{ color: "#94a3b8" }}>{text}</span>
              </div>
            ))}
          </div>

          <button onClick={createAccount} disabled={loading}
            className="w-full py-4 rounded-xl font-bold text-white text-sm flex items-center justify-center gap-2 transition-all"
            style={{ background: loading ? "#1e3a5f" : "linear-gradient(135deg,#1d4ed8,#0284c7)", boxShadow: "0 4px 20px rgba(29,78,216,0.3)", opacity: loading ? 0.7 : 1 }}>
            {loading ? "Creating..." : "🏦 Create My Bank Account"}
          </button>

          <button onClick={onLogout}
            className="w-full mt-3 py-3 rounded-xl text-sm font-medium"
            style={{ color: "#475569" }}>
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── LAYOUT ───────────────────────────────────────────────────────────────────
function Layout({ children, page, setPage, user, onLogout }) {
  const nav = [
    { id: "dashboard", label: "Dashboard", Icon: Icon.Dashboard },
    { id: "send",      label: "Send Money", Icon: Icon.Send },
    { id: "history",   label: "History",    Icon: Icon.History },
    { id: "profile",   label: "Profile",    Icon: Icon.User },
  ];

  return (
    <div className="min-h-screen flex" style={{ background: "#050d1a", fontFamily: "'DM Sans', sans-serif" }}>
      <aside className="w-64 flex-shrink-0 flex flex-col"
        style={{ background: "rgba(255,255,255,0.02)", borderRight: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="p-6" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
              style={{ background: "linear-gradient(135deg,#1d4ed8,#0ea5e9)" }}>
              <Icon.Bank />
            </div>
            <div>
              <div className="font-bold text-lg text-white">AM<span style={{ color: "#38bdf8" }}>bank</span></div>
              <div className="text-xs" style={{ color: "#475569" }}>Digital Banking</div>
            </div>
          </div>
        </div>

        <div className="px-4 py-4">
          <div className="flex items-center gap-3 px-3 py-3 rounded-xl" style={{ background: "rgba(255,255,255,0.04)" }}>
            <div className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
              style={{ background: "linear-gradient(135deg,#1d4ed8,#0ea5e9)" }}>
              {user?.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div className="min-w-0">
              <div className="text-white text-sm font-semibold truncate">{user?.name || "User"}</div>
              <div className="text-xs truncate" style={{ color: "#475569" }}>{user?.email}</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          {nav.map(({ id, label, Icon: Ic }) => (
            <button key={id} onClick={() => setPage(id)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all"
              style={page === id
                ? { background: "rgba(29,78,216,0.25)", border: "1px solid rgba(59,130,246,0.35)", color: "white" }
                : { color: "#64748b", border: "1px solid transparent" }}
              onMouseEnter={e => page !== id && (e.currentTarget.style.color = "white")}
              onMouseLeave={e => page !== id && (e.currentTarget.style.color = "#64748b")}>
              <Ic />
              {label}
              {page === id && <div className="ml-auto w-1.5 h-1.5 rounded-full" style={{ background: "#60a5fa" }} />}
            </button>
          ))}
        </nav>

        <div className="p-4" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
          <button onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all"
            style={{ color: "#64748b" }}
            onMouseEnter={e => { e.currentTarget.style.color = "#f87171"; e.currentTarget.style.background = "rgba(239,68,68,0.08)"; }}
            onMouseLeave={e => { e.currentTarget.style.color = "#64748b"; e.currentTarget.style.background = "transparent"; }}>
            <Icon.Logout /> Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const fmt = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(n || 0);
const statusColor = { completed: "#34d399", pending: "#fbbf24", processing: "#60a5fa", failed: "#f87171", reversed: "#a78bfa" };
const statusBg    = { completed: "rgba(52,211,153,0.1)", pending: "rgba(251,191,36,0.1)", processing: "rgba(96,165,250,0.1)", failed: "rgba(248,113,113,0.1)", reversed: "rgba(167,139,250,0.1)" };

// ─── TX ROW ───────────────────────────────────────────────────────────────────
function TxRow({ tx, accountId }) {
  const isDebit = String(tx.fromAccount) === String(accountId) || String(tx.fromAccount?._id) === String(accountId);
  return (
    <div className="flex items-center gap-4 px-6 py-4 transition-colors"
      style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}
      onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.02)")}
      onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
      <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0"
        style={{ background: isDebit ? "rgba(248,113,113,0.12)" : "rgba(52,211,153,0.12)", color: isDebit ? "#f87171" : "#34d399" }}>
        {isDebit ? <Icon.ArrowUp /> : <Icon.ArrowDown />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-white">{isDebit ? "Money Sent" : "Money Received"}</div>
        <div className="text-xs font-mono mt-0.5" style={{ color: "#475569" }}>
          {new Date(tx.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
        </div>
      </div>
      <div className="text-right">
        <div className="font-bold text-sm" style={{ color: isDebit ? "#f87171" : "#34d399" }}>
          {isDebit ? "−" : "+"}{fmt(tx.amount)}
        </div>
        <span className="text-xs px-2 py-0.5 rounded-full font-medium capitalize mt-1 inline-block"
          style={{ color: statusColor[tx.status] || "#94a3b8", background: statusBg[tx.status] || "rgba(148,163,184,0.1)" }}>
          {tx.status}
        </span>
      </div>
    </div>
  );
}

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function Dashboard({ token, user, setPage, addToast }) {
  const [account, setAccount] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [balanceVisible, setBalanceVisible] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [accData, txData] = await Promise.all([
          api.get("/account/me", token),
          api.get("/transactions/me", token),
        ]);
        if (accData.success) setAccount(accData.account);
        if (txData.success) setTransactions(txData.transactions || []);
      } catch { addToast("Failed to load data", "error"); }
      setLoading(false);
    };
    load();
  }, [token]);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white">Good day, {user?.name?.split(" ")[0]} 👋</h2>
        <p className="text-sm mt-1" style={{ color: "#64748b" }}>Here's your financial overview</p>
      </div>

      {/* Balance hero */}
      <div className="rounded-2xl p-8 mb-6 relative overflow-hidden"
        style={{ background: "linear-gradient(135deg,#1d4ed8 0%,#0284c7 55%,#0ea5e9 100%)", boxShadow: "0 20px 60px rgba(29,78,216,0.3)" }}>
        <div className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-10 -translate-y-1/2 translate-x-1/4"
          style={{ background: "radial-gradient(circle,white,transparent)" }} />
        <div className="relative z-10">
          <div className="flex items-start justify-between mb-6">
            <div>
              <div className="text-sm font-medium mb-2" style={{ color: "rgba(186,230,253,0.85)" }}>Total Balance</div>
              <div className="flex items-center gap-3">
                <div className="text-4xl font-bold text-white">
                  {loading ? "Loading..." : balanceVisible ? fmt(account?.balance) : "₹ ••••••"}
                </div>
                <button onClick={() => setBalanceVisible(!balanceVisible)} style={{ color: "rgba(186,230,253,0.7)" }}>
                  {balanceVisible ? <Icon.EyeOff /> : <Icon.Eye />}
                </button>
              </div>
              <div className="text-xs mt-2" style={{ color: "rgba(186,230,253,0.6)" }}>{account?.currency || "INR"} Account</div>
            </div>
            <div className="text-right">
              <div className="text-xs mb-1" style={{ color: "rgba(186,230,253,0.6)" }}>Account ID</div>
              <div className="text-xs font-mono" style={{ color: "rgba(255,255,255,0.7)" }}>...{account?._id?.slice(-8).toUpperCase() || "--------"}</div>
              <div className="mt-2">
                <span className="text-xs px-2.5 py-1 rounded-full font-semibold" style={{ background: "rgba(255,255,255,0.15)", color: "white" }}>
                  {account?.status || "—"}
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <button onClick={() => setPage("send")}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all"
              style={{ background: "rgba(255,255,255,0.92)", color: "#1e40af" }}
              onMouseEnter={e => (e.currentTarget.style.transform = "translateY(-1px)")}
              onMouseLeave={e => (e.currentTarget.style.transform = "translateY(0)")}>
              <Icon.Send /> Send Money
            </button>
            <button onClick={() => setPage("history")}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all"
              style={{ border: "1px solid rgba(255,255,255,0.3)" }}
              onMouseEnter={e => (e.currentTarget.style.background = "rgba(255,255,255,0.1)")}
              onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
              <Icon.History /> History
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          { label: "Status",       value: account?.status || "—",    sub: account?.status === "active" ? "● Active" : "● Inactive", subColor: account?.status === "active" ? "#34d399" : "#f87171" },
          { label: "Currency",     value: account?.currency || "INR", sub: "Account currency", subColor: "#94a3b8" },
          { label: "Transactions", value: transactions.length,        sub: "Total recorded",   subColor: "#94a3b8" },
        ].map(({ label, value, sub, subColor }) => (
          <div key={label} className="rounded-2xl p-5" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <div className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: "#475569" }}>{label}</div>
            <div className="text-xl font-bold text-white capitalize mb-1">{value}</div>
            <div className="text-xs" style={{ color: subColor }}>{sub}</div>
          </div>
        ))}
      </div>

      {/* Recent transactions */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <h3 className="text-white font-semibold">Recent Transactions</h3>
          <button onClick={() => setPage("history")} className="text-sm" style={{ color: "#60a5fa" }}>View all →</button>
        </div>
        {loading ? (
          <div className="p-10 text-center" style={{ color: "#475569" }}>Loading...</div>
        ) : transactions.length === 0 ? (
          <div className="p-10 text-center" style={{ color: "#475569" }}>No transactions yet</div>
        ) : (
          transactions.slice(0, 5).map((tx, i) => <TxRow key={i} tx={tx} accountId={account?._id} />)
        )}
      </div>
    </div>
  );
}

// ─── SEND MONEY ───────────────────────────────────────────────────────────────
function SendMoney({ token, addToast }) {
  const [form, setForm] = useState({ toAccount: "", amount: "" });
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID());
  const [loading, setLoading] = useState(false);
  const [account, setAccount] = useState(null);
  const [result, setResult] = useState(null);

  useEffect(() => {
    api.get("/account/me", token).then(d => { if (d.success) setAccount(d.account); });
  }, [token]);

  const submit = async () => {
    if (!form.toAccount.trim()) { addToast("Enter recipient account ID", "error"); return; }
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) { addToast("Enter a valid amount", "error"); return; }
    if (String(form.toAccount.trim()) === String(account?._id)) { addToast("Cannot send to your own account", "error"); return; }

    setLoading(true); setResult(null);
    try {
      const data = await api.post("/transactions/", {
        fromAccount: account._id,
        toAccount: form.toAccount.trim(),
        amount: Number(form.amount),
        idempotencyKey,
      }, token);

      setResult({ ...data, isSuccess: data.success && data.message?.toLowerCase().includes("created") });

      if (data.success && data.message?.toLowerCase().includes("created")) {
        addToast("Transaction initiated!", "success");
        setForm({ toAccount: "", amount: "" });
        setIdempotencyKey(crypto.randomUUID());
        api.get("/account/me", token).then(d => { if (d.success) setAccount(d.account); });
      } else {
        addToast(data.message || "Could not process transaction", "error");
      }
    } catch { addToast("Server error", "error"); }
    setLoading(false);
  };

  const inputStyle = {
    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)",
    color: "white", outline: "none", width: "100%", padding: "14px 16px", borderRadius: 12, fontSize: 14,
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white">Send Money</h2>
        <p className="text-sm mt-1" style={{ color: "#64748b" }}>Transfer funds instantly</p>
      </div>

      {account && (
        <div className="flex items-center gap-3 px-5 py-4 rounded-2xl mb-6"
          style={{ background: "rgba(29,78,216,0.1)", border: "1px solid rgba(59,130,246,0.25)" }}>
          <div className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="text-sm" style={{ color: "#94a3b8" }}>Available balance:</span>
          <span className="text-white font-bold">{fmt(account.balance)}</span>
          <span className="ml-auto text-xs font-mono" style={{ color: "#475569" }}>ID: {account._id?.slice(-8).toUpperCase()}</span>
        </div>
      )}

      <div className="rounded-2xl p-8 space-y-5" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "#64748b" }}>Recipient Account ID</label>
          <input value={form.toAccount} onChange={e => setForm({ ...form, toAccount: e.target.value })}
            placeholder="Paste recipient's account ID..."
            style={{ ...inputStyle, fontFamily: "monospace" }}
            onFocus={e => (e.target.style.borderColor = "#3b82f6")}
            onBlur={e => (e.target.style.borderColor = "rgba(255,255,255,0.08)")} />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "#64748b" }}>Amount (₹)</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold" style={{ color: "#64748b" }}>₹</span>
            <input type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}
              placeholder="0.00" min="1" style={{ ...inputStyle, paddingLeft: 32 }}
              onFocus={e => (e.target.style.borderColor = "#3b82f6")}
              onBlur={e => (e.target.style.borderColor = "rgba(255,255,255,0.08)")} />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: "#64748b" }}>
            Idempotency Key <span className="normal-case font-normal" style={{ color: "#334155" }}>(prevents duplicate transactions)</span>
          </label>
          <div className="flex gap-2">
            <input value={idempotencyKey} readOnly
              style={{ ...inputStyle, fontFamily: "monospace", fontSize: 11, color: "#475569", flex: 1, cursor: "default" }} />
            <button onClick={() => setIdempotencyKey(crypto.randomUUID())}
              className="flex items-center gap-2 px-4 rounded-xl text-sm font-medium"
              style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", color: "#64748b", whiteSpace: "nowrap" }}
              onMouseEnter={e => (e.currentTarget.style.color = "white")}
              onMouseLeave={e => (e.currentTarget.style.color = "#64748b")}>
              <Icon.Refresh /> New Key
            </button>
          </div>
        </div>

        <button onClick={submit} disabled={loading || !account}
          className="w-full py-4 rounded-xl font-bold text-white text-sm flex items-center justify-center gap-2 transition-all"
          style={{ background: (loading || !account) ? "#1e3a5f" : "linear-gradient(135deg,#1d4ed8,#0284c7)", opacity: (loading || !account) ? 0.6 : 1 }}>
          {loading ? "Processing..." : <><Icon.Send /> Send Money</>}
        </button>
      </div>

      {result && (
        <div className="mt-6 rounded-2xl p-6"
          style={{ background: result.isSuccess ? "rgba(16,185,129,0.08)" : "rgba(239,68,68,0.08)", border: `1px solid ${result.isSuccess ? "rgba(52,211,153,0.3)" : "rgba(248,113,113,0.3)"}` }}>
          <div className="flex items-center gap-3 mb-3">
            <span className="font-semibold" style={{ color: result.isSuccess ? "#34d399" : "#f87171" }}>
              {result.isSuccess ? "✓ Transaction Submitted" : "✕ Transaction Blocked"}
            </span>
          </div>
          <p className="text-sm" style={{ color: "#94a3b8" }}>{result.message}</p>
          {result.transaction && (
            <div className="space-y-2 text-sm pt-3 mt-3" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
              <div className="flex justify-between"><span style={{ color: "#64748b" }}>Status</span><span className="text-white capitalize">{result.transaction.status}</span></div>
              <div className="flex justify-between"><span style={{ color: "#64748b" }}>Amount</span><span className="text-white">{fmt(result.transaction.amount)}</span></div>
              <div className="flex justify-between"><span style={{ color: "#64748b" }}>TX ID</span><span className="font-mono text-xs" style={{ color: "#94a3b8" }}>{result.transaction._id}</span></div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ─── HISTORY ─────────────────────────────────────────────────────────────────
function History({ token, addToast }) {
  const [txs, setTxs] = useState([]);
  const [accountId, setAccountId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const data = await api.get("/transactions/me", token);
        if (data.success) { setTxs(data.transactions || []); setAccountId(data.accountId); }
        else addToast(data.message || "Failed to load", "error");
      } catch { addToast("Failed to load", "error"); }
      setLoading(false);
    };
    load();
  }, [token]);

  const filtered = filter === "all" ? txs : txs.filter(tx => {
    const isDebit = String(tx.fromAccount) === String(accountId);
    return filter === "sent" ? isDebit : !isDebit;
  });

  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white">Transaction History</h2>
        <p className="text-sm mt-1" style={{ color: "#64748b" }}>{txs.length} total transactions</p>
      </div>
      <div className="flex gap-2 mb-6">
        {["all", "sent", "received"].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className="px-5 py-2 rounded-xl text-sm font-medium capitalize transition-all"
            style={filter === f
              ? { background: "linear-gradient(135deg,#1d4ed8,#0284c7)", color: "white" }
              : { background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", color: "#64748b" }}>
            {f}
          </button>
        ))}
      </div>
      <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}>
        {loading ? (
          <div className="p-12 text-center" style={{ color: "#475569" }}>Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center" style={{ color: "#475569" }}>No {filter === "all" ? "" : filter} transactions found</div>
        ) : (
          filtered.map((tx, i) => <TxRow key={i} tx={tx} accountId={accountId} />)
        )}
      </div>
    </div>
  );
}

// ─── PROFILE ──────────────────────────────────────────────────────────────────
function Profile({ token, user, onLogout, addToast }) {
  const [account, setAccount] = useState(null);
  const [copiedField, setCopiedField] = useState(null);

  useEffect(() => {
    api.get("/account/me", token).then(d => { if (d.success) setAccount(d.account); });
  }, [token]);

  const copy = (value, field) => {
    navigator.clipboard.writeText(value);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
    addToast("Copied to clipboard!", "success");
  };

  const Row = ({ label, value, mono, field }) => (
    <div className="flex items-center justify-between py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
      <span className="text-sm" style={{ color: "#64748b" }}>{label}</span>
      <div className="flex items-center gap-2">
        <span className={`text-sm font-medium text-white ${mono ? "font-mono text-xs" : ""}`}>{value || "—"}</span>
        {field && value && (
          <button onClick={() => copy(value, field)} style={{ color: copiedField === field ? "#34d399" : "#475569" }}>
            {copiedField === field ? <Icon.Check /> : <Icon.Copy />}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white">Profile</h2>
        <p className="text-sm mt-1" style={{ color: "#64748b" }}>Your account details</p>
      </div>

      <div className="rounded-2xl p-8 mb-6 text-center"
        style={{ background: "linear-gradient(135deg,rgba(29,78,216,0.12),rgba(14,165,233,0.12))", border: "1px solid rgba(59,130,246,0.18)" }}>
        <div className="w-20 h-20 rounded-full flex items-center justify-center text-3xl font-bold text-white mx-auto mb-4"
          style={{ background: "linear-gradient(135deg,#1d4ed8,#0ea5e9)", boxShadow: "0 0 40px rgba(29,78,216,0.4)" }}>
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div className="text-2xl font-bold text-white">{user?.name}</div>
        <div className="text-sm mt-1" style={{ color: "#64748b" }}>{user?.email}</div>
        <div className="inline-flex items-center gap-2 mt-3 px-4 py-1.5 rounded-full text-xs font-semibold"
          style={{ background: "rgba(52,211,153,0.12)", color: "#34d399", border: "1px solid rgba(52,211,153,0.25)" }}>
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> {account?.status || "Active"} Account
        </div>
      </div>

      <div className="rounded-2xl p-6 mb-4" style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <h3 className="text-white font-semibold mb-4">Account Details</h3>
        <Row label="Name"        value={user?.name} />
        <Row label="Email"       value={user?.email} />
        <Row label="User ID"     value={user?._id}    mono field="userId" />
        <Row label="Account ID"  value={account?._id} mono field="accountId" />
        <Row label="Balance"     value={fmt(account?.balance)} />
        <Row label="Currency"    value={account?.currency} />
        <Row label="Status"      value={account?.status} />
        <div className="flex items-center justify-between py-4">
          <span className="text-sm" style={{ color: "#64748b" }}>Member Since</span>
          <span className="text-sm font-medium text-white">
            {account?.createdAt ? new Date(account.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "—"}
          </span>
        </div>
      </div>

      <button onClick={onLogout}
        className="w-full py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all"
        style={{ color: "#f87171", border: "1px solid rgba(239,68,68,0.25)" }}
        onMouseEnter={e => (e.currentTarget.style.background = "rgba(239,68,68,0.08)")}
        onMouseLeave={e => (e.currentTarget.style.background = "transparent")}>
        <Icon.Logout /> Sign Out
      </button>
    </div>
  );
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  const [auth, setAuth] = useState(() => {
    try {
      const t = sessionStorage.getItem("ambank_token");
      const u = sessionStorage.getItem("ambank_user");
      return t ? { token: t, user: JSON.parse(u) } : null;
    } catch { return null; }
  });
  const [page, setPage] = useState("dashboard");
  const [hasAccount, setHasAccount] = useState(null); // null=checking, true, false
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  }, []);

  const removeToast = (id) => setToasts(t => t.filter(x => x.id !== id));

  // Check if logged-in user has a bank account
  useEffect(() => {
    if (!auth) { setHasAccount(null); return; }
    api.get("/account/me", auth.token)
      .then(data => setHasAccount(data.success && !!data.account))
      .catch(() => setHasAccount(false));
  }, [auth]);

  const onLogin = (token, user) => {
    sessionStorage.setItem("ambank_token", token);
    sessionStorage.setItem("ambank_user", JSON.stringify(user));
    setAuth({ token, user });
    setPage("dashboard");
  };

  const onLogout = async () => {
    try { await api.post("/auth/logout", {}, auth?.token); } catch {}
    sessionStorage.removeItem("ambank_token");
    sessionStorage.removeItem("ambank_user");
    setAuth(null);
    setHasAccount(null);
    addToast("Signed out successfully", "success");
  };

  const onAccountCreated = () => {
    setHasAccount(true);
    setPage("dashboard");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #050d1a; }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 4px; }
        @keyframes slideIn { from { opacity:0; transform:translateX(16px); } to { opacity:1; transform:translateX(0); } }
      `}</style>

      <Toast toasts={toasts} removeToast={removeToast} />

      {/* 1. Not logged in */}
      {!auth && <AuthPage onLogin={onLogin} addToast={addToast} />}

      {/* 2. Logged in — checking account */}
      {auth && hasAccount === null && (
        <div className="min-h-screen flex items-center justify-center" style={{ background: "#050d1a" }}>
          <div className="text-center">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-white mx-auto mb-4"
              style={{ background: "linear-gradient(135deg,#1d4ed8,#0ea5e9)" }}>
              <Icon.Bank />
            </div>
            <p className="text-sm" style={{ color: "#475569" }}>Loading your account...</p>
          </div>
        </div>
      )}

      {/* 3. Logged in — NO bank account → show setup page */}
      {auth && hasAccount === false && (
        <AccountSetupPage
          token={auth.token}
          user={auth.user}
          onAccountCreated={onAccountCreated}
          onLogout={onLogout}
          addToast={addToast}
        />
      )}

      {/* 4. Logged in — HAS bank account → show main app */}
      {auth && hasAccount === true && (
        <Layout page={page} setPage={setPage} user={auth.user} onLogout={onLogout}>
          {page === "dashboard" && <Dashboard token={auth.token} user={auth.user} setPage={setPage} addToast={addToast} />}
          {page === "send"      && <SendMoney  token={auth.token} addToast={addToast} />}
          {page === "history"   && <History    token={auth.token} addToast={addToast} />}
          {page === "profile"   && <Profile    token={auth.token} user={auth.user} onLogout={onLogout} addToast={addToast} />}
        </Layout>
      )}
    </>
  );
}