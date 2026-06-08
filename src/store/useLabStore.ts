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
    userCleanCert: boolean
  ) => { success: boolean; reservation?: Reservation; error?: string };
  cancelReservation: (reservationId: string) => void;
  approveReservation: (reservationId: string, approverId: string) => void;
  rejectReservation: (reservationId: string, reason: string, rejecterId: string) => void;
  confirmTrainingPassed: (reservationId: string, approverId: string) => void;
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
  createReservation: (data, labType, userCleanCert) => {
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
      if (userCleanCert) {
        status = "confirmed";
        qrCode = generateQrCode(data.labId, data.startTime, data.userId);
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
  cancelReservation: (reservationId) => {
    set((state) => ({
      reservations: state.reservations.map((r) =>
        r.id === reservationId ? { ...r, status: "cancelled" } : r
      ),
    }));
  },
  approveReservation: (reservationId, approverId) => {
    set((state) => ({
      reservations: state.reservations.map((r) => {
        if (r.id === reservationId && r.status === "pending_advisor") {
          return {
            ...r,
            status: "confirmed",
            qrCode: generateQrCode(r.labId, r.startTime, r.userId),
            advisorApproval: true,
            advisorApprovalTime: new Date().toISOString(),
            advisorApproverId: approverId,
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
    set((state) => ({
      reservations: state.reservations.map((r) => {
        if (r.id === reservationId && r.status === "pending_training") {
          return {
            ...r,
            status: "confirmed",
            qrCode: generateQrCode(r.labId, r.startTime, r.userId),
            trainingApprovedBy: approverId,
            trainingApprovalTime: new Date().toISOString(),
          };
        }
        return r;
      }),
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
