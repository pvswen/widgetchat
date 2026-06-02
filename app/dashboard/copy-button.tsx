"use client";

import { useState } from "react";

type CopyButtonProps = {
  value: string;
};

export function CopyButton({ value }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="h-10 rounded-md border border-line bg-white px-3 text-sm font-semibold text-foreground shadow-sm transition hover:border-brand hover:text-brand"
    >
      {copied ? "Copiado" : "Copiar"}
    </button>
  );
}
