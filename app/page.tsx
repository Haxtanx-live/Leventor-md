 "use client";

import { useEffect, useState } from "react";

type Account = { accountId: string; accessToken: string };
type ApiResult = Record<string, unknown>;

export default function Home() {
  const [apiUrl, setApiUrl] = useState("");
  const [account, setAccount] = useState<Account | null>(null);
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<ApiResult | null>(null);
  const [pairCode, setPairCode] = useState("");
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("Connect your LEVENTOR-MD manager to get started.");
  const [error, setError] = useState("");

  useEffect(() => {
    const savedUrl = sessionStorage.getItem("leventor_api_url") || "";
    const savedToken = sessionStorage.getItem("leventor_access_token") || "";
    const savedId = sessionStorage.getItem("leventor_account_id") || "";
    setApiUrl(savedUrl);
    if (savedToken && savedId) setAccount({ accessToken: savedToken, accountId: savedId });
  }, []);

  function cleanUrl(value: string) {
    return value.trim().replace(/\/+$/, "");
  }

  async function request(path: string, method = "GET", body?: object) {
    if (!cleanUrl(apiUrl)) throw new Error("Enter your HTTPS backend URL first.");
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (account?.accessToken) headers.Authorization = `Bearer ${account.accessToken}`;
    const response = await fetch(`${cleanUrl(apiUrl)}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(String(data.message || data.error || `Request failed (${response.status})`));
    return data as ApiResult;
  }

  async function run(action: string, fn: () => Promise<void>) {
    setBusy(action); setError(""); setMessage("Working...");
    try { await fn(); }
    catch (e) { setError(e instanceof Error ? e.message : "Something went wrong."); }
    finally { setBusy(""); }
  }

  function saveApiUrl() {
    const value = cleanUrl(apiUrl);
    setApiUrl(value);
    sessionStorage.setItem("leventor_api_url", value);
    setMessage("Backend URL saved for this browser tab.");
    setError("");
  }

  function saveAccount(data: ApiResult) {
    const accountId = String(data.accountId || "");
    const accessToken = String(data.accessToken || "");
    if (!accountId || !accessToken) throw new Error("Registration response did not contain accountId and accessToken.");
    const next = { accountId, accessToken };
    setAccount(next);
    sessionStorage.setItem("leventor_account_id", accountId);
    sessionStorage.setItem("leventor_access_token", accessToken);
    setMessage("Account created. Your access token is stored in this tab only.");
  }

  function clearAccount() {
    sessionStorage.removeItem("leventor_account_id");
    sessionStorage.removeItem("leventor_access_token");
    setAccount(null); setStatus(null); setPairCode("");
    setMessage("This browser tab has been disconnected from the account.");
  }

  return (
    <main className="shell">
      <div className="topline"><span className="crown">♛</span><span>LEVENTOR</span><span className="tag">MD CONTROL</span></div>
      <section className="hero">
        <div className="eyebrow"><i /> PERSONAL BOT CONTROL CENTER</div>
        <h1>YOUR BOT.<br/><em>YOUR CONTROL.</em></h1>
        <p className="sub">Connect your own WhatsApp account with LEVENTOR-MD using a secure pairing code.</p>
        <div className="heroFoot"><span>01 / ACCOUNT</span><span>02 / PAIRING</span><span>03 / CONTROL</span></div>
      </section>

      <section className="panel">
        <div className="sectionHead"><div><span className="num">01</span><h2>Backend connection</h2></div><span className="live"><b/> LOCAL MANAGER</span></div>
        <label>HTTPS BACKEND URL</label>
        <div className="inputRow"><input value={apiUrl} onChange={e => setApiUrl(e.target.value)} placeholder="https://your-tunnel-url.trycloudflare.com" /><button className="secondary" onClick={saveApiUrl}>SAVE URL</button></div>
        <p className="hint">Use the HTTPS URL from your active Cloudflare Tunnel. Do not enter localhost here.</p>
      </section>

      <section className="panel">
        <div className="sectionHead"><div><span className="num">02</span><h2>Account access</h2></div><span className="step">SECURE TOKEN</span></div>
        {account ? (
          <div className="accountBox"><div><small>ACCOUNT ID</small><strong>{account.accountId}</strong></div><span className="connected">ACCOUNT READY</span><button className="textButton" onClick={clearAccount}>Disconnect tab</button></div>
        ) : (
          <div className="actions">
            <button disabled={!!busy} onClick={() => run("register", async () => { const data = await request("/api/register", "POST", {}); saveAccount(data); })}>{busy === "register" ? "CREATING..." : "CREATE ACCOUNT"}</button>
          </div>
        )}
        <p className="hint">The access token is kept in session storage for this tab. Never share it with anyone.</p>
      </section>

      <section className="panel">
        <div className="sectionHead"><div><span className="num">03</span><h2>WhatsApp pairing</h2></div><span className="step">YOUR NUMBER ONLY</span></div>
        <label>WHATSAPP NUMBER WITH COUNTRY CODE</label>
        <input className="fullInput" inputMode="numeric" value={phone} onChange={e => setPhone(e.target.value)} placeholder="91XXXXXXXXXX" />
        <button className="wide" disabled={!account || !!busy || !phone.trim()} onClick={() => run("pair", async () => { const data = await request("/api/pair", "POST", { phone: phone.replace(/\D/g, "") }); setPairCode(String(data.pairingCode || data.code || "")); setMessage("Pairing request sent. Enter the displayed code in your own WhatsApp linked-devices screen."); })}>{busy === "pair" ? "REQUESTING CODE..." : "GET PAIRING CODE"}</button>
        {pairCode && <div className="pairCode"><small>YOUR PAIRING CODE</small><strong>{pairCode}</strong><p>Use this code only in your own WhatsApp app. Never share it.</p></div>}
      </section>

      <section className="panel">
        <div className="sectionHead"><div><span className="num">04</span><h2>Bot controls</h2></div><span className="step">MANAGE SESSION</span></div>
        <div className="buttonGrid">
          <button className="secondary" disabled={!account || !!busy} onClick={() => run("status", async () => { setStatus(await request("/api/status")); setMessage("Latest account status loaded."); })}>CHECK STATUS</button>
          <button className="secondary" disabled={!account || !!busy} onClick={() => run("start", async () => { setStatus(await request("/api/start", "POST", {})); setMessage("Start request sent."); })}>START BOT</button>
          <button className="danger" disabled={!account || !!busy} onClick={() => run("stop", async () => { setStatus(await request("/api/stop", "POST", {})); setMessage("Stop request sent."); })}>STOP BOT</button>
        </div>
        {status && <pre className="status">{JSON.stringify(status, null, 2)}</pre>}
      </section>

      <div className="notice" role="status">{error ? <><b>ERROR</b> {error}</> : message}</div>
      <footer><span>♛ LEVENTOR-MD</span><span>BUILT FOR YOUR OWN ACCOUNT · 2026</span></footer>
    </main>
  );
}
