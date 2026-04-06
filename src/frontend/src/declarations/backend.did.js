/* eslint-disable */
// @ts-nocheck
import { IDL } from '@icp-sdk/core/candid';

const Role = IDL.Variant({ Employee: IDL.Null, Admin: IDL.Null });
const LeaveStatus = IDL.Variant({ Pending: IDL.Null, Approved: IDL.Null, Rejected: IDL.Null });

const UserPublic = IDL.Record({
  id: IDL.Nat,
  fullName: IDL.Text,
  phone: IDL.Text,
  username: IDL.Text,
  role: Role,
});

const LeaveRequest = IDL.Record({
  id: IDL.Nat,
  userId: IDL.Nat,
  employeeName: IDL.Text,
  leaveType: IDL.Text,
  startDate: IDL.Text,
  endDate: IDL.Text,
  reason: IDL.Text,
  status: LeaveStatus,
  remark: IDL.Text,
  appliedAt: IDL.Int,
  updatedAt: IDL.Int,
});

const LoginOk = IDL.Record({ token: IDL.Text, user: UserPublic });
const LoginResult = IDL.Variant({ ok: LoginOk, err: IDL.Text });
const RegisterResult = IDL.Variant({ ok: UserPublic, err: IDL.Text });
const LeaveResult = IDL.Variant({ ok: LeaveRequest, err: IDL.Text });
const SimpleResult = IDL.Variant({ ok: IDL.Text, err: IDL.Text });
const GetAllLeavesResult = IDL.Variant({ ok: IDL.Vec(LeaveRequest), err: IDL.Text });
const GetAllUsersResult = IDL.Variant({ ok: IDL.Vec(UserPublic), err: IDL.Text });

export const idlService = IDL.Service({
  register: IDL.Func([IDL.Text, IDL.Text, IDL.Text, IDL.Text, IDL.Text], [RegisterResult], []),
  login: IDL.Func([IDL.Text, IDL.Text], [LoginResult], []),
  logout: IDL.Func([IDL.Text], [SimpleResult], []),
  getProfile: IDL.Func([IDL.Text], [IDL.Opt(UserPublic)], ['query']),
  changePassword: IDL.Func([IDL.Text, IDL.Text, IDL.Text], [SimpleResult], []),
  applyLeave: IDL.Func([IDL.Text, IDL.Text, IDL.Text, IDL.Text, IDL.Text], [LeaveResult], []),
  getMyLeaves: IDL.Func([IDL.Text], [IDL.Vec(LeaveRequest)], ['query']),
  getAllLeaves: IDL.Func([IDL.Text], [GetAllLeavesResult], ['query']),
  approveLeave: IDL.Func([IDL.Text, IDL.Nat, IDL.Text], [SimpleResult], []),
  rejectLeave: IDL.Func([IDL.Text, IDL.Nat, IDL.Text], [SimpleResult], []),
  deleteLeave: IDL.Func([IDL.Text, IDL.Nat], [SimpleResult], []),
  getAllUsers: IDL.Func([IDL.Text], [GetAllUsersResult], ['query']),
});

export const idlInitArgs = [];

export const idlFactory = ({ IDL }) => {
  const Role = IDL.Variant({ Employee: IDL.Null, Admin: IDL.Null });
  const LeaveStatus = IDL.Variant({ Pending: IDL.Null, Approved: IDL.Null, Rejected: IDL.Null });
  const UserPublic = IDL.Record({
    id: IDL.Nat,
    fullName: IDL.Text,
    phone: IDL.Text,
    username: IDL.Text,
    role: Role,
  });
  const LeaveRequest = IDL.Record({
    id: IDL.Nat,
    userId: IDL.Nat,
    employeeName: IDL.Text,
    leaveType: IDL.Text,
    startDate: IDL.Text,
    endDate: IDL.Text,
    reason: IDL.Text,
    status: LeaveStatus,
    remark: IDL.Text,
    appliedAt: IDL.Int,
    updatedAt: IDL.Int,
  });
  const LoginOk = IDL.Record({ token: IDL.Text, user: UserPublic });
  const LoginResult = IDL.Variant({ ok: LoginOk, err: IDL.Text });
  const RegisterResult = IDL.Variant({ ok: UserPublic, err: IDL.Text });
  const LeaveResult = IDL.Variant({ ok: LeaveRequest, err: IDL.Text });
  const SimpleResult = IDL.Variant({ ok: IDL.Text, err: IDL.Text });
  const GetAllLeavesResult = IDL.Variant({ ok: IDL.Vec(LeaveRequest), err: IDL.Text });
  const GetAllUsersResult = IDL.Variant({ ok: IDL.Vec(UserPublic), err: IDL.Text });
  return IDL.Service({
    register: IDL.Func([IDL.Text, IDL.Text, IDL.Text, IDL.Text, IDL.Text], [RegisterResult], []),
    login: IDL.Func([IDL.Text, IDL.Text], [LoginResult], []),
    logout: IDL.Func([IDL.Text], [SimpleResult], []),
    getProfile: IDL.Func([IDL.Text], [IDL.Opt(UserPublic)], ['query']),
    changePassword: IDL.Func([IDL.Text, IDL.Text, IDL.Text], [SimpleResult], []),
    applyLeave: IDL.Func([IDL.Text, IDL.Text, IDL.Text, IDL.Text, IDL.Text], [LeaveResult], []),
    getMyLeaves: IDL.Func([IDL.Text], [IDL.Vec(LeaveRequest)], ['query']),
    getAllLeaves: IDL.Func([IDL.Text], [GetAllLeavesResult], ['query']),
    approveLeave: IDL.Func([IDL.Text, IDL.Nat, IDL.Text], [SimpleResult], []),
    rejectLeave: IDL.Func([IDL.Text, IDL.Nat, IDL.Text], [SimpleResult], []),
    deleteLeave: IDL.Func([IDL.Text, IDL.Nat], [SimpleResult], []),
    getAllUsers: IDL.Func([IDL.Text], [GetAllUsersResult], ['query']),
  });
};

export const init = ({ IDL }) => { return []; };
