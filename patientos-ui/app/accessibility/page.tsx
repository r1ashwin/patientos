"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Back from "../../components/Back";
import { apiUrl } from "../../lib/api";
import { getActiveUserId } from "../../lib/session";

type AccessibilityPrefs = {
  font_scale: number;
  voice_assist: boolean;
  language: string;
};

const DEFAULT_PREFS: AccessibilityPrefs = {
  font_scale: 1,
  voice_assist: false,
  language: "en",
};

export default function Accessibility() {
  const [prefs, setPrefs] = useState<AccessibilityPrefs>(DEFAULT_PREFS);
  const [status, setStatus] = useState("");

  const loadPreferences = async () => {
    try {
      const userId = getActiveUserId();
      const res = await axios.get(apiUrl(`/users/${userId}/accessibility`));
      setPrefs({ ...DEFAULT_PREFS, ...res.data.accessibility });
    } catch {
      setStatus("Could not load accessibility settings.");
    }
  };

  const savePreferences = async (nextPrefs: AccessibilityPrefs) => {
    setPrefs(nextPrefs);
    setStatus("");
    try {
      const userId = getActiveUserId();
      await axios.post(apiUrl(`/users/${userId}/accessibility`), nextPrefs);
      setStatus("Accessibility settings saved.");
    } catch {
      setStatus("Could not save accessibility settings.");
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadPreferences();
  }, []);

  useEffect(() => {
    document.body.classList.toggle("accessibility-large-text", prefs.font_scale > 1.05);
  }, [prefs.font_scale]);

  return (
    <div className="pb-10">
      <Back />
      <h1 className="text-2xl font-bold">Accessibility</h1>
      <p className="mt-2 text-gray-600">Tune readability and voice-assist preferences for care access.</p>

      <div className="mt-4 space-y-3 rounded-xl bg-white p-4 shadow">
        <label className="flex items-center justify-between rounded border p-3">
          <span className="font-medium">Large text mode</span>
          <input
            type="checkbox"
            checked={prefs.font_scale > 1.05}
            onChange={(e) =>
              void savePreferences({ ...prefs, font_scale: e.target.checked ? 1.12 : 1.0 })
            }
          />
        </label>

        <label className="flex items-center justify-between rounded border p-3">
          <span className="font-medium">Voice assist prompts</span>
          <input
            type="checkbox"
            checked={prefs.voice_assist}
            onChange={(e) => void savePreferences({ ...prefs, voice_assist: e.target.checked })}
          />
        </label>

        <label className="block rounded border p-3">
          <span className="font-medium">Preferred language</span>
          <select
            className="mt-2 w-full rounded border p-2"
            value={prefs.language}
            onChange={(e) => void savePreferences({ ...prefs, language: e.target.value })}
          >
            <option value="en">English</option>
            <option value="hi">Hindi</option>
            <option value="bn">Bengali</option>
            <option value="te">Telugu</option>
            <option value="ta">Tamil</option>
            <option value="gu">Gujarati</option>
            <option value="kn">Kannada</option>
            <option value="ml">Malayalam</option>
            <option value="mr">Marathi</option>
            <option value="pa">Punjabi</option>
            <option value="ur">Urdu</option>
          </select>
        </label>
        {status && <p className="text-sm text-gray-600">{status}</p>}
      </div>
    </div>
  );
}
