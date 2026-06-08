import { create } from "zustand";
import type { Lab, Reservation, LabType, User } from "../types";
import { mockLabs, mockReservations, mockUsers } from "../mock/data";

function generateQrCode(labId: string, startTime: string, userId: string): string {
  return `RES-${labId.slice(-3).toUpperCase()}-${new Date(startTime).toISOString().slice(0, 10).replace(/-/g, "")}-${userId.slice(-3).toUpperCase()}`;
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
  ) => Reservation;
  cancelReservation: (reservationId: string) => void;
  approveReservation: (reservationId: string) => void;
  rejectReservation: (reservationId: string, reason: string) => void;
  confirmTrainingPassed: (reservationId: string) => void;
  getPendingAdvisorReservations: (advisorId: string) => Reservation[];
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
    return newReservation;
  },
  cancelReservation: (reservationId) => {
    set((state) => ({
      reservations: state.reservations.map((r) =>
        r.id === reservationId ? { ...r, status: "cancelled" } : r
      ),
    }));
  },
  approveReservation: (reservationId) => {
    set((state) => ({
      reservations: state.reservations.map((r) => {
        if (r.id === reservationId && r.status === "pending_advisor") {
          return {
            ...r,
            status: "confirmed",
            qrCode: generateQrCode(r.labId, r.startTime, r.userId),
            advisorApproval: true,
            advisorApprovalTime: new Date().toISOString(),
          };
        }
        return r;
      }),
    }));
  },
  rejectReservation: (reservationId, reason) => {
    set((state) => ({
      reservations: state.reservations.map((r) => {
        if (r.id === reservationId && r.status === "pending_advisor") {
          return {
            ...r,
            status: "rejected",
            rejectReason: reason,
          };
        }
        return r;
      }),
    }));
  },
  confirmTrainingPassed: (reservationId) => {
    set((state) => ({
      reservations: state.reservations.map((r) => {
        if (r.id === reservationId && r.status === "pending_training") {
          return {
            ...r,
            status: "confirmed",
            qrCode: generateQrCode(r.labId, r.startTime, r.userId),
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
