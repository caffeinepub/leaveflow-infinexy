/* eslint-disable */
// @ts-nocheck

import { Actor, HttpAgent, type HttpAgentOptions, type ActorConfig, type Agent, type ActorSubclass } from "@icp-sdk/core/agent";
import type { Principal } from "@icp-sdk/core/principal";
import { idlFactory, type _SERVICE } from "./declarations/backend.did";

export interface Some<T> { __kind__: "Some"; value: T; }
export interface None { __kind__: "None"; }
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

export class ExternalBlob {
  _blob?: Uint8Array<ArrayBuffer> | null;
  directURL: string;
  onProgress?: (percentage: number) => void = undefined;
  private constructor(directURL: string, blob: Uint8Array<ArrayBuffer> | null) {
    if (blob) { this._blob = blob; }
    this.directURL = directURL;
  }
  static fromURL(url: string): ExternalBlob { return new ExternalBlob(url, null); }
  static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob {
    const url = URL.createObjectURL(new Blob([new Uint8Array(blob)], { type: 'application/octet-stream' }));
    return new ExternalBlob(url, blob);
  }
  public async getBytes(): Promise<Uint8Array<ArrayBuffer>> {
    if (this._blob) return this._blob;
    const response = await fetch(this.directURL);
    const blob = await response.blob();
    this._blob = new Uint8Array(await blob.arrayBuffer());
    return this._blob;
  }
  public getDirectURL(): string { return this.directURL; }
  public withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob {
    this.onProgress = onProgress;
    return this;
  }
}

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
  _initializeAccessControlWithSecret(secret: string): Promise<void>;
}

export class Backend implements backendInterface {
  constructor(
    private actor: ActorSubclass<_SERVICE>,
    private _uploadFile: (file: ExternalBlob) => Promise<Uint8Array>,
    private _downloadFile: (file: Uint8Array) => Promise<ExternalBlob>,
    private processError?: (error: unknown) => never
  ) {}

  async _initializeAccessControlWithSecret(_secret: string): Promise<void> {}

  async register(fullName: string, phone: string, username: string, password: string, role: string): Promise<RegisterResult> {
    try { return await (this.actor as any).register(fullName, phone, username, password, role); }
    catch (e) { if (this.processError) this.processError(e); throw e; }
  }

  async login(username: string, password: string): Promise<LoginResult> {
    try { return await (this.actor as any).login(username, password); }
    catch (e) { if (this.processError) this.processError(e); throw e; }
  }

  async logout(token: string): Promise<SimpleResult> {
    try { return await (this.actor as any).logout(token); }
    catch (e) { if (this.processError) this.processError(e); throw e; }
  }

  async getProfile(token: string): Promise<[] | [UserPublic]> {
    try { return await (this.actor as any).getProfile(token); }
    catch (e) { if (this.processError) this.processError(e); throw e; }
  }

  async changePassword(token: string, currentPassword: string, newPassword: string): Promise<SimpleResult> {
    try { return await (this.actor as any).changePassword(token, currentPassword, newPassword); }
    catch (e) { if (this.processError) this.processError(e); throw e; }
  }

  async applyLeave(token: string, leaveType: string, startDate: string, endDate: string, reason: string): Promise<LeaveResult> {
    try { return await (this.actor as any).applyLeave(token, leaveType, startDate, endDate, reason); }
    catch (e) { if (this.processError) this.processError(e); throw e; }
  }

  async getMyLeaves(token: string): Promise<LeaveRequest[]> {
    try { return await (this.actor as any).getMyLeaves(token); }
    catch (e) { if (this.processError) this.processError(e); throw e; }
  }

  async getAllLeaves(token: string): Promise<GetAllLeavesResult> {
    try { return await (this.actor as any).getAllLeaves(token); }
    catch (e) { if (this.processError) this.processError(e); throw e; }
  }

  async approveLeave(token: string, leaveId: bigint, remark: string): Promise<SimpleResult> {
    try { return await (this.actor as any).approveLeave(token, leaveId, remark); }
    catch (e) { if (this.processError) this.processError(e); throw e; }
  }

  async rejectLeave(token: string, leaveId: bigint, remark: string): Promise<SimpleResult> {
    try { return await (this.actor as any).rejectLeave(token, leaveId, remark); }
    catch (e) { if (this.processError) this.processError(e); throw e; }
  }

  async deleteLeave(token: string, leaveId: bigint): Promise<SimpleResult> {
    try { return await (this.actor as any).deleteLeave(token, leaveId); }
    catch (e) { if (this.processError) this.processError(e); throw e; }
  }

  async getAllUsers(token: string): Promise<GetAllUsersResult> {
    try { return await (this.actor as any).getAllUsers(token); }
    catch (e) { if (this.processError) this.processError(e); throw e; }
  }
}

export interface CreateActorOptions {
  agent?: Agent;
  agentOptions?: HttpAgentOptions;
  actorOptions?: ActorConfig;
  processError?: (error: unknown) => never;
}

export function createActor(
  canisterId: string,
  _uploadFile: (file: ExternalBlob) => Promise<Uint8Array>,
  _downloadFile: (file: Uint8Array) => Promise<ExternalBlob>,
  options: CreateActorOptions = {}
): Backend {
  const agent = options.agent || HttpAgent.createSync({ ...options.agentOptions });
  if (options.agent && options.agentOptions) {
    console.warn("Detected both agent and agentOptions passed to createActor. Ignoring agentOptions.");
  }
  const actor = Actor.createActor<_SERVICE>(idlFactory, {
    agent,
    canisterId,
    ...options.actorOptions,
  });
  return new Backend(actor, _uploadFile, _downloadFile, options.processError);
}
