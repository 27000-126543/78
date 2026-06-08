import { create } from "zustand";
import type { User, UserRole } from "../types";
import { mockUsers } from "../mock/data";

interface AuthState {
  currentUser: User | null;
  users: User[];
  login: (account: string, password: string) => { success: boolean; message?: string };
  logout: () => void;
  hasPermission: (allowedRoles: UserRole[]) => boolean;
  updateUserRole: (userId: string, role: UserRole) => void;
  toggleCleanRoomCert: (userId: string) => void;
}

const STORAGE_KEY = "lab_auth_user";

function loadStoredUser(): User | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export const useAuthStore = create<AuthState>((set, get) => ({
  currentUser: loadStoredUser(),
  users: mockUsers,
  login: (account, password) => {
    const user = get().users.find(
      (u) => u.account === account && u.password === password
    );
    if (user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      set({ currentUser: user });
      return { success: true };
    }
    return { success: false, message: "账号或密码错误" };
  },
  logout: () => {
    localStorage.removeItem(STORAGE_KEY);
    set({ currentUser: null });
  },
  hasPermission: (allowedRoles) => {
    const user = get().currentUser;
    if (!user) return false;
    return allowedRoles.includes(user.role);
  },
  updateUserRole: (userId, role) => {
    set((state) => ({
      users: state.users.map((u) =>
        u.id === userId ? { ...u, role } : u
      ),
    }));
  },
  toggleCleanRoomCert: (userId) => {
    set((state) => {
      const updatedUsers = state.users.map((u) =>
        u.id === userId
          ? { ...u, cleanRoomCertified: !u.cleanRoomCertified }
          : u
      );
      const updatedCurrentUser =
        state.currentUser?.id === userId
          ? {
              ...state.currentUser,
              cleanRoomCertified: !state.currentUser.cleanRoomCertified,
            }
          : state.currentUser;
      if (updatedCurrentUser) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedCurrentUser));
      }
      return { users: updatedUsers, currentUser: updatedCurrentUser };
    });
  },
}));
