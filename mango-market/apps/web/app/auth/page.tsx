"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Database,
  Lock,
  LogIn,
  UserPlus,
} from "lucide-react";
import {
  ApiError,
  getApiBaseUrl,
  mangoApi,
  setStoredTokens,
} from "@/lib/api-client";
import { useStore } from "@/lib/store";
import { MangoAmbientLayer } from "@/components/theme/MangoMotion";
import type { UserRole } from "@/lib/types";
import { cn } from "@/lib/utils";

type AuthMode = "login" | "register";
type RegisterRole = "buyer" | "farmer" | "seller" | "wholesaler";

interface LocalAccount {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  passwordSalt: string;
  passwordHash: string;
  role: UserRole;
  businessName?: string;
  state?: string;
  district?: string;
  createdAt: string;
}

const LOCAL_ACCOUNTS_KEY = "mm_demo_accounts_v1";

function toAppRole(r: RegisterRole): UserRole {
  return r === "wholesaler" ? "seller" : r;
}

function readLocalAccounts(): LocalAccount[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LocalAccount[]) : [];
  } catch {
    return [];
  }
}

function saveLocalAccounts(accounts: LocalAccount[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(LOCAL_ACCOUNTS_KEY, JSON.stringify(accounts));
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function createSalt(): string {
  const buf = new Uint8Array(16);
  crypto.getRandomValues(buf);
  return Array.from(buf)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default function AuthPage() {
  const router = useRouter();
  const { updateUserProfile, setRole, pushToast } = useStore();

  const [mode, setMode] = useState<AuthMode>("login");
  const [apiStatus, setApiStatus] = useState<"checking" | "online" | "offline" | "unconfigured">(
    "checking"
  );
  const [dbStatus, setDbStatus] = useState<string>("");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setSelectedRole] = useState<RegisterRole>("buyer");
  const [businessName, setBusinessName] = useState("");
  const [state, setState] = useState("Maharashtra");
  const [district, setDistrict] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!getApiBaseUrl()) {
      setApiStatus("unconfigured");
      return;
    }
    mangoApi
      .health()
      .then((res) => {
        setApiStatus("online");
        setDbStatus(res.database);
      })
      .catch(() => {
        setApiStatus("offline");
      });
  }, []);

  function handleQuickDemoRole(targetRole: UserRole) {
    setRole(targetRole);
    router.push(`/dashboard/${targetRole}`);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setSubmitting(true);
    try {
      if (apiStatus === "online") {
        const result =
          mode === "login"
            ? await mangoApi.login({ email: normalizedEmail, password })
            : await mangoApi.register({
                full_name: fullName.trim(),
                phone: phone.trim(),
                email: normalizedEmail,
                password,
                role,
                business_name: businessName.trim() || undefined,
                state: state.trim() || undefined,
                district: district.trim() || undefined,
              });

        setStoredTokens(result.access_token, result.refresh_token);
        const primaryRole = (result.user.roles[0] ?? "buyer") as UserRole;
        const safeRole: UserRole = ["buyer", "farmer", "seller", "admin"].includes(primaryRole)
          ? primaryRole
          : "buyer";
        updateUserProfile({
          id: result.user.id,
          fullName: result.user.full_name,
          email: result.user.email ?? normalizedEmail,
          phone: result.user.phone,
          role: safeRole,
        });
        pushToast({
          title: mode === "login" ? "Signed in" : "Account created!",
          description: `Welcome, ${result.user.full_name}`,
          variant: "success",
        });
        router.push(`/dashboard/${safeRole}`);
        return;
      }

      // Local Mode fallback (persists account securely in this browser when no external FastAPI server is connected)
      const accounts = readLocalAccounts();

      if (mode === "register") {
        if (!fullName.trim() || !phone.trim()) {
          setError("Please enter your full name and phone number.");
          return;
        }
        if (password.length < 8) {
          setError("Password must be at least 8 characters long.");
          return;
        }
        const exists = accounts.some((a) => a.email === normalizedEmail);
        if (exists) {
          setError("An account with this email already exists in this browser. Switch to Sign In.");
          return;
        }

        const salt = createSalt();
        const passwordHash = await hashPassword(password, salt);
        const appRole = toAppRole(role);
        const newAccount: LocalAccount = {
          id: `local-${crypto.randomUUID()}`,
          fullName: fullName.trim(),
          phone: phone.trim(),
          email: normalizedEmail,
          passwordSalt: salt,
          passwordHash,
          role: appRole,
          businessName: businessName.trim() || undefined,
          state: state.trim() || undefined,
          district: district.trim() || undefined,
          createdAt: new Date().toISOString(),
        };
        saveLocalAccounts([newAccount, ...accounts]);
        updateUserProfile({
          id: newAccount.id,
          fullName: newAccount.fullName,
          email: newAccount.email,
          phone: newAccount.phone,
          role: newAccount.role,
          ...(newAccount.businessName ? { businessName: newAccount.businessName } : {}),
          ...(newAccount.state ? { state: newAccount.state } : {}),
          ...(newAccount.district ? { district: newAccount.district } : {}),
        });
        pushToast({
          title: "Account created!",
          description: `Welcome to Mango Market, ${newAccount.fullName}.`,
          variant: "success",
        });
        router.push(`/dashboard/${appRole}`);
        return;
      }

      // Local Sign In
      const account = accounts.find((a) => a.email === normalizedEmail);
      if (!account) {
        setError(
          "No account found for this email in this browser. Create an account in Register, or pick a demo role on the left."
        );
        return;
      }
      const computed = await hashPassword(password, account.passwordSalt);
      if (computed !== account.passwordHash) {
        setError("Incorrect password. Please try again.");
        return;
      }
      updateUserProfile({
        id: account.id,
        fullName: account.fullName,
        email: account.email,
        phone: account.phone,
        role: account.role,
        ...(account.businessName ? { businessName: account.businessName } : {}),
        ...(account.state ? { state: account.state } : {}),
        ...(account.district ? { district: account.district } : {}),
      });
      pushToast({
        title: "Signed in",
        description: `Welcome back, ${account.fullName}.`,
        variant: "success",
      });
      router.push(`/dashboard/${account.role}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container-app py-12">
      <div className="mx-auto grid max-w-4xl grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left info card */}
        <div className="bg-mango-sunset relative flex flex-col justify-between overflow-hidden rounded-3xl p-8 text-white lg:col-span-5">
          <MangoAmbientLayer variant="subtle" />
          <div className="relative z-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mango-400/20 px-3 py-1 text-xs font-bold text-mango-300">
              <Lock className="h-3.5 w-3.5" />
              {apiStatus === "online" ? "JWT + Argon2id Auth" : "Local Demo Auth"}
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight">
              Sign in to Mango Market
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-orchard-100/80">
              {apiStatus === "online"
                ? "Connected to the FastAPI + PostgreSQL backend with role-based access for farmers, buyers, sellers, and admins."
                : "Create an account or sign in locally in your browser to explore buyer, farmer, seller, and admin workspaces."}
            </p>
          </div>

          <div className="relative z-10 mt-8 space-y-3">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-xs">
              <p className="flex items-center gap-2 font-bold text-mango-300">
                <Database className="h-4 w-4" />
                Connection Mode
              </p>
              {apiStatus === "checking" && (
                <p className="mt-1.5 text-orchard-100">Checking backend connection…</p>
              )}
              {apiStatus === "online" && (
                <p className="mt-1.5 flex items-center gap-1.5 text-orchard-100">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                  API Online · DB: <strong>{dbStatus}</strong>
                </p>
              )}
              {(apiStatus === "offline" || apiStatus === "unconfigured") && (
                <div className="mt-1.5 space-y-1 text-orchard-100/90">
                  <p className="flex items-center gap-1.5 font-medium text-emerald-200">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    Local browser mode active
                  </p>
                  <p className="text-[11px] opacity-80">
                    Accounts you create here are saved in this browser with hashed passwords so you
                    can sign in right away without an external API server.
                  </p>
                </div>
              )}
            </div>

            {apiStatus !== "online" && (
              <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-xs">
                <p className="mb-2 font-bold text-mango-200">Quick demo sign-in</p>
                <div className="grid grid-cols-2 gap-2">
                  {(["buyer", "farmer", "seller", "admin"] as UserRole[]).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => handleQuickDemoRole(r)}
                      className="rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold capitalize text-white transition hover:bg-white/20"
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right form card */}
        <div className="card p-6 sm:p-8 lg:col-span-7">
          <div className="mb-6 flex rounded-xl bg-orchard-50 p-1">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-bold transition",
                mode === "login" ? "bg-white text-orchard-900 shadow-sm" : "text-orchard-700"
              )}
            >
              <LogIn className="h-4 w-4" /> Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-bold transition",
                mode === "register" ? "bg-white text-orchard-900 shadow-sm" : "text-orchard-700"
              )}
            >
              <UserPlus className="h-4 w-4" /> Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="label">Full Name *</label>
                    <input
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="label">Phone *</label>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="input"
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Account Role *</label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {(["buyer", "farmer", "seller", "wholesaler"] as RegisterRole[]).map((r) => (
                      <button
                        key={r}
                        type="button"
                        onClick={() => setSelectedRole(r)}
                        className={cn(
                          "rounded-xl border px-3 py-2 text-xs font-bold capitalize transition",
                          role === r
                            ? "border-orchard-700 bg-orchard-700 text-white"
                            : "border-orchard-200 bg-white text-orchard-800 hover:bg-orchard-50"
                        )}
                      >
                        {r}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div>
                    <label className="label">Farm / Business</label>
                    <input
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="label">State</label>
                    <input value={state} onChange={(e) => setState(e.target.value)} className="input" />
                  </div>
                  <div>
                    <label className="label">District</label>
                    <input
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="input"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="label">Email Address *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input"
              />
            </div>

            <div>
              <label className="label">Password *</label>
              <input
                type="password"
                required
                minLength={mode === "register" ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "register" ? "Minimum 8 characters" : "Enter password"}
                className="input"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full py-3">
              {submitting
                ? "Please wait…"
                : mode === "login"
                ? apiStatus === "online"
                  ? "Sign In with FastAPI"
                  : "Sign In"
                : "Create Account"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-orchard-900/60">
            Want to browse without signing in?{" "}
            <Link href="/marketplace" className="font-bold text-orchard-700 hover:underline">
              Explore demo catalogue →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
