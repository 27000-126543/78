import type {
  User,
  Lab,
  Reservation,
  Equipment,
  EquipmentUsage,
  Chemical,
  ChemicalRecord,
  PurchaseRequest,
  Hazard,
  Inspection,
  ExperimentData,
  Project,
  Expense,
} from "../types";

export const mockUsers: User[] = [
  {
    id: "u1",
    name: "张明",
    account: "zhangming",
    password: "123456",
    role: "student",
    college: "化学与分子工程学院",
    advisorId: "u3",
    cleanRoomCertified: false,
  },
  {
    id: "u2",
    name: "李华",
    account: "lihua",
    password: "123456",
    role: "student",
    college: "化学与分子工程学院",
    advisorId: "u3",
    cleanRoomCertified: true,
  },
  {
    id: "u3",
    name: "王教授",
    account: "wangprof",
    password: "123456",
    role: "advisor",
    college: "化学与分子工程学院",
  },
  {
    id: "u4",
    name: "刘管理员",
    account: "liulab",
    password: "123456",
    role: "labAdmin",
    college: "化学与分子工程学院",
  },
  {
    id: "u5",
    name: "陈安全员",
    account: "chensafe",
    password: "123456",
    role: "safetyOfficer",
    college: "化学与分子工程学院",
  },
  {
    id: "u6",
    name: "赵院长",
    account: "zhaodean",
    password: "123456",
    role: "dean",
    college: "化学与分子工程学院",
  },
];

export const mockLabs: Lab[] = [
  {
    id: "l1",
    name: "化学基础实验室A101",
    type: "normal",
    location: "化学楼1楼A区101",
    capacity: 30,
    hourlyRate: 50,
    accessRules: "需通过基础安全培训，穿着实验服",
    currentOccupancy: 18,
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=modern%20university%20chemistry%20laboratory%20with%20workbenches%20and%20equipment%20bright%20clean&image_size=landscape_16_9",
    college: "化学与分子工程学院",
  },
  {
    id: "l2",
    name: "化学基础实验室A102",
    type: "normal",
    location: "化学楼1楼A区102",
    capacity: 25,
    hourlyRate: 50,
    accessRules: "需通过基础安全培训，穿着实验服",
    currentOccupancy: 12,
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=university%20chemistry%20teaching%20lab%20with%20students%20workbenches%20glassware&image_size=landscape_16_9",
    college: "化学与分子工程学院",
  },
  {
    id: "l3",
    name: "精密仪器实验室B201",
    type: "precision",
    location: "化学楼2楼B区201",
    capacity: 10,
    hourlyRate: 200,
    accessRules: "需导师审批，通过精密仪器操作培训",
    currentOccupancy: 6,
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=precision%20scientific%20instruments%20laboratory%20mass%20spectrometer%20chromatography%20equipment&image_size=landscape_16_9",
    college: "化学与分子工程学院",
  },
  {
    id: "l4",
    name: "精密仪器实验室B202",
    type: "precision",
    location: "化学楼2楼B区202",
    capacity: 8,
    hourlyRate: 250,
    accessRules: "需导师审批，高级仪器操作证书",
    currentOccupancy: 4,
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=advanced%20analytical%20laboratory%20with%20sophisticated%20scientific%20equipment%20computers&image_size=landscape_16_9",
    college: "化学与分子工程学院",
  },
  {
    id: "l5",
    name: "百级洁净实验室C301",
    type: "clean",
    location: "化学楼3楼C区301",
    capacity: 6,
    hourlyRate: 500,
    accessRules: "需洁净室培训，穿无尘服，风淋入室",
    currentOccupancy: 2,
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=cleanroom%20laboratory%20white%20sterile%20environment%20air%20filters%20scientists%20in%20suits&image_size=landscape_16_9",
    college: "化学与分子工程学院",
  },
  {
    id: "l6",
    name: "千级洁净实验室C302",
    type: "clean",
    location: "化学楼3楼C区302",
    capacity: 10,
    hourlyRate: 350,
    accessRules: "需洁净室培训，穿无尘服",
    currentOccupancy: 5,
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ISO%20class%20clean%20room%20lab%20with%20laminar%20flow%20cabinets%20researchers%20working&image_size=landscape_16_9",
    college: "化学与分子工程学院",
  },
];

