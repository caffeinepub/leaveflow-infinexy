/* eslint-disable */
// @ts-nocheck
import type { ActorMethod } from '@icp-sdk/core/agent';
import type { IDL } from '@icp-sdk/core/candid';
import type { Principal } from '@icp-sdk/core/principal';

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

export interface _SERVICE {
  register: ActorMethod<[string, string, string, string, string], RegisterResult>;
  login: ActorMethod<[string, string], LoginResult>;
  logout: ActorMethod<[string], SimpleResult>;
  getProfile: ActorMethod<[string], [] | [UserPublic]>;
  applyLeave: ActorMethod<[string, string, string, string, string], LeaveResult>;
  getMyLeaves: ActorMethod<[string], LeaveRequest[]>;
  getAllLeaves: ActorMethod<[string], GetAllLeavesResult>;
  approveLeave: ActorMethod<[string, bigint, string], SimpleResult>;
  rejectLeave: ActorMethod<[string, bigint, string], SimpleResult>;
  deleteLeave: ActorMethod<[string, bigint], SimpleResult>;
  getAllUsers: ActorMethod<[string], GetAllUsersResult>;
}

export declare const idlService: IDL.ServiceClass;
export declare const idlInitArgs: IDL.Type[];
export declare const idlFactory: IDL.InterfaceFactory;
export declare const init: (args: { IDL: typeof IDL }) => IDL.Type[];
