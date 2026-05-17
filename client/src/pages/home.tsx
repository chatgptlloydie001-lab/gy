import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { CookieSession, CheckResult } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import logoImg from "@assets/icon-128_1771330377572.png";
import {
  Activity,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Crown,
  ExternalLink,
  Globe,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MonitorPlay,
  Play,
  Shield,
  Sparkles,
  Tv,
  Users,
  XCircle,
} from "lucide-react";

type IconComponent = typeof Mail;

function InfoRow({
  icon: Icon,
  label,
  value,
  highlight,
}: {
  icon: IconComponent;
  label: string;
  value?: string;
  highlight?: boolean;
}) {
  if (!value) return null;
  return (
    <div className="group flex items-start gap-3 rounded-2xl border border-white/5 bg-white/[0.025] px-3 py-3 transition-colors hover:border-white/10 hover:bg-white/[0.04]">
      <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2">
        <Icon className={`h-4 w-4 ${highlight ? "text-emerald-300" : "text-neutral-400"}`} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-neutral-500">{label}</p>
        <p className={`mt-1 break-all text-sm font-medium ${highlight ? "text-emerald-200" : "text-white"}`}>{value}</p>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  tone = "neutral",
}: {
  icon: IconComponent;
  label: string;
  value: string | number;
  tone?: "neutral" | "red" | "amber" | "emerald";
}) {
  const toneClass = {
    neutral: "text-sky-300 bg-sky-400/10 border-sky-300/15",
    red: "text-red-300 bg-red-500/10 border-red-300/15",
    amber: "text-amber-300 bg-amber-400/10 border-amber-300/15",
    emerald: "text-emerald-300 bg-emerald-400/10 border-emerald-300/15",
  }[tone];

  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.045] p-4 shadow-xl shadow-black/20 backdrop-blur-xl">
      <div className={`mb-4 inline-flex rounded-2xl border p-2.5 ${toneClass}`}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-2xl font-semibold tracking-tight text-white">{value}</p>
      <p className="mt-1 text-xs font-medium uppercase tracking-[0.18em] text-neutral-500">{label}</p>
    </div>
  );
}

