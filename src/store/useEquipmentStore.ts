import { create } from "zustand";
import type { Equipment, EquipmentUsage, User } from "../types";
import { mockEquipments, mockEquipmentUsages, mockUsers } from "../mock/data";

interface EquipmentState {
  equipments: Equipment[];
  usages: EquipmentUsage[];
  getEquipmentById: (id: string) => Equipment | undefined;
  getUserUsages: (userId: string) => EquipmentUsage[];
  getVisibleUsages: (user: User) => EquipmentUsage[];
  scheduleUsage: (
    equipmentId: string,
    userId: string,
    start: string,
    end: string
  ) => EquipmentUsage;
  startUsage: (usageId: string) => void;
  endUsage: (usageId: string) => void;
  checkTimeout: () => void;
  recommendTimeSlots: (equipmentId: string, hours: number) => string[];
}

export const useEquipmentStore = create<EquipmentState>((set, get) => ({
  equipments: mockEquipments,
  usages: mockEquipmentUsages,
  getEquipmentById: (id) => get().equipments.find((e) => e.id === id),
  getUserUsages: (userId) => get().usages.filter((u) => u.userId === userId),
  getVisibleUsages: (user) => {
    const { usages } = get();
    if (user.role === "student") {
      return usages.filter((u) => u.userId === user.id);
    }
    if (user.role === "advisor") {
      const studentIds = mockUsers
        .filter((u) => u.advisorId === user.id)
        .map((u) => u.id);
      return usages.filter(
        (u) => u.userId === user.id || studentIds.includes(u.userId)
      );
    }
    return usages;
  },
  scheduleUsage: (equipmentId, userId, start, end) => {
    const id = `eu${Date.now()}`;
    const newUsage: EquipmentUsage = {
      id,
      equipmentId,
      userId,
      scheduledStart: start,
      scheduledEnd: end,
      status: "scheduled",
      cost: 0,
    };
    set((state) => ({
      usages: [...state.usages, newUsage],
      equipments: state.equipments.map((e) =>
        e.id === equipmentId
          ? { ...e, queueCount: e.queueCount + 1 }
          : e
      ),
    }));
    return newUsage;
  },
  startUsage: (usageId) => {
    set((state) => ({
      usages: state.usages.map((u) =>
        u.id === usageId
          ? { ...u, status: "active", actualStart: new Date().toISOString() }
          : u
      ),
    }));
  },
  endUsage: (usageId) => {
    const usage = get().usages.find((u) => u.id === usageId);
    if (!usage) return;
    const eq = get().getEquipmentById(usage.equipmentId);
    const start = usage.actualStart
      ? new Date(usage.actualStart)
      : new Date(usage.scheduledStart);
    const end = new Date();
    const hours = Math.max(0.5, Math.round(((end.getTime() - start.getTime()) / 3600000) * 2) / 2);
    const cost = (eq?.hourlyRate || 100) * hours;
    set((state) => ({
      usages: state.usages.map((u) =>
        u.id === usageId
          ? { ...u, status: "completed", actualEnd: end.toISOString(), cost }
          : u
      ),
      equipments: state.equipments.map((e) =>
        e.id === usage.equipmentId
          ? { ...e, queueCount: Math.max(0, e.queueCount - 1) }
          : e
      ),
    }));
  },
  checkTimeout: () => {
    const now = new Date();
    set((state) => ({
      usages: state.usages.map((u) => {
        if (u.status === "scheduled") {
          const scheduled = new Date(u.scheduledStart);
          const diff = now.getTime() - scheduled.getTime();
          if (diff > 15 * 60 * 1000) {
            return { ...u, status: "timeout" as const };
          }
        }
        return u;
      }),
    }));
  },
  recommendTimeSlots: (equipmentId, hours) => {
    const slots: string[] = [];
    const base = new Date();
    base.setMinutes(0, 0, 0);
    for (let i = 0; i < 6; i++) {
      base.setHours(base.getHours() + 2);
      slots.push(base.toISOString().slice(0, 16));
    }
    return slots;
  },
}));
