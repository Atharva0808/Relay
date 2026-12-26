"use client";

import { useState, FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AuthShell, { FormError, GoogleIcon, GitHubIcon } from "../components/AuthShell";

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleCredentialsLogin = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        const res = await signIn("credentials", {
            email,
            password,
            redirect: false,
        });

        setLoading(false);

        if (res?.error) {
            setError("Galat email ya password. Dobara try karo.");
        } else {
            router.push("/dashboard");
        }
    };

    return (
        <AuthShell
            title="Welcome back."
            subtitle="Sign in to open your gateway console and logs."
            footer={
                <p>
                    New here?{" "}
                    <Link href="/signup" className="font-semibold text-ink underline decoration-sun decoration-[3px] underline-offset-4 hover:decoration-tomato">
                        Create an account
                    </Link>
                </p>
            }
        >
            {error && <FormError message={error} />}

            <div className="grid grid-cols-2 gap-3">
                <button
                    type="button"
                    onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
                    className="btn btn-paper btn-sm"
                >
                    <GoogleIcon /> Google
                </button>
                <button
                    type="button"
                    onClick={() => signIn("github", { callbackUrl: "/dashboard" })}
                    className="btn btn-paper btn-sm"
                >
                    <GitHubIcon /> GitHub
                </button>
            </div>

            <div className="my-7 flex items-center gap-4 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-ink-3">
                <span className="h-px flex-1 bg-line" />
                or with email
                <span className="h-px flex-1 bg-line" />
            </div>

            <form onSubmit={handleCredentialsLogin} className="space-y-5">
                <div>
                    <label htmlFor="email" className="label">Email</label>
                    <input
                        id="email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="you@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="field"
                    />
                </div>
                <div>
                    <label htmlFor="password" className="label">Password</label>
                    <input
                        id="password"
                        type="password"
                        required
                        autoComplete="current-password"
                        placeholder="Your password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="field"
                    />
                </div>
                <div className="pt-2">
                    <button type="submit" disabled={loading} className="btn btn-block">
                        {loading ? (
                            <>
                                Signing you in
                                <span className="hop flex gap-1" aria-hidden="true"><span /><span /><span /></span>
                            </>
                        ) : (
                            <>
                                Sign in <span className="arrow" aria-hidden="true">→</span>
                            </>
                        )}
                    </button>
                </div>
            </form>
        </AuthShell>
    );
}
