import type { Principal } from "@icp-sdk/core/principal";

export interface Some<T> {
  __kind__: "Some";
  value: T;
}
export interface None {
  __kind__: "None";
}
export type Option<T> = Some<T> | None;

export type Role = { Employee: null } | { Admin: null };
export type LeaveStatus = { Pending: null } | { Approved: null } | { Rejected: null };

export interface UserPublic {
  id: bigint;
  fullName: string;
  phone: string;
  username: string;
  role: Role;
}

export interface LeaveRequest {
  id: bigint;
  userId: bigint;
  employeeName: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
  remark: string;
  appliedAt: bigint;
  updatedAt: bigint;
}

export type LoginResult = { ok: { token: string; user: UserPublic } } | { err: string };
export type RegisterResult = { ok: UserPublic } | { err: string };
export type LeaveResult = { ok: LeaveRequest } | { err: string };
export type SimpleResult = { ok: string } | { err: string };
export type GetAllLeavesResult = { ok: LeaveRequest[] } | { err: string };
export type GetAllUsersResult = { ok: UserPublic[] } | { err: string };

export interface backendInterface {
  register(fullName: string, phone: string, username: string, password: string, role: string): Promise<RegisterResult>;
  login(username: string, password: string): Promise<LoginResult>;
  logout(token: string): Promise<SimpleResult>;
  getProfile(token: string): Promise<[] | [UserPublic]>;
  changePassword(token: string, currentPassword: string, newPassword: string): Promise<SimpleResult>;
  applyLeave(token: string, leaveType: string, startDate: string, endDate: string, reason: string): Promise<LeaveResult>;
  getMyLeaves(token: string): Promise<LeaveRequest[]>;
  getAllLeaves(token: string): Promise<GetAllLeavesResult>;
  approveLeave(token: string, leaveId: bigint, remark: string): Promise<SimpleResult>;
  rejectLeave(token: string, leaveId: bigint, remark: string): Promise<SimpleResult>;
  deleteLeave(token: string, leaveId: bigint): Promise<SimpleResult>;
  getAllUsers(token: string): Promise<GetAllUsersResult>;
}
