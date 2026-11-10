// Placeholder HR data until leave, attendance and recruitment models exist in the Prisma schema.

export type LeaveStatus = "PENDING" | "APPROVED" | "DECLINED";

export type LeaveRequest = {
  id: string;
  name: string;
  type: string;
  from: string;
  to: string;
  days: number;
  status: LeaveStatus;
};

export const leaveRequests: LeaveRequest[] = [
  { id: "lr1", name: "Adaeze Okafor", type: "Annual leave", from: "2026-11-16", to: "2026-11-20", days: 5, status: "PENDING" },
  { id: "lr2", name: "Tunde Bakare", type: "Sick leave", from: "2026-11-10", to: "2026-11-11", days: 2, status: "APPROVED" },
  { id: "lr3", name: "Chioma Eze", type: "Study leave", from: "2026-11-23", to: "2026-11-27", days: 5, status: "PENDING" },
  { id: "lr4", name: "Ibrahim Musa", type: "Compassionate", from: "2026-11-12", to: "2026-11-13", days: 2, status: "APPROVED" },
  { id: "lr5", name: "Funke Adeyemi", type: "Annual leave", from: "2026-12-21", to: "2027-01-02", days: 9, status: "DECLINED" },
];

export const attendanceWeek = [
  { day: "Mon", present: 22, remote: 4, absent: 1 },
  { day: "Tue", present: 20, remote: 5, absent: 2 },
  { day: "Wed", present: 23, remote: 3, absent: 1 },
  { day: "Thu", present: 19, remote: 6, absent: 2 },
  { day: "Fri", present: 15, remote: 10, absent: 2 },
];

export const recruitmentPipeline = [
  { stage: "Applied", count: 64 },
  { stage: "Screening", count: 28 },
  { stage: "Interview", count: 12 },
  { stage: "Offer", count: 4 },
  { stage: "Hired", count: 2 },
];

export const openRoles = [
  { title: "Senior Frontend Engineer", team: "Engineering", applicants: 31 },
  { title: "Data Analyst", team: "Research", applicants: 19 },
  { title: "Video Editor", team: "Media", applicants: 14 },
];

export const upcomingEvents = [
  { date: "2026-11-12", label: "Tunde Bakare's birthday", kind: "birthday" as const },
  { date: "2026-11-18", label: "Chioma Eze — 3 years at EMS", kind: "anniversary" as const },
  { date: "2026-11-28", label: "Quarterly performance reviews due", kind: "deadline" as const },
  { date: "2026-12-25", label: "Christmas Day (public holiday)", kind: "holiday" as const },
];
