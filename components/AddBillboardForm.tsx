"use client";

import { useState } from "react";
import { Plus, Loader2 } from "lucide-react";
import { createBillboard } from "@/app/actions";

export function AddBillboardForm() {
  const [address, setAddress] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.trim()) return;

    setIsLoading(true);
    setError(null);

    const result = await createBillboard(address);
    
    if (result.success) {
      setAddress("");
    } else {
      setError(result.error);
    }
    
    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="mb-8">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Введите адрес биллборда..."
            className="w-full px-4 py-3 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl text-[var(--foreground)] placeholder:text-[var(--muted)] focus:border-[var(--primary)]"
            disabled={isLoading}
          />
        </div>
        <button
          type="submit"
          disabled={isLoading || !address.trim()}
          className="px-6 py-3 bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium rounded-xl flex items-center justify-center gap-2 min-w-[180px]"
        >
          {isLoading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Добавление...
            </>
          ) : (
            <>
              <Plus size={18} />
              Добавить биллборд
            </>
          )}
        </button>
      </div>
      {error && <p className="mt-2 text-[var(--danger)] text-sm">{error}</p>}
    </form>
  );
}
