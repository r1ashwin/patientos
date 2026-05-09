"use client";

import { useRouter } from "next/navigation";
import { ArrowLeftIcon } from "@heroicons/react/24/solid";

export default function Back() {
  const router = useRouter();

  function goBack() {
    if (window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/");
  }

  return (
    <button
      onClick={goBack}
      className="flex items-center text-gray-700 mb-4 active:scale-95 transition"
    >
      <ArrowLeftIcon className="h-6 w-6 mr-2" />
      Back
    </button>
  );
}
