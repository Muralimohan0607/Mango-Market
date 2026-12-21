"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Database,
  Lock,
  LogIn,
  ServerCrash,
  UserPlus,
} from "lucide-react";
import {
  ApiError,
  getApiBaseUrl,
  mangoApi,
  setStoredTokens,
} from "@/lib/api-client";
import { useStore } from "@/lib/store";
import type { UserRole } from "@/lib/types";
import { cn } from "@/lib/utils";

type AuthMode = "login" | "register";
type RegisterRole = "buyer" | "farmer" | "seller" | "wholesaler";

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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }
    if (apiStatus !== "online") {
      setError(
        "FastAPI backend is not reachable. Configure NEXT_PUBLIC_API_URL in apps/web/.env.local and start uvicorn on port 8000, or continue exploring in Demo Mode."
      );
      return;
    }

    setSubmitting(true);
    try {
      const result =
        mode === "login"
          ? await mangoApi.login({ email: email.trim(), password })
          : await mangoApi.register({
              full_name: fullName.trim(),
              phone: phone.trim(),
              email: email.trim(),
              password,
              role,
              business_name: businessName.trim() || undefined,
              state: state.trim() || undefined,
              district: district.trim() || undefined,
            });

      setStoredTokens(result.access_token, result.refresh_token);
      const primaryRole = (result.user.roles[0] ?? "buyer") as UserRole;
      updateUserProfile({
        id: result.user.id,
        fullName: result.user.full_name,
        email: result.user.email ?? email,
        phone: result.user.phone,
        role: ["buyer", "farmer", "seller", "admin"].includes(primaryRole) ? primaryRole : "buyer",
      });
      pushToast({
        title: mode === "login" ? "Signed in to FastAPI" : "Account created!",
        description: `Welcome, ${result.user.full_name}`,
        variant: "success",
      });
      router.push(`/dashboard/${["buyer", "farmer", "seller", "admin"].includes(primaryRole) ? primaryRole : "buyer"}`);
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
        <div className="flex flex-col justify-between rounded-3xl bg-gradient-to-br from-orchard-950 via-orchard-900 to-orchard-800 p-8 text-white lg:col-span-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-mango-400/20 px-3 py-1 text-xs font-bold text-mango-300">
              <Lock className="h-3.5 w-3.5" />
              JWT + Argon2id Auth
            </span>
            <h1 className="mt-4 text-3xl font-extrabold leading-tight">
              Sign in to Mango Market
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-orchard-100/80">
              Connects to the Python FastAPI + PostgreSQL backend with role-based access for
              farmers, buyers, sellers, wholesalers, and admins.
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-white/15 bg-white/10 p-4 text-xs">
            <p className="flex items-center gap-2 font-bold text-mango-300">
              <Database className="h-4 w-4" />
              Backend Connection Status
            </p>
            {apiStatus === "checking" && (
              <p className="mt-1.5 text-orchard-100">Checking FastAPI health endpoint…</p>
            )}
            {apiStatus === "online" && (
              <p className="mt-1.5 flex items-center gap-1.5 text-orchard-100">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                API Online · DB: <strong>{dbStatus}</strong>
              </p>
            )}
            {(apiStatus === "offline" || apiStatus === "unconfigured") && (
              <div className="mt-1.5 space-y-1 text-orchard-100/85">
                <p className="flex items-center gap-1.5 text-mango-200">
                  <ServerCrash className="h-4 w-4" />
                  {apiStatus === "unconfigured"
                    ? "NEXT_PUBLIC_API_URL not set (demo mode active)"
                    : "FastAPI unreachable at NEXT_PUBLIC_API_URL"}
                </p>
                <p className="text-[11px] opacity-80">
                  You can still explore all features in{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setRole("buyer");
                      router.push("/dashboard/buyer");
                    }}
                    className="font-bold underline"
                  >
                    Interactive Demo Mode
                  </button>
                  .
                </p>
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
                ? "Sign In with FastAPI"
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
