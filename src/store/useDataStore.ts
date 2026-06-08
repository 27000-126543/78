import { create } from "zustand";
import type { ExperimentData, Project, Expense, SecurityLevel, ExpenseStatus, User } from "../types";
import { mockExperimentData, mockProjects, mockExpenses, mockUsers } from "../mock/data";

interface DataState {
  experimentData: ExperimentData[];
  projects: Project[];
  expenses: Expense[];
  uploadData: (
    data: Omit<ExperimentData, "id" | "uploadedAt">
  ) => ExperimentData;
  canAccessData: (dataId: string, userId: string) => boolean;
  getVisibleExperimentData: (user: User) => ExperimentData[];
  getProjectById: (id: string) => Project | undefined;
  getUserProjects: (userId: string, role: string) => Project[];
  createExpense: (
    data: Omit<Expense, "id" | "status" | "createdAt">
  ) => Expense;
  approveExpense: (id: string, approverId: string) => void;
  rejectExpense: (id: string, reason: string) => void;
  checkBudgetWarning: (projectId: string) => boolean;
}

export const useDataStore = create<DataState>((set, get) => ({
  experimentData: mockExperimentData,
  projects: mockProjects,
  expenses: mockExpenses,
  uploadData: (data) => {
    const id = `d${Date.now()}`;
    const newData: ExperimentData = {
      ...data,
      id,
      uploadedAt: new Date().toISOString(),
    };
    set((state) => ({ experimentData: [...state.experimentData, newData] }));
    return newData;
  },
  canAccessData: (dataId, userId) => {
    const d = get().experimentData.find((x) => x.id === dataId);
    if (!d) return false;
    if (d.securityLevel === "public") return true;
    if (d.uploaderId === userId) return true;
    if (d.authorizedUsers.includes(userId)) return true;
    if (d.securityLevel === "secret") return false;
    return d.securityLevel === "internal";
  },
  getVisibleExperimentData: (user) => {
    const { experimentData, projects } = get();
    if (user.role === "dean" || user.role === "safetyOfficer") {
      return experimentData;
    }
    if (user.role === "student") {
      return experimentData.filter(
        (d) =>
          d.uploaderId === user.id || d.authorizedUsers.includes(user.id)
      );
    }
    if (user.role === "advisor") {
      const studentIds = mockUsers
        .filter((u) => u.advisorId === user.id)
        .map((u) => u.id);
      const advisorProjectIds = projects
        .filter((p) => p.advisorId === user.id)
        .map((p) => p.id);
      return experimentData.filter(
        (d) =>
          d.uploaderId === user.id ||
          studentIds.includes(d.uploaderId) ||
          (d.projectId && advisorProjectIds.includes(d.projectId))
      );
    }
    return experimentData;
  },
  getProjectById: (id) => get().projects.find((p) => p.id === id),
  getUserProjects: (userId, role) => {
    if (role === "dean") return get().projects;
    if (role === "advisor")
      return get().projects.filter((p) => p.advisorId === userId);
    return get().projects.filter((p) => p.members.includes(userId));
  },
  createExpense: (data) => {
    const id = `ex${Date.now()}`;
    const project = get().getProjectById(data.projectId);
    const totalSpent = (project?.spent || 0) + data.amount;
    const budget = project?.budget || 1;
    const ratio = totalSpent / budget;
    let status: ExpenseStatus = "pending";
    if (ratio > 1.1) status = "warning";
    const newExpense: Expense = {
      ...data,
      id,
      status,
      createdAt: new Date().toISOString(),
    };
    set((state) => ({ expenses: [...state.expenses, newExpense] }));
    return newExpense;
  },
  approveExpense: (id, approverId) => {
    const expense = get().expenses.find((e) => e.id === id);
    if (!expense) return;
    set((state) => ({
      expenses: state.expenses.map((e) =>
        e.id === id
          ? {
              ...e,
              status: "approved",
              approverId,
              approvedAt: new Date().toISOString(),
            }
          : e
      ),
      projects: state.projects.map((p) =>
        p.id === expense.projectId
          ? { ...p, spent: p.spent + expense.amount }
          : p
      ),
    }));
  },
  rejectExpense: (id, reason) => {
    set((state) => ({
      expenses: state.expenses.map((e) =>
        e.id === id ? { ...e, status: "rejected", rejectReason: reason } : e
      ),
    }));
  },
  checkBudgetWarning: (projectId) => {
    const p = get().getProjectById(projectId);
    if (!p) return false;
    return p.spent / p.budget > 1.1;
  },
}));