export const mockReservations: Reservation[] = [
  {
    id: "r1",
    userId: "u1",
    labId: "l1",
    startTime: "2026-06-08T14:00:00",
    endTime: "2026-06-08T17:00:00",
    status: "confirmed",
    totalCost: 150,
    qrCode: "RES-A101-20260608-1400-U1",
    purpose: "有机合成实验",
    createdAt: "2026-06-05T10:30:00",
  },
  {
    id: "r2",
    userId: "u2",
    labId: "l3",
    startTime: "2026-06-09T09:00:00",
    endTime: "2026-06-09T12:00:00",
    status: "pending_advisor",
    purpose: "质谱分析样品测试",
    createdAt: "2026-06-06T15:20:00",
  },
  {
    id: "r3",
    userId: "u1",
    labId: "l5",
    startTime: "2026-06-10T10:00:00",
    endTime: "2026-06-10T14:00:00",
    status: "pending_training",
    totalCost: 2000,
    qrCode: "RES-C301-20260610-1000-U1",
    purpose: "纳米材料制备",
    createdAt: "2026-06-04T09:00:00",
  },
];

export const mockEquipments: Equipment[] = [
  {
    id: "e1",
    name: "高分辨质谱仪",
    category: "质谱仪",
    model: "Thermo Fisher Q Exactive HF",
    labId: "l3",
    status: "running",
    currentLoad: 75,
    queueCount: 5,
    hourlyRate: 300,
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=high%20resolution%20mass%20spectrometer%20Thermo%20Fisher%20scientific%20instrument%20in%20lab&image_size=landscape_16_9",
    description: "用于蛋白质组学、代谢组学等高通量分析",
  },
  {
    id: "e2",
    name: "超速离心机",
    category: "离心机",
    model: "Beckman Optima XE-100",
    labId: "l3",
    status: "idle",
    currentLoad: 0,
    queueCount: 2,
    hourlyRate: 150,
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=ultracentrifuge%20Beckman%20high%20speed%20scientific%20centrifuge%20laboratory%20equipment&image_size=landscape_16_9",
    description: "最大转速100,000 rpm，用于亚细胞器分离、病毒纯化",
  },
  {
    id: "e3",
    name: "气相色谱质谱联用仪",
    category: "色谱仪",
    model: "Agilent 7890A-5975C",
    labId: "l3",
    status: "running",
    currentLoad: 60,
    queueCount: 3,
    hourlyRate: 200,
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=GC%20MS%20gas%20chromatography%20mass%20spectrometry%20Agilent%20analytical%20instrument&image_size=landscape_16_9",
    description: "挥发性有机化合物定性定量分析",
  },
  {
    id: "e4",
    name: "核磁共振波谱仪",
    category: "光谱仪",
    model: "Bruker Avance III 400MHz",
    labId: "l4",
    status: "maintenance",
    currentLoad: 0,
    queueCount: 8,
    hourlyRate: 250,
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=NMR%20nuclear%20magnetic%20resonance%20spectrometer%20Bruker%20400MHz%20superconducting&image_size=landscape_16_9",
    description: "有机物结构鉴定，维护中预计明日恢复",
  },
  {
    id: "e5",
    name: "场发射扫描电子显微镜",
    category: "显微镜",
    model: "Hitachi SU8010",
    labId: "l4",
    status: "idle",
    currentLoad: 0,
    queueCount: 4,
    hourlyRate: 400,
    image:
      "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=field%20emission%20scanning%20electron%20microscope%20Hitachi%20SEM%20nanotechnology%20imaging&image_size=landscape_16_9",
    description: "纳米材料高分辨成像，分辨率1.0nm",
  },
];

export const mockEquipmentUsages: EquipmentUsage[] = [
  {
    id: "eu1",
    equipmentId: "e1",
    userId: "u1",
    scheduledStart: "2026-06-08T10:00:00",
    scheduledEnd: "2026-06-08T12:00:00",
    actualStart: "2026-06-08T10:05:00",
    status: "active",
    cost: 0,
  },
  {
    id: "eu2",
    equipmentId: "e2",
    userId: "u2",
    scheduledStart: "2026-06-08T14:00:00",
    scheduledEnd: "2026-06-08T16:00:00",
    status: "scheduled",
    cost: 0,
  },
  {
    id: "eu3",
    equipmentId: "e3",
    userId: "u1",
    scheduledStart: "2026-06-07T09:00:00",
    scheduledEnd: "2026-06-07T11:00:00",
    actualStart: "2026-06-07T09:10:00",
    actualEnd: "2026-06-07T10:45:00",
    status: "completed",
    cost: 350,
  },
];

