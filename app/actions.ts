"use server";

import { prisma } from "@/lib/db";
import { MIN_RENT_DAYS, MAX_RENT_DAYS } from "@/lib/constants";
import { revalidatePath } from "next/cache";

export type Billboard = {
  id: string;
  address: string;
  bookings: Booking[];
};

export type Booking = {
  id: string;
  advertiserName: string;
  startDate: Date;
  endDate: Date;
  billboardId: string;
};

export type CreateBookingData = {
  advertiserName: string;
  startDate: string;
  endDate: string;
  billboardId: string;
};

export type UpdateBookingData = {
  advertiserName?: string;
  startDate?: string;
  endDate?: string;
  billboardId?: string;
};

type ActionResult<T> = 
  | { success: true; data: T }
  | { success: false; error: string };

function calculateDaysCount(start: Date, end: Date): number {
  const msPerDay = 1000 * 60 * 60 * 24;
  const diffMs = end.getTime() - start.getTime();
  return Math.floor(diffMs / msPerDay);
}

function validateRentDuration(startDate: Date, endDate: Date): string | null {
  const rentDurationInDays = calculateDaysCount(startDate, endDate);

  if (rentDurationInDays < MIN_RENT_DAYS || rentDurationInDays > MAX_RENT_DAYS) {
    return `Длительность аренды должна быть от ${MIN_RENT_DAYS} до ${MAX_RENT_DAYS} дней. Текущая: ${rentDurationInDays} дн.`;
  }
  return null;
}

async function checkDateOverlap(
  billboardId: string,
  newStart: Date,
  newEnd: Date,
  excludeBookingId?: string
): Promise<string | null> {
  const existingBookings = await prisma.booking.findMany({
    where: {
      billboardId,
      ...(excludeBookingId && { id: { not: excludeBookingId } }),
    },
  });

  for (const existing of existingBookings) {
    const existingStart = new Date(existing.startDate);
    const existingEnd = new Date(existing.endDate);

    // Проверка пересечения: existing.start <= new.end AND existing.end >= new.start
    const isOverlapping = existingStart <= newEnd && existingEnd >= newStart;

    if (isOverlapping) {
      return "На выбранные даты уже есть заявка (пересечение дат)";
    }
  }
  return null;
}

export async function getBillboardsWithBookings(): Promise<Billboard[]> {
  return prisma.billboard.findMany({
    include: {
      bookings: { orderBy: { startDate: "asc" } },
    },
    orderBy: { address: "asc" },
  });
}

export async function createBillboard(address: string): Promise<ActionResult<Billboard>> {
  try {
    if (!address?.trim()) {
      return { success: false, error: "Укажите адрес биллборда" };
    }

    const billboard = await prisma.billboard.create({
      data: { address: address.trim() },
      include: { bookings: true },
    });

    revalidatePath("/");
    return { success: true, data: billboard };
  } catch (error) {
    return { success: false, error: "Ошибка при создании биллборда" };
  }
}

export async function deleteBillboard(id: string): Promise<ActionResult<void>> {
  try {
    await prisma.billboard.delete({ where: { id } });
    revalidatePath("/");
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: "Ошибка при удалении биллборда" };
  }
}

export async function updateBillboard(id: string, address: string): Promise<ActionResult<Billboard>> {
  try {
    if (!address?.trim()) {
      return { success: false, error: "Укажите адрес биллборда" };
    }

    const billboard = await prisma.billboard.update({
      where: { id },
      data: { address: address.trim() },
      include: { bookings: true },
    });

    revalidatePath("/");
    return { success: true, data: billboard };
  } catch (error) {
    return { success: false, error: "Ошибка при обновлении биллборда" };
  }
}

export async function createBooking(data: CreateBookingData): Promise<ActionResult<Booking>> {
  try {
    const { advertiserName, startDate, endDate, billboardId } = data;

    if (!advertiserName?.trim()) {
      return { success: false, error: "Укажите название рекламодателя" };
    }

    if (!startDate || !endDate) {
      return { success: false, error: "Укажите даты начала и окончания аренды" };
    }

    const billboard = await prisma.billboard.findUnique({ where: { id: billboardId } });
    if (!billboard) {
      return { success: false, error: "Биллборд не найден" };
    }

    const parsedStart = new Date(startDate);
    const parsedEnd = new Date(endDate);

    if (parsedStart >= parsedEnd) {
      return { success: false, error: "Дата окончания должна быть позже даты начала" };
    }

    const durationError = validateRentDuration(parsedStart, parsedEnd);
    if (durationError) {
      return { success: false, error: durationError };
    }

    const overlapError = await checkDateOverlap(billboardId, parsedStart, parsedEnd);
    if (overlapError) {
      return { success: false, error: overlapError };
    }

    const booking = await prisma.booking.create({
      data: {
        advertiserName: advertiserName.trim(),
        startDate: parsedStart,
        endDate: parsedEnd,
        billboardId,
      },
    });

    revalidatePath("/");
    return { success: true, data: booking };
  } catch (error) {
    return { success: false, error: "Ошибка при создании заявки" };
  }
}

export async function deleteBooking(id: string): Promise<ActionResult<void>> {
  try {
    await prisma.booking.delete({ where: { id } });
    revalidatePath("/");
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: "Ошибка при удалении заявки" };
  }
}

export async function updateBooking(id: string, data: UpdateBookingData): Promise<ActionResult<Booking>> {
  try {
    const existingBooking = await prisma.booking.findUnique({ where: { id } });
    if (!existingBooking) {
      return { success: false, error: "Заявка не найдена" };
    }

    const advertiserName = data.advertiserName?.trim() || existingBooking.advertiserName;
    const startDate = data.startDate ? new Date(data.startDate) : existingBooking.startDate;
    const endDate = data.endDate ? new Date(data.endDate) : existingBooking.endDate;
    const billboardId = data.billboardId || existingBooking.billboardId;

    if (!advertiserName) {
      return { success: false, error: "Укажите название рекламодателя" };
    }

    if (data.billboardId && data.billboardId !== existingBooking.billboardId) {
      const targetBillboard = await prisma.billboard.findUnique({ where: { id: data.billboardId } });
      if (!targetBillboard) {
        return { success: false, error: "Целевой биллборд не найден" };
      }
    }

    if (startDate >= endDate) {
      return { success: false, error: "Дата окончания должна быть позже даты начала" };
    }

    const durationError = validateRentDuration(startDate, endDate);
    if (durationError) {
      return { success: false, error: durationError };
    }

    const overlapError = await checkDateOverlap(billboardId, startDate, endDate, id);
    if (overlapError) {
      return { success: false, error: overlapError };
    }

    const booking = await prisma.booking.update({
      where: { id },
      data: { advertiserName, startDate, endDate, billboardId },
    });

    revalidatePath("/");
    return { success: true, data: booking };
  } catch (error) {
    return { success: false, error: "Ошибка при обновлении заявки" };
  }
}
