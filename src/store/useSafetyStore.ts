import { create } from "zustand";
import type { Hazard, Inspection, HazardLevel, HazardStatus } from "../types";
import { mockHazards, mockInspections } from "../mock/data";

interface SafetyState {
  hazards: Hazard[];
  inspections: Inspection[];
  getHazardById: (id: string) => Hazard | undefined;
  reportHazard: (
    data: Omit<Hazard, "id" | "status" | "escalated" | "createdAt">
  ) => Hazard;
  updateHazardStatus: (id: string, status: HazardStatus) => void;
  resolveHazard: (id: string, resolution: string) => void;
  checkAndEscalate: () => void;
  getActiveInspection: (inspectorId: string) => Inspection | undefined;
  startInspection: (inspectorId: string, route: string[]) => Inspection;
  checkpointScan: (
    inspectionId: string,
    checkpointQr: string
  ) => { success: boolean; message?: string };
}

function getDeadlineByLevel(level: HazardLevel): string {
  const now = new Date();
  let days: number;
  switch (level) {
    case "critical":
      days = 1;
      break;
    case "high":
      days = 3;
      break;
    case "medium":
      days = 7;
      break;
    case "low":
    default:
      days = 14;
      break;
  }
  now.setDate(now.getDate() + days);
  return now.toISOString();
}

export const useSafetyStore = create<SafetyState>((set, get) => ({
  hazards: mockHazards,
  inspections: mockInspections,
  getHazardById: (id) => get().hazards.find((h) => h.id === id),
  reportHazard: (data) => {
    const id = `h${Date.now()}`;
    const newHazard: Hazard = {
      ...data,
      id,
      status: "reported",
      escalated: false,
      createdAt: new Date().toISOString(),
      deadline: getDeadlineByLevel(data.level),
    };
    set((state) => ({ hazards: [...state.hazards, newHazard] }));
    return newHazard;
  },
  updateHazardStatus: (id, status) => {
    set((state) => ({
      hazards: state.hazards.map((h) =>
        h.id === id ? { ...h, status } : h
      ),
    }));
  },
  resolveHazard: (id, resolution) => {
    set((state) => ({
      hazards: state.hazards.map((h) =>
        h.id === id
          ? {
              ...h,
              status: "resolved",
              resolvedAt: new Date().toISOString(),
              resolution,
            }
          : h
      ),
    }));
  },
  checkAndEscalate: () => {
    const now = new Date();
    set((state) => ({
      hazards: state.hazards.map((h) => {
        if (
          (h.status === "reported" || h.status === "rectifying") &&
          !h.escalated &&
          new Date(h.deadline) < now
        ) {
          return { ...h, escalated: true, status: "escalated" };
        }
        return h;
      }),
    }));
  },
  getActiveInspection: (inspectorId) =>
    get().inspections.find(
      (i) => i.inspectorId === inspectorId && i.status !== "completed"
    ),
  startInspection: (inspectorId, route) => {
    const id = `i${Date.now()}`;
    const checkpoints = route.map((name, idx) => ({
      name,
      checked: false,
      qrCode: `CP-${idx + 1}`,
    }));
    const newInspection: Inspection = {
      id,
      route,
      inspectorId,
      checkpoints,
      status: "in_progress",
      date: new Date().toISOString().slice(0, 10),
    };
    set((state) => ({
      inspections: [...state.inspections, newInspection],
    }));
    return newInspection;
  },
  checkpointScan: (inspectionId, checkpointQr) => {
    const inspection = get().inspections.find((i) => i.id === inspectionId);
    if (!inspection) return { success: false, message: "巡检不存在" };
    const cp = inspection.checkpoints.find((c) => c.qrCode === checkpointQr);
    if (!cp) return { success: false, message: "检查点无效" };
    if (cp.checked) return { success: false, message: "该点已打卡" };
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    set((state) => ({
      inspections: state.inspections.map((i) => {
        if (i.id !== inspectionId) return i;
        const newCheckpoints = i.checkpoints.map((c) =>
          c.qrCode === checkpointQr
            ? { ...c, checked: true, time: timeStr }
            : c
        );
        const allChecked = newCheckpoints.every((c) => c.checked);
        return {
          ...i,
          checkpoints: newCheckpoints,
          status: allChecked ? "completed" : "in_progress",
          completedAt: allChecked ? new Date().toISOString() : undefined,
        };
      }),
    }));
    return { success: true };
  },
}));