export const mockChemicals: Chemical[] = [
  {
    id: "c1",
    name: "乙醇",
    casNumber: "64-17-5",
    category: "有机溶剂",
    currentStock: 45,
    safetyThreshold: 20,
    unit: "L",
    location: "化学品柜A-01",
    hazardLevel: "low",
  },
  {
    id: "c2",
    name: "丙酮",
    casNumber: "67-64-1",
    category: "有机溶剂",
    currentStock: 15,
    safetyThreshold: 20,
    unit: "L",
    location: "化学品柜A-02",
    hazardLevel: "medium",
  },
  {
    id: "c3",
    name: "浓硫酸",
    casNumber: "7664-93-9",
    category: "无机酸",
    currentStock: 8,
    safetyThreshold: 10,
    unit: "L",
    location: "防爆柜B-01",
    hazardLevel: "high",
  },
  {
    id: "c4",
    name: "浓盐酸",
    casNumber: "7647-01-0",
    category: "无机酸",
    currentStock: 12,
    safetyThreshold: 10,
    unit: "L",
    location: "防爆柜B-02",
    hazardLevel: "high",
  },
  {
    id: "c5",
    name: "氰化钾",
    casNumber: "151-50-8",
    category: "剧毒品",
    currentStock: 50,
    safetyThreshold: 100,
    unit: "g",
    location: "双人双锁柜C-01",
    hazardLevel: "critical",
  },
  {
    id: "c6",
    name: "甲醇",
    casNumber: "67-56-1",
    category: "有机溶剂",
    currentStock: 30,
    safetyThreshold: 20,
    unit: "L",
    location: "化学品柜A-03",
    hazardLevel: "medium",
  },
];

export const mockChemicalRecords: ChemicalRecord[] = [
  {
    id: "cr1",
    chemicalId: "c1",
    type: "out",
    quantity: 2,
    userId: "u1",
    projectId: "p1",
    timestamp: "2026-06-07T14:30:00",
    remark: "有机提取用",
  },
  {
    id: "cr2",
    chemicalId: "c3",
    type: "out",
    quantity: 0.5,
    userId: "u2",
    projectId: "p1",
    timestamp: "2026-06-06T10:15:00",
    remark: "催化反应",
  },
  {
    id: "cr3",
    chemicalId: "c1",
    type: "in",
    quantity: 20,
    userId: "u4",
    timestamp: "2026-06-05T09:00:00",
    remark: "常规采购入库",
  },
];

export const mockPurchaseRequests: PurchaseRequest[] = [
  {
    id: "pr1",
    chemicalId: "c2",
    quantity: 20,
    proposerId: "u4",
    status: "pending_advisor",
    estimatedCost: 600,
    createdAt: "2026-06-07T16:00:00",
  },
  {
    id: "pr2",
    chemicalId: "c5",
    quantity: 100,
    proposerId: "u4",
    status: "pending_director",
    advisorApproval: true,
    advisorApprovalTime: "2026-06-06T10:00:00",
    estimatedCost: 3500,
    createdAt: "2026-06-05T14:00:00",
  },
];

export const mockHazards: Hazard[] = [
  {
    id: "h1",
    title: "通风橱故障",
    description: "A101实验室3号通风橱风速不足，无法有效排出有害气体",
    level: "high",
    location: "化学楼1楼A101",
    reporterId: "u5",
    photoUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=broken%20laboratory%20fume%20hood%20ventilation%20system&image_size=square",
    status: "rectifying",
    deadline: "2026-06-11T18:00:00",
    assigneeId: "u4",
    escalated: false,
    createdAt: "2026-06-07T11:00:00",
  },
  {
    id: "h2",
    title: "消防通道堆放杂物",
    description: "化学楼2楼东侧消防通道被纸箱和设备箱占用",
    level: "medium",
    location: "化学楼2楼东走廊",
    reporterId: "u5",
    photoUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=fire%20exit%20blocked%20by%20cardboard%20boxes%20in%20corridor&image_size=square",
    status: "reported",
    deadline: "2026-06-15T18:00:00",
    assigneeId: "u4",
    escalated: false,
    createdAt: "2026-06-08T09:30:00",
  },
  {
    id: "h3",
    title: "紧急冲淋装置水压不足",
    description: "B201实验室门口紧急冲淋器水流过小，无法满足应急需求",
    level: "critical",
    location: "化学楼2楼B201门口",
    reporterId: "u5",
    photoUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=broken%20emergency%20shower%20and%20eyewash%20station%20laboratory&image_size=square",
    status: "escalated",
    deadline: "2026-06-09T18:00:00",
    assigneeId: "u4",
    escalated: true,
    createdAt: "2026-06-04T15:00:00",
  },
  {
    id: "h4",
    title: "灭火器压力不足",
    description: "A区走廊3具干粉灭火器压力表显示黄区",
    level: "low",
    location: "化学楼1楼A区走廊",
    reporterId: "u5",
    photoUrl: "https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=expired%20fire%20extinguisher%20pressure%20gauge%20laboratory%20safety&image_size=square",
    status: "resolved",
    deadline: "2026-06-22T18:00:00",
    assigneeId: "u4",
    escalated: false,
    resolvedAt: "2026-06-05T14:00:00",
    resolution: "已更换全新灭火器",
    createdAt: "2026-06-03T10:00:00",
  },
];

