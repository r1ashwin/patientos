"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

export default function Signup() {
  const [form, setForm] = useState({ username: "", name: "", age: "", gender: "" });
  const [error, setError] = useState("");

  const router = useRouter();
  const { login } = useAuth();

  const handleSubmit = async () => {
    setError("");
    try {
      const res = await api.signup(form);

      if (res.data.error) {
        setError(res.data.error);
        return;
      }

      // auto-login immediately
      login({ username: form.username, name: form.name });

      router.push("/chat");
    } catch {
      setError("Signup failed.");
    }
  };

  return (
    <div className="p-6 max-w-md mx-auto">
      <h1 className="text-2xl font-semibold mb-4">Create Account</h1>

      <input
        className="border p-3 rounded w-full mb-3"
        placeholder="Username"
        onChange={(e) => setForm({ ...form, username: e.target.value })}
      />
      <input
        className="border p-3 rounded w-full mb-3"
        placeholder="Full Name"
        onChange={(e) => setForm({ ...form, name: e.target.value })}
      />
      <input
        className="border p-3 rounded w-full mb-3"
        placeholder="Age"
        type="number"
        onChange={(e) => setForm({ ...form, age: e.target.value })}
      />
      <input
        className="border p-3 rounded w-full mb-3"
        placeholder="Gender (M/F/O)"
        onChange={(e) => setForm({ ...form, gender: e.target.value })}
      />

      {error && <p className="text-red-600 mb-2">{error}</p>}

      <button
        onClick={handleSubmit}
        className="bg-green-600 text-white w-full py-3 rounded mt-2"
      >
        Sign Up
      </button>

      <p className="mt-3 text-center">
        Already have an account?{" "}
        <span
          className="text-blue-600 underline cursor-pointer"
          onClick={() => router.push("/login")}
        >
          Login
        </span>
      </p>
    </div>
  );
}
