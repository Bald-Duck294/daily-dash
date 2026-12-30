"use client";

import React, { useState } from "react";
import { KeyRound, Copy, Check, ShieldAlert, X } from "lucide-react";
import toast from "react-hot-toast";

export default function BotKeyModal({ keyData, onClose }) {
  const [copied, setCopied] = useState(false);

  if (!keyData) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(keyData.bot_key);
      setCopied(true);
      toast.success("Bot key copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy key");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-800 p-6 shadow-2xl space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 flex items-center justify-center shrink-0">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                One-Time Bot API Key
              </h3>
              <p className="text-xs text-slate-500">
                Device:{" "}
                <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                  {keyData.device_code}
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="rounded-xl border border-amber-200 dark:border-amber-800/60 bg-amber-50/80 dark:bg-amber-950/30 p-3 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-200">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Save this key now—it will <strong>not</strong> be shown again. Paste it
            into the device setup webpage (<code className="font-mono">192.168.4.1</code>)
            or NVS for <code className="font-mono">x-bot-key</code> authentication.
          </span>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">
            Bot Key (x-bot-key)
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={keyData.bot_key || ""}
              className="flex-1 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#020617] px-3 py-2.5 text-xs font-mono text-slate-900 dark:text-slate-100 select-all"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shrink-0 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied" : "Copy Key"}
            </button>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-bold hover:opacity-90 cursor-pointer"
          >
            Done, I&apos;ve Saved It
          </button>
        </div>
      </div>
    </div>
  );
}
