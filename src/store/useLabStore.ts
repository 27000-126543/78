import { create } from "zustand";
import type { Lab, Reservation, LabType, User } from "../types";
import { mockLabs, mockReservations, mockUsers } from "../mock/data";

function generateQrCode(labId: string, startTime: string, userId: string): string {
  return `RES-${labId.slice(-3).toUpperCase()}-${new Date(startTime).toISOString().slice(0, 10).replace(/-/g, "")}-${userId.slice(-3).toUpperCase()}`;
}

function isSameDay(d1: Date, d2: Date): boolean {
  return d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();
}

interface BillingReservation extends Reservation {
  lab?: Lab;
  user?: User;
}

interface LabState {
  labs: Lab[];
  reservations: Reservation[];
  selectedType: LabType | "all";
  getLabsByType: (type: LabType | "all") => Lab[];
  getLabById: (id: string) => Lab | undefined;
  getUserReservations: (userId: string) => Reservation[];
  getVisibleReservations: (user: User) => Reservation[];
  createReservation: (
    data: Omit<Reservation, "id" | "qrCode" | "createdAt" | "status">,
    labType: LabType,
    userCleanCert: boolean,
    userCleanCertExpiry?: string
  ) => { success: boolean; reservation?: Reservation; error?: string };
  cancelReservation: (reservationId: string, cancellerId: string, reason?: string) => void;
  approveReservation: (reservationId: string, approverId: string) => void;
  rejectReservation: (reservationId: string, reason: string, rejecterId: string) => void;
  confirmTrainingPassed: (reservationId: string, approverId: string) => { success: boolean; userId?: string };
  rescheduleReservation: (reservationId: string, newStartTime: string, newEndTime: string) => { success: boolean; error?: string };
  getBillingReservations: (filters?: { labId?: string; userId?: string; dateFrom?: string; dateTo?: string }) => BillingReservation[];
  toggleReservationSettled: (reservationId: string) => void;
  getPendingAdvisorReservations: (advisorId: string) => Reservation[];
  getPendingTrainingReservations: () => Reservation[];
  getProcessedReservations: (userId: string, userRole: string) => Reservation[];
  checkConflict: (labId: string, startTime: string, endTime: string, excludeId?: string) => { conflict: boolean; reservation?: Reservation };
  getOccupiedSlots: (labId: string, dateStr: string) => number[];
  setSelectedType: (type: LabType | "all") => void;
  recommendLabs: (type: LabType, durationHours: number) => Lab[];
}

