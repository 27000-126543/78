export type UserRole =
  | "student"
  | "advisor"
  | "labAdmin"
  | "safetyOfficer"
  | "dean";

export interface User {
  id: string;
  name: string;
  account: string;
  password: string;
  role: UserRole;
  college: string;
  avatar?: string;
  cleanRoomCertified?: boolean;
  cleanRoomCertExpiry?: string;
  advisorId?: string;
}

export type LabType = "normal" | "precision" | "clean";

export interface Lab {
  id: string;
  name: string;
  type: LabType;
  location: string;
  capacity: number;
  hourlyRate: number;
  accessRules: string;
  currentOccupancy: number;
  image: string;
  college: string;
}

export type ReservationStatus =
  | "pending_training"
  | "pending_advisor"
  | "pending"
  | "confirmed"
  | "completed"
  | "rejected"
  | "cancelled";

export interface Reservation {
  id: string;
  userId: string;
  labId: string;
  startTime: string;
  endTime: string;
  status: ReservationStatus;
  totalCost?: number;
  originalTotalCost?: number;
  qrCode?: string;
  purpose: string;
  createdAt: string;
  advisorApproval?: boolean;
  advisorApprovalTime?: string;
  advisorApproverId?: string;
  rejectReason?: string;
  trainingApprovedBy?: string;
  trainingApprovalTime?: string;
  rejectedBy?: string;
  rejectedAt?: string;
  cancelledBy?: string;
  cancelledAt?: string;
  cancelledReason?: string;
  settled?: boolean;
}

export type EquipmentStatus = "idle" | "running" | "maintenance";

export interface Equipment {
  id: string;
  name: string;
  category: string;
  model: string;
  labId: string;
  status: EquipmentStatus;
  currentLoad: number;
  queueCount: number;
  hourlyRate: number;
  image: string;
  description: string;
}

export type EquipmentUsageStatus =
  | "scheduled"
  | "active"
  | "completed"
  | "timeout";

export interface EquipmentUsage {
  id: string;
  equipmentId: string;
  userId: string;
  scheduledStart: string;
  scheduledEnd: string;
  actualStart?: string;
  actualEnd?: string;
  status: EquipmentUsageStatus;
  cost: number;
}

export interface Chemical {
  id: string;
  name: string;
  casNumber: string;
  category: string;
  currentStock: number;
  safetyThreshold: number;
  unit: string;
  location: string;
  hazardLevel: "low" | "medium" | "high" | "critical";
}

export interface ChemicalRecord {
  id: string;
  chemicalId: string;
  type: "in" | "out";
  quantity: number;
  userId: string;
  projectId?: string;
  timestamp: string;
  remark?: string;
}

export type PurchaseStatus =
  | "pending_advisor"
  | "pending_director"
  | "approved"
  | "rejected";

export interface PurchaseRequest {
  id: string;
  chemicalId: string;
  quantity: number;
  proposerId: string;
  status: PurchaseStatus;
  advisorApproval?: boolean;
  advisorApprovalTime?: string;
  directorApproval?: boolean;
  directorApprovalTime?: string;
  rejectReason?: string;
  estimatedCost: number;
  createdAt: string;
  projectId?: string;
}

export type HazardLevel = "low" | "medium" | "high" | "critical";
export type HazardStatus =
  | "reported"
  | "rectifying"
  | "resolved"
  | "escalated";

export interface Hazard {
  id: string;
  title: string;
  description: string;
  level: HazardLevel;
  location: string;
  reporterId: string;
  photoUrl?: string;
  status: HazardStatus;
  deadline: string;
  assigneeId: string;
  escalated: boolean;
  resolvedAt?: string;
  resolution?: string;
  createdAt: string;
}

export type InspectionStatus = "pending" | "in_progress" | "completed";

export interface Checkpoint {
  name: string;
  checked: boolean;
  time?: string;
  qrCode: string;
}

export interface Inspection {
  id: string;
  route: string[];
  inspectorId: string;
  checkpoints: Checkpoint[];
  status: InspectionStatus;
  date: string;
  completedAt?: string;
}

export type SecurityLevel = "public" | "internal" | "confidential" | "secret";

export interface ExperimentData {
  id: string;
  title: string;
  fileName: string;
  fileSize: number;
  uploaderId: string;
  equipmentId?: string;
  projectId?: string;
  experimentRecordId?: string;
  securityLevel: SecurityLevel;
  authorizedUsers: string[];
  uploadedAt: string;
  description: string;
}

export interface Project {
  id: string;
  name: string;
  advisorId: string;
  budget: number;
  spent: number;
  members: string[];
  startDate: string;
  endDate: string;
  status: "active" | "completed" | "pending";
  description: string;
}

export type ExpenseStatus = "pending" | "approved" | "rejected" | "warning";

export interface Expense {
  id: string;
  projectId: string;
  amount: number;
  category: string;
  description: string;
  requesterId: string;
  status: ExpenseStatus;
  approverId?: string;
  approvedAt?: string;
  rejectReason?: string;
  createdAt: string;
}

export interface DashboardStats {
  labOccupancy: number;
  equipmentUtilization: number;
  chemicalLowStock: number;
  safetyCompletionRate: number;
  budgetExecution: number;
  labOccupancyTrend: { time: string; value: number }[];
  equipmentUtilizationTrend: { name: string; value: number }[];
  chemicalStockData: { name: string; stock: number; threshold: number }[];
  safetyRectification: { name: string; completed: number; total: number }[];
  budgetTrend: { time: string; budget: number; spent: number }[];
}
