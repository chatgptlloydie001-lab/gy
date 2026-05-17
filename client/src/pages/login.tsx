import { useState, useEffect, type FormEvent } from "react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import logoImg from "@assets/icon-128_1771330377572.png";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Fingerprint,
  KeyRound,
  Loader2,
  LockKeyhole,
  Shield,
  Sparkles,
} from "lucide-react";

function getDeviceId(activationKey: string): string {
  const storageKey = `pn_device_${activationKey}`;
  const stored = localStorage.getItem(storageKey);
  if (stored) return stored;

  const globalId = localStorage.getItem("pn_device_id");
  if (globalId) {
    localStorage.setItem(storageKey, globalId);
    return globalId;
  }

  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  const id = "DV-" + Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase().slice(0, 20);

  localStorage.setItem(storageKey, id);
  localStorage.setItem("pn_device_id", id);
  return id;
}

function getErrorMessage(error: unknown): string {
  const msg = error instanceof Error ? error.message : "Connection failed";
  try {
    const body = JSON.parse(msg.substring(msg.indexOf("{"))) as { error?: string };
    if (body.error) return body.error;
  } catch {}
  if (msg.includes("429")) return "Too many attempts. Please wait and try again.";
  if (msg.includes("401")) return "Invalid activation key";
  if (msg.includes("403")) return "Device limit reached for this key";
  return "Connection failed. Please try again.";
}

interface LoginProps {
  onLogin: (session: { key: string; deviceId: string; expiresAt: string | null }) => void;
}

export default function Login({ onLogin }: LoginProps) {
  const [key, setKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    const saved = localStorage.getItem("pn_session");
    if (saved) {
      try {
        const session = JSON.parse(saved) as { key?: string; deviceId?: string; expiresAt?: string | null };
        if (session.expiresAt && new Date(session.expiresAt) < new Date()) {
          localStorage.removeItem("pn_session");
          return;
        }
        if (session.key && session.deviceId) {
          onLogin({ key: session.key, deviceId: session.deviceId, expiresAt: session.expiresAt ?? null });
        }
      } catch {}
    }
  }, [onLogin]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!key.trim()) return;

    setLoading(true);
    setError("");

    try {
      const trimmedKey = key.trim();
      const deviceId = getDeviceId(trimmedKey);
      const res = await apiRequest("POST", "/api/auth/login", { key: trimmedKey, deviceId });
      const data = (await res.json()) as { success?: boolean; error?: string; expiresAt?: string | null };

      if (data.success) {
        const session = { key: trimmedKey, deviceId, expiresAt: data.expiresAt ?? null };
        localStorage.setItem("pn_session", JSON.stringify(session));
        toast({ title: "Access granted" });
        onLogin(session);
      } else {
        setError(data.error || "Authentication failed");
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(220,38,38,0.28),transparent_34%),radial-gradient(circle_at_bottom_right,rgba(14,165,233,0.16),transparent_36%)]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-red-400/60 to-transparent" />
      <div className="absolute left-1/2 top-0 h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-red-600/10 blur-3xl" />

      <main className="relative z-10 mx-auto grid min-h-screen w-full max-w-6xl items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        <section className="hidden lg:block">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm text-neutral-300 shadow-2xl shadow-black/30 backdrop-blur-xl">
            <Sparkles className="h-4 w-4 text-red-300" />
            Secure premium session access
          </div>
          <h1 className="max-w-2xl text-5xl font-semibold tracking-[-0.04em] text-white xl:text-6xl">
            A polished control center for Netflix session validation.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-neutral-400">
            Sign in with an activation key to inspect available cookie sessions, verify account status, and launch playback links from a clean professional dashboard.
          </p>

          <div className="mt-10 grid max-w-xl grid-cols-3 gap-3">
            {[
              { icon: Shield, label: "Protected", value: "Key gated" },
              { icon: Fingerprint, label: "Device", value: "Bound" },
              { icon: BadgeCheck, label: "Status", value: "Verified" },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="rounded-2xl border border-white/10 bg-white/[0.04] p-4 shadow-2xl shadow-black/20 backdrop-blur-xl">
                <Icon className="mb-3 h-5 w-5 text-red-300" />
                <p className="text-xs uppercase tracking-[0.2em] text-neutral-500">{label}</p>
                <p className="mt-1 text-sm font-semibold text-white">{value}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-md">
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.06] p-2 shadow-2xl shadow-black/50 backdrop-blur-2xl">
            <div className="rounded-[1.6rem] border border-white/10 bg-slate-950/80 p-6 sm:p-8">
              <div className="mb-8 flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <div className="absolute inset-0 rounded-2xl bg-red-500/50 blur-lg" />
                      <img src={logoImg} alt="Premium Netflix" className="relative h-14 w-14 rounded-2xl border border-white/10 shadow-xl" data-testid="img-login-logo" />
                    </div>
                    <div>
                      <p className="text-xs font-medium uppercase tracking-[0.24em] text-red-300">Premium access</p>
                      <h2 className="text-2xl font-semibold tracking-tight text-white" data-testid="text-login-title">Premium Netflix</h2>
                    </div>
                  </div>
                  <p className="mt-4 text-sm leading-6 text-neutral-400">Enter your activation key to unlock the session dashboard.</p>
                </div>
                <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 p-2 text-emerald-300">
                  <LockKeyhole className="h-5 w-5" />
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <label className="block space-y-2">
                  <span className="text-xs font-medium uppercase tracking-[0.2em] text-neutral-500">Activation key</span>
                  <div className="relative">
                    <KeyRound className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                    <input
                      type="text"
                      value={key}
                      onChange={(e) => { setKey(e.target.value); setError(""); }}
                      placeholder="Enter activation key"
                      data-testid="input-activation-key"
                      disabled={loading}
                      className="w-full rounded-2xl border border-white/10 bg-white/[0.04] py-4 pl-11 pr-4 text-sm text-white shadow-inner shadow-black/30 outline-none transition-all placeholder:text-neutral-600 focus:border-red-400/60 focus:bg-white/[0.07] focus:ring-4 focus:ring-red-500/10 disabled:opacity-50"
                      autoFocus
                    />
                  </div>
                </label>

                {error && (
                  <div className="flex items-center gap-3 rounded-2xl border border-red-400/20 bg-red-500/10 px-4 py-3" data-testid="text-login-error">
                    <Shield className="h-4 w-4 shrink-0 text-red-300" />
                    <p className="text-sm text-red-100">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || !key.trim()}
                  data-testid="button-login"
                  className="group flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 via-red-500 to-rose-500 px-5 py-4 text-sm font-semibold text-white shadow-2xl shadow-red-950/40 transition-all hover:-translate-y-0.5 hover:shadow-red-900/50 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Verifying...
                    </>
                  ) : (
                    <>
                      Activate dashboard
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 grid grid-cols-2 gap-3 text-xs text-neutral-400">
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                  Encrypted device ID
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                  <Shield className="h-4 w-4 text-sky-300" />
                  Secured access
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
