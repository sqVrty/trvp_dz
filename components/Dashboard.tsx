"use client";

import { Billboard } from "@/app/actions";
import { BillboardCard } from "./BillboardCard";
import { AddBillboardForm } from "./AddBillboardForm";
import { LayoutGrid, MapPin } from "lucide-react";

type DashboardProps = {
  billboards: Billboard[];
};

export function Dashboard({ billboards }: DashboardProps) {
  const totalBookings = billboards.reduce((sum, b) => sum + b.bookings.length, 0);

  return (
    <div className="min-h-screen">
      <header className="border-b border-[var(--card-border)] bg-[var(--card-bg)]/50 backdrop-blur-lg sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold gradient-text">
                Управление биллбордами
              </h1>
              <p className="text-[var(--muted)] mt-1">
                Рекламные конструкции и заявки на размещение
              </p>
            </div>

            <div className="flex gap-6">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-[var(--primary)]/20 rounded-xl">
                  <MapPin size={20} className="text-[var(--primary)]" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{billboards.length}</p>
                  <p className="text-sm text-[var(--muted)]">Биллбордов</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="p-3 bg-[var(--accent)]/20 rounded-xl">
                  <LayoutGrid size={20} className="text-[var(--accent)]" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{totalBookings}</p>
                  <p className="text-sm text-[var(--muted)]">Заявок</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <AddBillboardForm />

        {billboards.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {billboards.map((billboard) => (
              <BillboardCard
                key={billboard.id}
                billboard={billboard}
                allBillboards={billboards}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="p-6 bg-[var(--card-bg)] rounded-full mb-6">
              <MapPin size={48} className="text-[var(--muted)]" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Пока нет биллбордов</h2>
            <p className="text-[var(--muted)] max-w-md">
              Добавьте первый биллборд с помощью формы выше, чтобы начать управлять заявками на рекламу.
            </p>
          </div>
        )}
      </main>

      <footer className="border-t border-[var(--card-border)] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-[var(--muted)]">
            Система управления биллбордами — Next.js, Prisma, SQLite
          </p>
        </div>
      </footer>
    </div>
  );
}
