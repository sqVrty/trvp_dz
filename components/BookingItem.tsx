"use client";

import { useState } from "react";
import { Trash2, Pencil, Calendar, Loader2 } from "lucide-react";
import { deleteBooking, type Booking, type Billboard } from "@/app/actions";
import { BookingForm } from "./BookingForm";

type BookingItemProps = {
  booking: Booking;
  billboardId: string;
  billboards: Billboard[];
};

function formatDate(date: Date): string {
  const d = new Date(date);
  return d.toLocaleDateString("ru-RU", { day: "numeric", month: "short", year: "numeric" });
}

export function BookingItem({ booking, billboardId, billboards }: BookingItemProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);

  const handleDelete = async () => {
    if (!confirm("Удалить эту заявку?")) return;

    setIsDeleting(true);
    const result = await deleteBooking(booking.id);
    if (!result.success) {
      alert(result.error);
    }
    setIsDeleting(false);
  };

  return (
    <>
      <div className="booking-item group flex items-center justify-between p-4 bg-[var(--background)] rounded-xl border border-[var(--card-border)]">
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-[var(--foreground)] truncate">
            {booking.advertiserName}
          </h4>
          <div className="flex items-center gap-2 mt-1 text-sm text-[var(--muted)]">
            <Calendar size={14} className="text-[var(--primary)]" />
            <span>
              {formatDate(booking.startDate)} — {formatDate(booking.endDate)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => setShowEditForm(true)}
            className="p-2 hover:bg-[var(--primary)]/20 text-[var(--primary)] rounded-lg transition-colors"
            title="Редактировать"
          >
            <Pencil size={16} />
          </button>
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="p-2 hover:bg-[var(--danger)]/20 text-[var(--danger)] rounded-lg transition-colors disabled:opacity-50"
            title="Удалить"
          >
            {isDeleting ? <Loader2 size={16} className="animate-spin" /> : <Trash2 size={16} />}
          </button>
        </div>
      </div>

      {showEditForm && (
        <BookingForm
          billboardId={billboardId}
          billboards={billboards}
          booking={booking}
          onClose={() => setShowEditForm(false)}
        />
      )}
    </>
  );
}