export const useLabStore = create<LabState>((set, get) => ({
  labs: mockLabs,
  reservations: mockReservations,
  selectedType: "all",
  getLabsByType: (type) =>
    type === "all" ? get().labs : get().labs.filter((l) => l.type === type),
  getLabById: (id) => get().labs.find((l) => l.id === id),
  getUserReservations: (userId) =>
    get().reservations.filter((r) => r.userId === userId),
  getVisibleReservations: (user) => {
    const { reservations, labs } = get();
    if (user.role === "student") {
      return reservations.filter((r) => r.userId === user.id);
    }
    if (user.role === "advisor") {
      const studentIds = mockUsers
        .filter((u) => u.advisorId === user.id)
        .map((u) => u.id);
      return reservations.filter(
        (r) => r.userId === user.id || studentIds.includes(r.userId)
      );
    }
    if (user.role === "labAdmin") {
      const collegeLabs = labs
        .filter((l) => l.college === user.college)
        .map((l) => l.id);
      return reservations.filter((r) => collegeLabs.includes(r.labId));
    }
    return reservations;
  },
  createReservation: (data, labType, userCleanCert, userCleanCertExpiry) => {
    const { checkConflict } = get();
    const conflict = checkConflict(data.labId, data.startTime, data.endTime);
    if (conflict.conflict) {
      return { success: false, error: "时段冲突" };
    }

    const id = `r${Date.now()}`;
    let status: Reservation["status"];
    let qrCode: string;

    if (labType === "normal") {
      status = "confirmed";
      qrCode = generateQrCode(data.labId, data.startTime, data.userId);
    } else if (labType === "precision") {
      status = "pending_advisor";
      qrCode = "";
    } else {
      if (userCleanCert && userCleanCertExpiry) {
        const now = new Date();
        const expiry = new Date(userCleanCertExpiry);
        if (expiry > now) {
          status = "confirmed";
          qrCode = generateQrCode(data.labId, data.startTime, data.userId);
        } else {
          status = "pending_training";
          qrCode = "";
        }
      } else {
        status = "pending_training";
        qrCode = "";
      }
    }

    const newReservation: Reservation = {
      ...data,
      id,
      qrCode,
      status,
      createdAt: new Date().toISOString(),
    };
    set((state) => ({
      reservations: [...state.reservations, newReservation],
    }));
    return { success: true, reservation: newReservation };
  },
  cancelReservation: (reservationId, cancellerId, reason) => {
    set((state) => ({
      reservations: state.reservations.map((r) =>
        r.id === reservationId
          ? {
              ...r,
              status: "cancelled",
              cancelledBy: cancellerId,
              cancelledAt: new Date().toISOString(),
              cancelledReason: reason,
              originalTotalCost: r.totalCost,
            }
          : r
      ),
    }));
  },
  approveReservation: (reservationId, approverId) => {
    const { getLabById } = get();
    set((state) => ({
      reservations: state.reservations.map((r) => {
        if (r.id === reservationId && r.status === "pending_advisor") {
          const lab = getLabById(r.labId);
          const hours = (new Date(r.endTime).getTime() - new Date(r.startTime).getTime()) / 3600000;
          const totalCost = lab ? hours * lab.hourlyRate : r.totalCost;
          return {
            ...r,
            status: "confirmed",
            qrCode: generateQrCode(r.labId, r.startTime, r.userId),
            advisorApproval: true,
            advisorApprovalTime: new Date().toISOString(),
            advisorApproverId: approverId,
            totalCost,
          };
        }
        return r;
      }),
    }));
  },
  rejectReservation: (reservationId, reason, rejecterId) => {
    set((state) => ({
      reservations: state.reservations.map((r) => {
        if (r.id === reservationId && r.status === "pending_advisor") {
          return {
            ...r,
            status: "rejected",
            rejectReason: reason,
            rejectedBy: rejecterId,
            rejectedAt: new Date().toISOString(),
          };
        }
        return r;
      }),
    }));
  },
  confirmTrainingPassed: (reservationId, approverId) => {
    const { getLabById, reservations } = get();
    const target = reservations.find((r) => r.id === reservationId && r.status === "pending_training");
    if (!target) return { success: false };
    set((state) => ({
      reservations: state.reservations.map((r) => {
        if (r.id === reservationId && r.status === "pending_training") {
          const lab = getLabById(r.labId);
          const hours = (new Date(r.endTime).getTime() - new Date(r.startTime).getTime()) / 3600000;
          const totalCost = lab ? hours * lab.hourlyRate : r.totalCost;
          return {
            ...r,
            status: "confirmed",
            qrCode: generateQrCode(r.labId, r.startTime, r.userId),
            trainingApprovedBy: approverId,
            trainingApprovalTime: new Date().toISOString(),
            totalCost,
          };
        }
        return r;
      }),
    }));
    return { success: true, userId: target.userId };
  },
  rescheduleReservation: (reservationId, newStartTime, newEndTime) => {
    const { reservations, checkConflict, getLabById } = get();
    const reservation = reservations.find((r) => r.id === reservationId);
    if (!reservation) return { success: false, error: "预约不存在" };
    const conflict = checkConflict(reservation.labId, newStartTime, newEndTime, reservationId);
    if (conflict.conflict) return { success: false, error: "新时段与其他预约冲突" };
    const lab = getLabById(reservation.labId);
    const start = new Date(newStartTime).getTime();
    const end = new Date(newEndTime).getTime();
    const hours = (end - start) / 3600000;
    const totalCost = lab ? hours * lab.hourlyRate : reservation.totalCost;
    set((state) => ({
      reservations: state.reservations.map((r) =>
        r.id === reservationId
          ? {
              ...r,
              startTime: newStartTime,
              endTime: newEndTime,
              totalCost,
              qrCode: r.qrCode ? generateQrCode(r.labId, newStartTime, r.userId) : r.qrCode,
            }
          : r
      ),
    }));
    return { success: true };
  },
  getBillingReservations: (filters) => {
    const { reservations, labs } = get();
    let list = reservations.filter((r) =>
      r.status === "confirmed" || r.status === "completed" || r.status === "cancelled"
    );
    if (filters?.labId) list = list.filter((r) => r.labId === filters.labId);
    if (filters?.userId) list = list.filter((r) => r.userId === filters.userId);
    if (filters?.dateFrom) {
      const from = new Date(filters.dateFrom).getTime();
      list = list.filter((r) => new Date(r.startTime).getTime() >= from);
    }
    if (filters?.dateTo) {
      const to = new Date(filters.dateTo).getTime();
      list = list.filter((r) => new Date(r.startTime).getTime() <= to);
    }
    return list.map((r) => ({
      ...r,
      lab: labs.find((l) => l.id === r.labId),
      user: mockUsers.find((u) => u.id === r.userId),
    }));
  },
  toggleReservationSettled: (reservationId) => {
    set((state) => ({
      reservations: state.reservations.map((r) =>
        r.id === reservationId ? { ...r, settled: !r.settled } : r
      ),
    }));
  },
  getPendingAdvisorReservations: (advisorId) => {
    const studentIds = mockUsers
      .filter((u) => u.advisorId === advisorId)
      .map((u) => u.id);
    return get().reservations.filter(
      (r) => r.status === "pending_advisor" && studentIds.includes(r.userId)
    );
  },
  getPendingTrainingReservations: () => {
    return get().reservations.filter((r) => r.status === "pending_training");
  },
  getProcessedReservations: (userId, userRole) => {
    const { reservations } = get();
    return reservations.filter((r) => {
      if (r.status === "confirmed") {
        if (userRole === "advisor" && r.advisorApproverId === userId) return true;
        if ((userRole === "labAdmin" || userRole === "safetyOfficer" || userRole === "dean") && r.trainingApprovedBy === userId) return true;
      }
      if (r.status === "rejected" && r.rejectedBy === userId) return true;
      return false;
    });
  },
  checkConflict: (labId, startTime, endTime, excludeId) => {
    const { reservations } = get();
    const start = new Date(startTime).getTime();
    const end = new Date(endTime).getTime();
    for (const r of reservations) {
      if (r.id === excludeId) continue;
      if (r.labId !== labId) continue;
      if (r.status === "cancelled" || r.status === "rejected") continue;
      const rStart = new Date(r.startTime).getTime();
      const rEnd = new Date(r.endTime).getTime();
      if (start < rEnd && end > rStart) {
        return { conflict: true, reservation: r };
      }
    }
    return { conflict: false };
  },
  getOccupiedSlots: (labId, dateStr) => {
    const { reservations } = get();
    const targetDate = new Date(dateStr);
    const slots: number[] = [];
    for (const r of reservations) {
      if (r.labId !== labId) continue;
      if (r.status === "cancelled" || r.status === "rejected") continue;
      const rStart = new Date(r.startTime);
      const rEnd = new Date(r.endTime);
      if (!isSameDay(rStart, targetDate) && !isSameDay(rEnd, targetDate)) continue;
      const dayStart = new Date(targetDate);
      dayStart.setHours(8, 0, 0, 0);
      const dayEnd = new Date(targetDate);
      dayEnd.setHours(22, 0, 0, 0);
      const overlapStart = new Date(Math.max(rStart.getTime(), dayStart.getTime()));
      const overlapEnd = new Date(Math.min(rEnd.getTime(), dayEnd.getTime()));
      if (overlapStart >= overlapEnd) continue;
      const startHour = overlapStart.getHours();
      const endHour = Math.ceil(overlapEnd.getTime() / 3600000) - Math.floor(overlapEnd.getTime() / 3600000) > 0
        ? overlapEnd.getHours() + 1
        : overlapEnd.getHours();
      for (let h = startHour; h < endHour && h < 22; h++) {
        if (h >= 8 && !slots.includes(h)) {
          slots.push(h);
        }
      }
    }
    return slots.sort((a, b) => a - b);
  },
  setSelectedType: (type) => set({ selectedType: type }),
  recommendLabs: (type, durationHours) => {
    const typedLabs = get()
      .getLabsByType(type)
      .filter((l) => l.currentOccupancy < l.capacity);
    return [...typedLabs].sort((a, b) => {
      const scoreA =
        (1 - a.currentOccupancy / a.capacity) * 0.6 +
        (durationHours < 4 ? (a.hourlyRate < 100 ? 0.4 : 0.2) : 0.4);
      const scoreB =
        (1 - b.currentOccupancy / b.capacity) * 0.6 +
        (durationHours < 4 ? (b.hourlyRate < 100 ? 0.4 : 0.2) : 0.4);
      return scoreB - scoreA;
    });
  },
}));