export const mockInspections: Inspection[] = [
  {
    id: "i1",
    route: ["A101", "A102", "A区走廊", "B201", "B202", "化学品仓库"],
    inspectorId: "u5",
    checkpoints: [
      { name: "A101实验室", checked: true, time: "09:05", qrCode: "CP-A101" },
      { name: "A102实验室", checked: true, time: "09:18", qrCode: "CP-A102" },
      { name: "A区走廊", checked: true, time: "09:25", qrCode: "CP-AHALL" },
      { name: "B201实验室", checked: false, qrCode: "CP-B201" },
      { name: "B202实验室", checked: false, qrCode: "CP-B202" },
      { name: "化学品仓库", checked: false, qrCode: "CP-CHEM" },
    ],
    status: "in_progress",
    date: "2026-06-08",
  },
];

export const mockExperimentData: ExperimentData[] = [
  {
    id: "d1",
    title: "催化反应动力学数据",
    fileName: "kinetics_run_001.csv",
    fileSize: 2048000,
    uploaderId: "u1",
    equipmentId: "e3",
    projectId: "p1",
    securityLevel: "internal",
    authorizedUsers: ["u1", "u3"],
    uploadedAt: "2026-06-07T16:30:00",
    description: "Pd催化剂CO氧化反应动力学原始数据",
  },
  {
    id: "d2",
    title: "蛋白质质谱鉴定结果",
    fileName: "proteomics_sample_23.raw",
    fileSize: 512000000,
    uploaderId: "u2",
    equipmentId: "e1",
    projectId: "p2",
    securityLevel: "confidential",
    authorizedUsers: ["u2", "u3"],
    uploadedAt: "2026-06-06T14:00:00",
    description: "肝癌细胞差异蛋白质谱原始文件",
  },
  {
    id: "d3",
    title: "纳米材料SEM图像",
    fileName: "SEM_ZnO_005.tif",
    fileSize: 102400000,
    uploaderId: "u1",
    equipmentId: "e5",
    projectId: "p1",
    securityLevel: "secret",
    authorizedUsers: ["u1", "u3", "u6"],
    uploadedAt: "2026-06-05T11:20:00",
    description: "ZnO纳米线高分辨扫描电镜图像，涉密未发表",
  },
  {
    id: "d4",
    title: "NMR波谱数据",
    fileName: "nmr_compound_X.fid",
    fileSize: 51200000,
    uploaderId: "u2",
    equipmentId: "e4",
    securityLevel: "public",
    authorizedUsers: [],
    uploadedAt: "2026-06-04T10:00:00",
    description: "新合成化合物X的氢谱碳谱数据",
  },
];

export const mockProjects: Project[] = [
  {
    id: "p1",
    name: "新型纳米催化材料的设计与性能研究",
    advisorId: "u3",
    budget: 500000,
    spent: 320000,
    members: ["u1", "u2"],
    startDate: "2025-01-01",
    endDate: "2027-12-31",
    status: "active",
    description: "国家自然科学基金面上项目",
  },
  {
    id: "p2",
    name: "肝癌早期诊断标志物筛选",
    advisorId: "u3",
    budget: 300000,
    spent: 335000,
    members: ["u2"],
    startDate: "2025-06-01",
    endDate: "2026-12-31",
    status: "active",
    description: "上海市科委医学引导项目",
  },
  {
    id: "p3",
    name: "MOF材料储氢性能研究",
    advisorId: "u3",
    budget: 200000,
    spent: 45000,
    members: ["u1"],
    startDate: "2026-03-01",
    endDate: "2028-02-28",
    status: "active",
    description: "校级青年教师启动基金",
  },
];

