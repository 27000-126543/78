import { create } from "zustand";
import type {
  Chemical,
  ChemicalRecord,
  PurchaseRequest,
  User,
} from "../types";
import {
  mockChemicals,
  mockChemicalRecords,
  mockPurchaseRequests,
  mockUsers,
  mockProjects,
} from "../mock/data";
import { useAuthStore } from "./useAuthStore";

interface ChemicalState {
  chemicals: Chemical[];
  records: ChemicalRecord[];
  purchaseRequests: PurchaseRequest[];
  getChemicalById: (id: string) => Chemical | undefined;
  getLowStockChemicals: () => Chemical[];
  getVisibleRecords: (user: User) => ChemicalRecord[];
  stockIn: (
    chemicalId: string,
    quantity: number,
    userId: string,
    remark?: string
  ) => void;
  stockOut: (
    chemicalId: string,
    quantity: number,
    userId: string,
    projectId?: string,
    remark?: string
  ) => { success: boolean; message?: string };
  createPurchaseRequest: (
    chemicalId: string,
    quantity: number,
    proposerId: string
  ) => PurchaseRequest;
  approvePurchase: (
    requestId: string,
    approverRole: "advisor" | "director"
  ) => void;
  rejectPurchase: (
    requestId: string,
    approverRole: "advisor" | "director",
    reason: string
  ) => void;
  getPendingAdvisorPurchase: (advisorId: string) => PurchaseRequest[];
  getAllPendingAdvisorPurchase: () => PurchaseRequest[];
  getPendingDirectorPurchase: () => PurchaseRequest[];
}

export const useChemicalStore = create<ChemicalState>((set, get) => ({
  chemicals: mockChemicals,
  records: mockChemicalRecords,
  purchaseRequests: mockPurchaseRequests,
  getChemicalById: (id) => get().chemicals.find((c) => c.id === id),
  getLowStockChemicals: () =>
    get().chemicals.filter((c) => c.currentStock < c.safetyThreshold),
  getVisibleRecords: (user) => {
    const { records } = get();
    if (user.role === "student") {
      return records.filter((r) => r.userId === user.id);
    }
    if (user.role === "advisor") {
      const studentIds = mockUsers
        .filter((u) => u.advisorId === user.id)
        .map((u) => u.id);
      return records.filter(
        (r) => r.userId === user.id || studentIds.includes(r.userId)
      );
    }
    return records;
  },
  stockIn: (chemicalId, quantity, userId, remark) => {
    const recordId = `cr${Date.now()}`;
    set((state) => ({
      chemicals: state.chemicals.map((c) =>
        c.id === chemicalId
          ? { ...c, currentStock: c.currentStock + quantity }
          : c
      ),
      records: [
        ...state.records,
        {
          id: recordId,
          chemicalId,
          type: "in",
          quantity,
          userId,
          remark,
          timestamp: new Date().toISOString(),
        },
      ],
    }));
  },
  stockOut: (chemicalId, quantity, userId, projectId, remark) => {
    const chem = get().getChemicalById(chemicalId);
    if (!chem) return { success: false, message: "化学品不存在" };
    if (chem.currentStock < quantity)
      return { success: false, message: "库存不足" };
    const recordId = `cr${Date.now()}`;
    const newStock = chem.currentStock - quantity;
    set((state) => ({
      chemicals: state.chemicals.map((c) =>
        c.id === chemicalId ? { ...c, currentStock: newStock } : c
      ),
      records: [
        ...state.records,
        {
          id: recordId,
          chemicalId,
          type: "out",
          quantity,
          userId,
          projectId,
          remark,
          timestamp: new Date().toISOString(),
        },
      ],
    }));
    if (newStock < chem.safetyThreshold) {
      const existingPending = get().purchaseRequests.find(
        (r) =>
          r.chemicalId === chemicalId &&
          (r.status === "pending_advisor" || r.status === "pending_director")
      );
      if (!existingPending) {
        get().createPurchaseRequest(
          chemicalId,
          chem.safetyThreshold * 2,
          userId
        );
      }
    }
    return { success: true };
  },
  createPurchaseRequest: (chemicalId, quantity, proposerId) => {
    const chem = get().getChemicalById(chemicalId);
    const id = `pr${Date.now()}`;
    const newRequest: PurchaseRequest = {
      id,
      chemicalId,
      quantity,
      proposerId,
      status: "pending_advisor",
      estimatedCost: quantity * (chem?.category === "剧毒品" ? 35 : chem?.category === "有机溶剂" ? 30 : 20),
      createdAt: new Date().toISOString(),
    };
    set((state) => ({
      purchaseRequests: [...state.purchaseRequests, newRequest],
    }));
    return newRequest;
  },
  approvePurchase: (requestId, approverRole) => {
    set((state) => ({
      purchaseRequests: state.purchaseRequests.map((r) => {
        if (r.id !== requestId) return r;
        if (approverRole === "advisor") {
          return {
            ...r,
            advisorApproval: true,
            advisorApprovalTime: new Date().toISOString(),
            status: "pending_director",
          };
        }
        return {
          ...r,
          directorApproval: true,
          directorApprovalTime: new Date().toISOString(),
          status: "approved",
        };
      }),
    }));
  },
  rejectPurchase: (requestId, approverRole, reason) => {
    set((state) => ({
      purchaseRequests: state.purchaseRequests.map((r) =>
        r.id === requestId
          ? {
              ...r,
              status: "rejected",
              rejectReason: reason,
              ...(approverRole === "advisor"
                ? { advisorApproval: false }
                : { directorApproval: false }),
            }
          : r
      ),
    }));
  },
  getPendingAdvisorPurchase: (advisorId) => {
    const studentIds = mockUsers
      .filter((u) => u.advisorId === advisorId)
      .map((u) => u.id);
    const advisorProjectIds = mockProjects
      .filter((p) => p.advisorId === advisorId)
      .map((p) => p.id);
    return get().purchaseRequests.filter(
      (r) =>
        r.status === "pending_advisor" &&
        (studentIds.includes(r.proposerId) ||
          (r.projectId && advisorProjectIds.includes(r.projectId)))
    );
  },
  getAllPendingAdvisorPurchase: () => {
    return get().purchaseRequests.filter((r) => r.status === "pending_advisor");
  },
  getPendingDirectorPurchase: () => {
    return get().purchaseRequests.filter((r) => r.status === "pending_director");
  },
}));
