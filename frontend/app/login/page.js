"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Login() {
  const [username, setUsername] = useState("");
  const [error, setError] = useState("");
  const { login } = useAuth();
  const router = useRouter();

  const handleLogin = async () => {
    setError("");

    try {
      const res = await api.login({ username });

      if (res.data.error) {
        setError(res.data.error);
        return;
      }

      login(res.data.user);
      router.push("/chat");
    } catch {
      setError("Login failed.");
    }
  };

  return (
    <div className="p-6 max-w-md mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Login</h1>

      <input
        className="border p-3 rounded w-full mb-3"
        placeholder="Username"
        onChange={(e) => setUsername(e.target.value)}
      />

      {error && <p className="text-red-600 mb-2">{error}</p>}

      <button
        onClick={handleLogin}
        className="bg-blue-600 text-white w-full py-3 rounded"
      >
        Login
      </button>
    </div>
  );
}