export const mockExpenses: Expense[] = [
  {
    id: "ex1",
    projectId: "p1",
    amount: 15000,
    category: "耗材采购",
    description: "色谱柱、移液枪头等常规耗材",
    requesterId: "u1",
    status: "approved",
    approverId: "u3",
    approvedAt: "2026-06-01T10:00:00",
    createdAt: "2026-05-30T14:00:00",
  },
  {
    id: "ex2",
    projectId: "p2",
    amount: 25000,
    category: "试剂采购",
    description: "抗体、试剂盒等生化试剂",
    requesterId: "u2",
    status: "warning",
    createdAt: "2026-06-06T09:00:00",
  },
  {
    id: "ex3",
    projectId: "p1",
    amount: 8000,
    category: "设备测试费",
    description: "质谱、电镜等外部测试",
    requesterId: "u1",
    status: "pending",
    createdAt: "2026-06-07T16:00:00",
  },
];

export function generateDashboardStats(college?: string, date?: string): import("../types").DashboardStats {
  const hours = Array.from({ length: 12 }, (_, i) => `${8 + i}:00`);
  const today = new Date().toISOString().slice(0, 10);

  const shouldApplyCollegeOffset = college && college !== "全部学院";
  const shouldApplyDateOffset = date && date !== "全部日期" && date !== today;

  const clampPercent = (v: number) => Math.max(0, Math.min(100, v));
  const randomOffset10 = () => Math.floor(Math.random() * 21) - 10;

  let labOccupancy = 72;
  let equipmentUtilization = 68;
  let budgetExecution = 65;

  if (shouldApplyCollegeOffset) {
    labOccupancy = clampPercent(labOccupancy + randomOffset10());
    equipmentUtilization = clampPercent(equipmentUtilization + randomOffset10());
    budgetExecution = clampPercent(budgetExecution + randomOffset10());
  }

  if (shouldApplyDateOffset) {
    labOccupancy = clampPercent(labOccupancy + randomOffset10());
    equipmentUtilization = clampPercent(equipmentUtilization + randomOffset10());
    budgetExecution = clampPercent(budgetExecution + randomOffset10());
  }

  const chemicalLowStock = 2 + Math.floor(Math.random() * 5);
  const safetyCompletionRate = 65 + Math.floor(Math.random() * 31);

  return {
    labOccupancy,
    equipmentUtilization,
    chemicalLowStock,
    safetyCompletionRate,
    budgetExecution,
    labOccupancyTrend: hours.map((t) => ({
      time: t,
      value: clampPercent(40 + Math.floor(Math.random() * 50) + (shouldApplyCollegeOffset ? randomOffset10() : 0) + (shouldApplyDateOffset ? randomOffset10() : 0)),
    })),
    equipmentUtilizationTrend: mockEquipments.map((e) => ({
      name: e.name.slice(0, 6),
      value: e.status === "maintenance" ? 0 : clampPercent(e.currentLoad + (shouldApplyCollegeOffset ? randomOffset10() : 0) + (shouldApplyDateOffset ? randomOffset10() : 0)),
    })),
    chemicalStockData: mockChemicals.slice(0, 6).map((c) => ({
      name: c.name,
      stock: Math.max(0, c.currentStock + Math.floor(Math.random() * 21) - 10),
      threshold: c.safetyThreshold,
    })),
    safetyRectification: [
      { name: "已完成", completed: 10 + Math.floor(Math.random() * 5), total: 10 + Math.floor(Math.random() * 5) },
      { name: "整改中", completed: 3 + Math.floor(Math.random() * 4), total: 6 + Math.floor(Math.random() * 4) },
      { name: "已上报", completed: 0, total: 2 + Math.floor(Math.random() * 3) },
      { name: "已升级", completed: 0, total: 1 + Math.floor(Math.random() * 3) },
    ],
    budgetTrend: hours.slice(0, 8).map((t, i) => ({
      time: t,
      budget: 100,
      spent: clampPercent(30 + i * 5 + Math.floor(Math.random() * 10) + (shouldApplyCollegeOffset ? randomOffset10() : 0) + (shouldApplyDateOffset ? randomOffset10() : 0)),
    })),
  };
}