function ResultPanel({
  result,
  isChecking,
}: {
  result: CheckResult | null;
  isChecking: boolean;
}) {
  if (isChecking) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center sm:py-20">
        <div className="relative mb-5">
          <div className="h-16 w-16 rounded-full border border-white/10 bg-white/[0.04]" />
          <div className="absolute inset-0 h-16 w-16 rounded-full border-[3px] border-red-400 border-t-transparent animate-spin" />
          <Loader2 className="absolute left-1/2 top-1/2 h-6 w-6 -translate-x-1/2 -translate-y-1/2 text-red-200" />
        </div>
        <p className="text-base font-semibold text-white">Verifying account</p>
        <p className="mt-2 max-w-xs text-sm text-neutral-500">Checking session health, plan details, and playback availability.</p>
      </div>
    );
  }

  if (!result) return null;

  if (!result.valid) {
    return (
      <div className="flex flex-col items-center justify-center py-14 text-center sm:py-16">
        <div className="mb-4 rounded-full border border-red-400/20 bg-red-500/10 p-4">
          <XCircle className="h-8 w-8 text-red-300" />
        </div>
        <p className="text-lg font-semibold text-white">Invalid or expired session</p>
        {result.error && <p className="mt-2 max-w-sm text-sm leading-6 text-neutral-400">{result.error}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-3xl border border-emerald-300/15 bg-gradient-to-br from-emerald-400/15 to-white/[0.03] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-2xl border border-emerald-300/20 bg-emerald-400/10 p-2.5">
            <BadgeCheck className="h-5 w-5 text-emerald-200" />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-200">Valid account</p>
            <p className="mt-1 text-sm text-neutral-300">Session details are ready for review.</p>
          </div>
          {result.plan && (
            <span className="ml-auto rounded-full border border-white/10 bg-white/[0.06] px-3 py-1 text-xs font-semibold text-white">
              {result.plan}
            </span>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <InfoRow icon={Shield} label="Status" value={result.status} highlight />
        <InfoRow icon={CreditCard} label="Premium" value={result.premium} />
        <InfoRow icon={Globe} label="Country" value={result.country} />
        <InfoRow icon={Tv} label="Plan" value={result.plan} />
        <InfoRow icon={CreditCard} label="Price" value={result.price} />
        <InfoRow icon={Users} label="Member Since" value={result.memberSince} />
        <InfoRow icon={CreditCard} label="Payment" value={result.paymentMethod} />
        <InfoRow icon={Mail} label="Email" value={result.email} />
        <InfoRow icon={Shield} label="Verified" value={result.emailVerified} />
        <InfoRow icon={MonitorPlay} label="Quality" value={result.videoQuality} />
        <InfoRow icon={Users} label="Max Streams" value={result.maxStreams} />
        <InfoRow icon={Users} label="Extra Member" value={result.extraMember} />
        <InfoRow icon={Users} label="Profiles" value={result.profiles} />
        <InfoRow icon={CreditCard} label="Billing" value={result.billing} />
      </div>

      {result.watchLink && (
        <div className="grid gap-3">
          <a
            href={result.watchLink.replace(/https:\/\/netflix\.com\/\?/, "https://netflix.com/browse?")}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="link-direct-watch"
            className="group flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 via-red-500 to-rose-500 px-4 py-3.5 text-sm font-semibold text-white shadow-2xl shadow-red-950/40 transition-all hover:-translate-y-0.5"
          >
            <Play className="h-4 w-4" />
            Watch now
            <ExternalLink className="h-4 w-4 opacity-70 transition-transform group-hover:translate-x-0.5" />
          </a>
          <div className="grid gap-3 sm:grid-cols-2">
            <a
              href={result.watchLink.replace(/https:\/\/netflix\.com\/browse\?/, "https://netflix.com/unsupported?")}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="link-netflix-app"
              className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/[0.08]"
            >
              <Tv className="h-4 w-4" />
              Netflix app
            </a>
            <a
              href={result.watchLink.replace(/https:\/\/netflix\.com\/browse\?/, "https://netflix.com/tv8?")}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="link-watch-tv"
              className="flex items-center justify-center gap-2 rounded-2xl border border-sky-300/20 bg-sky-400/10 px-4 py-3 text-sm font-semibold text-sky-100 transition-colors hover:bg-sky-400/15"
            >
              <MonitorPlay className="h-4 w-4" />
              Watch on TV
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

interface HomeProps {
  onLogout: () => void;
}

export default function Home({ onLogout }: HomeProps) {
  const [selectedSession, setSelectedSession] = useState<CookieSession | null>(null);
  const [checkResult, setCheckResult] = useState<CheckResult | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const { data: cookieData, isLoading } = useQuery<{ sessions: CookieSession[]; userIsPremium: boolean }>({
    queryKey: ["/api/cookies"],
  });

  const sessions = cookieData?.sessions ?? [];
  const isPremium = cookieData?.userIsPremium === true;
  const freeSessions = sessions.filter((session) => !session.is_premium).length;
  const premiumSessions = sessions.length - freeSessions;

  const checkMutation = useMutation({
    mutationFn: async (sessionId: number) => {
      const res = await apiRequest("POST", "/api/check", { sessionId });
      return (await res.json()) as CheckResult;
    },
    onSuccess: (data) => {
      setCheckResult(data);
      if (!data.valid) {
        toast({ title: "Cookie is invalid or expired", variant: "destructive" });
      }
    },
    onError: (err: Error) => {
      toast({ title: "Check failed", description: err.message, variant: "destructive" });
    },
  });

  const handleSelect = (session: CookieSession) => {
    if (session.is_premium && !isPremium) {
      toast({ title: "Premium cookie", description: "Upgrade your key to access premium sessions", variant: "destructive" });
      return;
    }
    setSelectedSession(session);
    setCheckResult(null);
    setDropdownOpen(false);
    checkMutation.mutate(session.id);
  };

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(220,38,38,0.24),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(14,165,233,0.15),transparent_36%)]" />
      <div className="pointer-events-none absolute left-1/2 top-[-220px] h-[520px] w-[520px] -translate-x-1/2 rounded-full bg-red-600/10 blur-3xl" />

      <header className="sticky top-0 z-20 border-b border-white/10 bg-slate-950/75 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="relative shrink-0">
              <div className="absolute inset-0 rounded-2xl bg-red-500/40 blur-md" />
              <img src={logoImg} alt="Premium Netflix" className="relative h-10 w-10 rounded-2xl border border-white/10 shadow-xl" data-testid="img-logo" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-base font-semibold tracking-tight text-white sm:text-lg" data-testid="text-title">Premium Netflix</h1>
              <p className="hidden text-xs text-neutral-500 sm:block">Professional session validation dashboard</p>
            </div>
            {isPremium ? (
              <span className="hidden items-center gap-1.5 rounded-full border border-amber-300/20 bg-amber-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-200 sm:flex" data-testid="badge-tier">
                <Crown className="h-3.5 w-3.5" />
                Premium
              </span>
            ) : (
              <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-neutral-400 sm:inline-flex" data-testid="badge-tier">
                Free
              </span>
            )}
          </div>
          <button
            onClick={onLogout}
            data-testid="button-logout"
            className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-medium text-neutral-300 transition-colors hover:bg-white/[0.08] hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-6xl gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_minmax(380px,0.82fr)] lg:px-8">
        <section className="space-y-6">
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.05] p-6 shadow-2xl shadow-black/30 backdrop-blur-2xl sm:p-8">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-red-300/20 bg-red-500/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-red-200">
              <Sparkles className="h-4 w-4" />
              Control center
            </div>
            <div className="grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <h2 className="max-w-2xl text-3xl font-semibold tracking-[-0.04em] text-white sm:text-4xl">
                  Validate sessions with a cleaner, faster workflow.
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-6 text-neutral-400 sm:text-base">
                  Choose a cookie session, run a live account check, and review subscription details in a polished dashboard built for quick decisions.
                </p>
              </div>
              <div className="rounded-3xl border border-white/10 bg-slate-950/50 p-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl border border-emerald-300/20 bg-emerald-400/10 p-3">
                    <Activity className="h-6 w-6 text-emerald-200" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-[0.18em] text-neutral-500">Access</p>
                    <p className="text-sm font-semibold text-white">{isPremium ? "Premium enabled" : "Free tier active"}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard icon={Tv} label="Total sessions" value={isLoading ? "—" : sessions.length} tone="red" />
            <StatCard icon={Shield} label="Free access" value={isLoading ? "—" : freeSessions} tone="emerald" />
            <StatCard icon={Crown} label="Premium" value={isLoading ? "—" : premiumSessions} tone="amber" />
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-white/[0.05] p-4 shadow-2xl shadow-black/20 backdrop-blur-2xl sm:p-5">
            <div className="mb-4 flex items-center justify-between gap-3 px-1">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">Session selector</p>
                <h3 className="mt-1 text-lg font-semibold text-white">Choose a cookie to verify</h3>
              </div>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-neutral-400">
                {isLoading ? "Loading" : `${sessions.length} available`}
              </span>
            </div>

            <div ref={dropdownRef} className="relative" data-testid="dropdown-container">
              <button
                onClick={() => setDropdownOpen((o) => !o)}
                disabled={isLoading}
                data-testid="button-dropdown"
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-950/70 px-4 py-4 text-left shadow-inner shadow-black/20 transition-all hover:border-white/20 hover:bg-slate-900/80 disabled:cursor-not-allowed disabled:opacity-70"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-2">
                    {isLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin text-neutral-400" />
                    ) : selectedSession ? (
                      <CheckCircle2 className="h-5 w-5 text-red-300" />
                    ) : (
                      <Tv className="h-5 w-5 text-neutral-500" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {isLoading
                        ? "Loading sessions..."
                        : selectedSession
                          ? (selectedSession.description || `Cookie #${selectedSession.id}`)
                          : "Select a cookie session"}
                    </p>
                    <p className="mt-1 text-xs text-neutral-500">
                      {selectedSession ? `Session ID ${selectedSession.id}` : "Premium items are clearly marked"}
                    </p>
                  </div>
                </div>
                <ChevronDown className={`h-5 w-5 shrink-0 text-neutral-500 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`} />
              </button>

              {dropdownOpen && (
                <div className="absolute z-30 mt-2 w-full overflow-hidden rounded-2xl border border-white/10 bg-slate-950/95 shadow-2xl shadow-black/60 backdrop-blur-2xl animate-in fade-in slide-in-from-top-1 duration-150">
                  <div className="max-h-72 overflow-y-auto overscroll-contain p-2">
                    {sessions.length === 0 && (
                      <div className="px-4 py-8 text-center text-sm text-neutral-500">No sessions available.</div>
                    )}
                    {sessions.map((session) => {
                      const locked = session.is_premium && !isPremium;
                      return (
                        <button
                          key={session.id}
                          data-testid={`cookie-item-${session.id}`}
                          onClick={() => handleSelect(session)}
                          className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition-colors ${
                            locked
                              ? "cursor-not-allowed text-neutral-600"
                              : selectedSession?.id === session.id
                                ? "bg-red-500/10 text-red-100"
                                : "text-neutral-300 hover:bg-white/[0.05]"
                          }`}
                        >
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] font-mono text-xs text-neutral-500">
                            {session.id}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className={`block truncate text-sm font-medium ${locked ? "text-neutral-600" : "text-white"}`}>
                              {session.description || `Cookie #${session.id}`}
                            </span>
                            <span className="mt-0.5 block text-xs text-neutral-600">Netflix cookie session</span>
                          </span>
                          {session.is_premium ? (
                            locked ? (
                              <span className="flex shrink-0 items-center gap-1 rounded-full border border-amber-500/15 bg-amber-500/10 px-2 py-1 text-[10px] font-semibold uppercase text-amber-600">
                                <Lock className="h-3 w-3" />
                                Premium
                              </span>
                            ) : (
                              <span className="flex shrink-0 items-center gap-1 rounded-full border border-amber-300/20 bg-amber-400/10 px-2 py-1 text-[10px] font-semibold uppercase text-amber-200">
                                <Crown className="h-3 w-3" />
                                Premium
                              </span>
                            )
                          ) : (
                            <span className="shrink-0 rounded-full border border-white/10 bg-white/[0.04] px-2 py-1 text-[10px] font-semibold uppercase text-neutral-500">Free</span>
                          )}
                          {selectedSession?.id === session.id && !locked && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-red-300" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.05] shadow-2xl shadow-black/30 backdrop-blur-2xl" data-testid="result-panel">
            <div className="border-b border-white/10 bg-white/[0.03] px-5 py-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-neutral-500">Validation result</p>
              <h3 className="mt-1 text-lg font-semibold text-white">Account intelligence</h3>
            </div>
            <div className="p-4 sm:p-5">
              {!selectedSession && !checkMutation.isPending && (
                <div className="flex flex-col items-center justify-center py-16 text-center text-neutral-500">
                  <div className="mb-4 rounded-full border border-white/10 bg-white/[0.04] p-4">
                    <MonitorPlay className="h-9 w-9 opacity-70" />
                  </div>
                  <p className="text-sm font-medium text-neutral-300">Select a session to start</p>
                  <p className="mt-2 max-w-xs text-sm leading-6">Results, plan metadata, and launch actions will appear here.</p>
                </div>
              )}
              <ResultPanel result={checkResult} isChecking={checkMutation.isPending} />
            </div>
          </div>
        </aside>
      </main>

      <footer className="relative z-10 mt-auto border-t border-white/10 py-5">
        <p className="text-center text-xs text-neutral-600">Premium Netflix Checker · Secure session dashboard</p>
      </footer>
    </div>
  );
}
