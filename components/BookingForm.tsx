"use client";

import { useState, useEffect } from "react";
import { X, Loader2, Calendar, User, MapPin } from "lucide-react";
import { createBooking, updateBooking, type Billboard, type Booking } from "@/app/actions";

type BookingFormProps = {
  billboardId: string;
  billboards: Billboard[];
  booking?: Booking | null;
  onClose: () => void;
};

function formatDateForInput(date: Date): string {
  const d = new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function BookingForm({ billboardId, billboards, booking, onClose }: BookingFormProps) {
  const [advertiserName, setAdvertiserName] = useState(booking?.advertiserName || "");
  const [startDate, setStartDate] = useState(
    booking?.startDate ? formatDateForInput(new Date(booking.startDate)) : ""
  );
  const [endDate, setEndDate] = useState(
    booking?.endDate ? formatDateForInput(new Date(booking.endDate)) : ""
  );
  const [selectedBillboardId, setSelectedBillboardId] = useState(booking?.billboardId || billboardId);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = !!booking;

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const result = isEditing && booking
      ? await updateBooking(booking.id, {
          advertiserName,
          startDate,
          endDate,
          billboardId: selectedBillboardId,
        })
      : await createBooking({
          advertiserName,
          startDate,
          endDate,
          billboardId: selectedBillboardId,
        });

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
          <h2 className="text-xl font-semibold">
            {isEditing ? "Редактирование заявки" : "Новая заявка"}
          </h2>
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
              <User size={14} className="inline mr-2" />
              Рекламодатель
            </label>
            <input
              type="text"
              value={advertiserName}
              onChange={(e) => setAdvertiserName(e.target.value)}
              placeholder="Название компании..."
              className="w-full px-4 py-3 bg-[var(--background)] border border-[var(--card-border)] rounded-xl text-[var(--foreground)] placeholder:text-[var(--muted)]"
              required
            />
          </div>

          {isEditing && billboards.length > 1 && (
            <div>
              <label className="block text-sm font-medium text-[var(--muted)] mb-2">
                <MapPin size={14} className="inline mr-2" />
                Биллборд
              </label>
              <select
                value={selectedBillboardId}
                onChange={(e) => setSelectedBillboardId(e.target.value)}
                className="w-full px-4 py-3 bg-[var(--background)] border border-[var(--card-border)] rounded-xl text-[var(--foreground)]"
              >
                {billboards.map((b) => (
                  <option key={b.id} value={b.id}>{b.address}</option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-[var(--muted)] mb-2">
                <Calendar size={14} className="inline mr-2" />
                Дата начала
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-4 py-3 bg-[var(--background)] border border-[var(--card-border)] rounded-xl text-[var(--foreground)]"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--muted)] mb-2">
                <Calendar size={14} className="inline mr-2" />
                Дата окончания
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate}
                className="w-full px-4 py-3 bg-[var(--background)] border border-[var(--card-border)] rounded-xl text-[var(--foreground)]"
                required
              />
            </div>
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
              disabled={isLoading}
              className="flex-1 px-4 py-3 bg-[var(--primary)] hover:bg-[var(--primary-hover)] disabled:opacity-50 text-white font-medium rounded-xl flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  {isEditing ? "Сохранение..." : "Создание..."}
                </>
              ) : (
                isEditing ? "Сохранить" : "Создать заявку"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
