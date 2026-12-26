"use client";

import { useState, FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import AuthShell, { FormError } from "../components/AuthShell";

export default function SignupPage() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleSignup = async (e: FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const res = await fetch("http://127.0.0.1:8000/auth/signup", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, password }),
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.detail || "Signup fail ho gaya");
            }

            // Account banne ke turant baad auto-login
            await signIn("credentials", {
                email,
                password,
                redirect: false,
            });

            router.push("/dashboard");
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Kuch galat ho gaya");
        } finally {
            setLoading(false);
        }
    };

    const strength = Math.min(4, Math.floor(password.length / 3));
    const strengthColor = ["bg-line", "bg-tomato", "bg-sun", "bg-sky", "bg-leaf"][strength];

    return (
        <AuthShell
            title="Create account."
            subtitle="One account, one endpoint, every model."
            footer={
                <p>
                    Already riding?{" "}
                    <Link href="/login" className="font-semibold text-ink underline decoration-sun decoration-[3px] underline-offset-4 hover:decoration-tomato">
                        Sign in
                    </Link>
                </p>
            }
        >
            {error && <FormError message={error} />}

            <form onSubmit={handleSignup} className="space-y-5">
                <div>
                    <label htmlFor="name" className="label">Your name</label>
                    <input
                        id="name"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="Ada Lovelace"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="field"
                    />
                </div>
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
                        minLength={6}
                        autoComplete="new-password"
                        placeholder="At least 6 characters"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="field"
                    />
                    <div className="mt-2.5 grid grid-cols-4 gap-1.5" aria-hidden="true">
                        {[1, 2, 3, 4].map((i) => (
                            <span
                                key={i}
                                className={`h-1.5 rounded-full transition-colors duration-300 ${i <= strength ? strengthColor : "bg-line"}`}
                            />
                        ))}
                    </div>
                </div>
                <div className="pt-2">
                    <button type="submit" disabled={loading} className="btn btn-leaf btn-block">
                        {loading ? (
                            <>
                                Printing your ticket
                                <span className="hop flex gap-1" aria-hidden="true"><span /><span /><span /></span>
                            </>
                        ) : (
                            <>
                                Create account <span className="arrow" aria-hidden="true">→</span>
                            </>
                        )}
                    </button>
                </div>
            </form>
        </AuthShell>
    );
}
