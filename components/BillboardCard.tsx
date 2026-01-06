"use client";

import { useState } from "react";
import { MapPin, Trash2, Pencil, Plus, CalendarDays, Loader2 } from "lucide-react";
import { deleteBillboard, type Billboard } from "@/app/actions";
import { BookingItem } from "./BookingItem";
import { BookingForm } from "./BookingForm";
import { EditBillboardModal } from "./EditBillboardModal";

type BillboardCardProps = {
  billboard: Billboard;
  allBillboards: Billboard[];
};

export function BillboardCard({ billboard, allBillboards }: BillboardCardProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const handleDelete = async () => {
    const count = billboard.bookings.length;
    const msg = count > 0
      ? `У этого биллборда ${count} заявок. Удалить биллборд и все связанные заявки?`
      : "Удалить этот биллборд?";

    if (!confirm(msg)) return;

    setIsDeleting(true);
    const result = await deleteBillboard(billboard.id);
    if (!result.success) {
      alert(result.error);
    }
    setIsDeleting(false);
  };

  const bookingsLabel = billboard.bookings.length === 1
    ? "заявка"
    : billboard.bookings.length >= 2 && billboard.bookings.length <= 4
      ? "заявки"
      : "заявок";

  return (
    <>
      <div className="billboard-card bg-[var(--card-bg)] border border-[var(--card-border)] rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-[var(--card-border)]">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <MapPin size={18} className="text-[var(--primary)] flex-shrink-0" />
                <h3 className="text-lg font-semibold truncate">{billboard.address}</h3>
              </div>
              <p className="text-sm text-[var(--muted)]">
                {billboard.bookings.length} {bookingsLabel}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowEditModal(true)}
                className="p-2 hover:bg-[var(--primary)]/20 text-[var(--primary)] rounded-lg transition-colors"
                title="Редактировать"
              >
                <Pencil size={18} />
              </button>
              <button
                onClick={handleDelete}
                disabled={isDeleting}
                className="p-2 hover:bg-[var(--danger)]/20 text-[var(--danger)] rounded-lg transition-colors disabled:opacity-50"
                title="Удалить"
              >
                {isDeleting ? <Loader2 size={18} className="animate-spin" /> : <Trash2 size={18} />}
              </button>
            </div>
          </div>
        </div>

        <div className="p-6">
          {billboard.bookings.length > 0 ? (
            <div className="space-y-3 mb-4">
              {billboard.bookings.map((booking) => (
                <BookingItem
                  key={booking.id}
                  booking={booking}
                  billboardId={billboard.id}
                  billboards={allBillboards}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <CalendarDays size={40} className="text-[var(--muted)] mb-3" />
              <p className="text-[var(--muted)]">Нет заявок</p>
              <p className="text-sm text-[var(--muted)]/70">
                Добавьте первую заявку на размещение рекламы
              </p>
            </div>
          )}

          <button
            onClick={() => setShowBookingForm(true)}
            className="w-full py-3 px-4 bg-[var(--primary)]/10 hover:bg-[var(--primary)]/20 text-[var(--primary)] font-medium rounded-xl flex items-center justify-center gap-2 transition-colors"
          >
            <Plus size={18} />
            Добавить заявку
          </button>
        </div>
      </div>

      {showBookingForm && (
        <BookingForm
          billboardId={billboard.id}
          billboards={allBillboards}
          onClose={() => setShowBookingForm(false)}
        />
      )}

      {showEditModal && (
        <EditBillboardModal
          billboardId={billboard.id}
          currentAddress={billboard.address}
          onClose={() => setShowEditModal(false)}
        />
      )}
    </>
  );
}
