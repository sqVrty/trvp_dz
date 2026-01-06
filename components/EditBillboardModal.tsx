"use client";

import { useState, useEffect } from "react";
import { X, Loader2, MapPin } from "lucide-react";
import { updateBillboard } from "@/app/actions";

type EditBillboardModalProps = {
  billboardId: string;
  currentAddress: string;
  onClose: () => void;
};

export function EditBillboardModal({ billboardId, currentAddress, onClose }: EditBillboardModalProps) {
  const [address, setAddress] = useState(currentAddress);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address.trim()) return;

    setIsLoading(true);
    setError(null);

    const result = await updateBillboard(billboardId, address);
    
    if (result.success) {
      onClose();
    } else {
      setError(result.error);
    }
    
    setIsLoading(false);
  };

  return (
    <div
      className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 modal-backdrop"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl w-full max-w-md modal-content">
        <div className="flex items-center justify-between p-6 border-b border-[var(--card-border)]">
          <h2 className="text-xl font-semibold">Редактирование биллборда</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[var(--card-border)] rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-[var(--muted)] mb-2">
              <MapPin size={14} className="inline mr-2" />
              Адрес биллборда
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Введите адрес..."
              className="w-full px-4 py-3 bg-[var(--background)] border border-[var(--card-border)] rounded-xl text-[var(--foreground)] placeholder:text-[var(--muted)]"
              required
              autoFocus
            />
          </div>

          {error && (
            <div className="p-4 bg-[var(--danger)]/10 border border-[var(--danger)]/30 rounded-xl">
              <p className="text-[var(--danger)] text-sm">{error}</p>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-[var(--card-border)] hover:bg-[var(--muted)]/30 text-[var(--foreground)] font-medium rounded-xl transition-colors"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={isLoading || !address.trim()}
              className="flex-1 px-4 py-3 bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-50 text-white font-medium rounded-xl flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Сохранение...
                </>
              ) : (
                "Сохранить"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
