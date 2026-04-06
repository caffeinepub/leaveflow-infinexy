import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  CheckCircle2,
  Clock,
  KeyRound,
  LogOut,
  RefreshCw,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import type { LeaveRequest, LeaveStatus, SimpleResult } from "../backend";
import { useAuth } from "../contexts/AuthContext";

type FilterType = "All" | "Pending" | "Approved" | "Rejected";

function StatusBadge({ status }: { status: LeaveStatus }) {
  if ("Pending" in status)
    return (
      <Badge className="bg-amber-100 text-amber-800 border-amber-200 hover:bg-amber-100 rounded-sm">
        Pending
      </Badge>
    );
  if ("Approved" in status)
    return (
      <Badge className="bg-green-100 text-green-800 border-green-200 hover:bg-green-100 rounded-sm">
        Approved
      </Badge>
    );
  if ("Rejected" in status)
    return (
      <Badge className="bg-red-100 text-red-800 border-red-200 hover:bg-red-100 rounded-sm">
        Rejected
      </Badge>
    );
  return null;
}

function formatNano(nano: bigint): string {
  return new Date(Number(nano) / 1_000_000).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

interface DialogState {
  open: boolean;
  type: "approve" | "reject";
  leave: LeaveRequest | null;
  remark: string;
  isSubmitting: boolean;
}

interface ChangePasswordState {
  open: boolean;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
  isSubmitting: boolean;
}

interface DeleteDialogState {
  open: boolean;
  leave: LeaveRequest | null;
  isSubmitting: boolean;
}

export default function AdminDashboard() {
  const { actor, token, user, logout } = useAuth();
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [filter, setFilter] = useState<FilterType>("All");
  const [dialog, setDialog] = useState<DialogState>({
    open: false,
    type: "approve",
    leave: null,
    remark: "",
    isSubmitting: false,
  });
  const [changePasswordDialog, setChangePasswordDialog] =
    useState<ChangePasswordState>({
      open: false,
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
      isSubmitting: false,
    });
  const [deleteDialog, setDeleteDialog] = useState<DeleteDialogState>({
    open: false,
    leave: null,
    isSubmitting: false,
  });

  const fetchLeaves = useCallback(async () => {
    if (!actor || !token) return;
    setIsLoading(true);
    setLoadError("");
    try {
      const result = await actor.getAllLeaves(token);
      if ("ok" in result) {
        setLeaves(result.ok);
      } else {
        setLoadError(result.err);
      }
    } catch {
      setLoadError("Failed to load leave requests.");
    } finally {
      setIsLoading(false);
    }
  }, [actor, token]);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  const openDialog = (leave: LeaveRequest, type: "approve" | "reject") => {
    setDialog({ open: true, type, leave, remark: "", isSubmitting: false });
  };

  const closeDialog = () => {
    setDialog((d) => ({ ...d, open: false }));
  };

  const handleConfirmAction = async () => {
    if (!actor || !token || !dialog.leave) return;
    if (!dialog.remark.trim()) {
      toast.error("Please enter a remark before confirming.");
      return;
    }
    setDialog((d) => ({ ...d, isSubmitting: true }));
    try {
      const result =
        dialog.type === "approve"
          ? await actor.approveLeave(
              token,
              BigInt(dialog.leave.id),
              dialog.remark,
            )
          : await actor.rejectLeave(
              token,
              BigInt(dialog.leave.id),
              dialog.remark,
            );
      if ("ok" in result) {
        toast.success(
          dialog.type === "approve"
            ? "Leave request approved successfully."
            : "Leave request rejected.",
        );
        closeDialog();
        await fetchLeaves();
      } else {
        toast.error(result.err);
        setDialog((d) => ({ ...d, isSubmitting: false }));
      }
    } catch {
      toast.error("Action failed. Please try again.");
      setDialog((d) => ({ ...d, isSubmitting: false }));
    }
  };

  const openDeleteDialog = (leave: LeaveRequest) => {
    setDeleteDialog({ open: true, leave, isSubmitting: false });
  };

  const closeDeleteDialog = () => {
    setDeleteDialog((d) => ({ ...d, open: false, leave: null }));
  };

  const handleDeleteLeave = async () => {
    if (!actor || !token || !deleteDialog.leave) return;
    setDeleteDialog((d) => ({ ...d, isSubmitting: true }));
    try {
      const result = await actor.deleteLeave(
        token,
        BigInt(deleteDialog.leave.id),
      );
      if ("ok" in result) {
        toast.success("Leave request deleted successfully.");
        closeDeleteDialog();
        await fetchLeaves();
      } else {
        if (result.err === "Not authenticated") {
          toast.error("Your session has expired. Please log in again.");
          logout();
        } else {
          toast.error(result.err);
        }
        setDeleteDialog((d) => ({ ...d, isSubmitting: false }));
      }
    } catch (e: unknown) {
      const msg =
        e instanceof Error ? e.message : "Failed to delete leave request.";
      if (
        msg.toLowerCase().includes("not authenticated") ||
        msg.toLowerCase().includes("session")
      ) {
        toast.error("Your session has expired. Please log in again.");
        logout();
      } else {
        toast.error(msg || "Failed to delete leave request. Please try again.");
      }
      setDeleteDialog((d) => ({ ...d, isSubmitting: false }));
    }
  };

  const openChangePasswordDialog = () => {
    setChangePasswordDialog({
      open: true,
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
      isSubmitting: false,
    });
  };

  const closeChangePasswordDialog = () => {
    setChangePasswordDialog((d) => ({
      ...d,
      open: false,
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
      isSubmitting: false,
    }));
  };

  const handleChangePassword = async () => {
    const { currentPassword, newPassword, confirmPassword } =
      changePasswordDialog;

    if (
      !currentPassword.trim() ||
      !newPassword.trim() ||
      !confirmPassword.trim()
    ) {
      toast.error("All fields are required.");
      return;
    }
    if (newPassword.length < 4) {
      toast.error("New password must be at least 4 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirm password do not match.");
      return;
    }

    if (!actor || !token) return;
    setChangePasswordDialog((d) => ({ ...d, isSubmitting: true }));
    try {
      const result = (await (actor as any).changePassword(
        token,
        currentPassword,
        newPassword,
      )) as SimpleResult;
      if ("ok" in result) {
        toast.success("Password changed successfully.");
        closeChangePasswordDialog();
      } else {
        toast.error(result.err);
        setChangePasswordDialog((d) => ({ ...d, isSubmitting: false }));
      }
    } catch {
      toast.error("Failed to change password. Please try again.");
      setChangePasswordDialog((d) => ({ ...d, isSubmitting: false }));
    }
  };

  // Stats
  const totalCount = leaves.length;
  const pendingCount = leaves.filter((l) => "Pending" in l.status).length;
  const approvedCount = leaves.filter((l) => "Approved" in l.status).length;
  const rejectedCount = leaves.filter((l) => "Rejected" in l.status).length;

  // Filtered view
  const filteredLeaves = leaves.filter((l) => {
    if (filter === "All") return true;
    if (filter === "Pending") return "Pending" in l.status;
    if (filter === "Approved") return "Approved" in l.status;
    if (filter === "Rejected") return "Rejected" in l.status;
    return true;
  });

  const stats = [
    {
      label: "Total Requests",
      value: totalCount,
      icon: Users,
      color: "text-primary",
      leftBorderColor: "oklch(var(--primary))",
    },
    {
      label: "Pending",
      value: pendingCount,
      icon: Clock,
      color: "text-amber-600",
      leftBorderColor: "#f59e0b",
    },
    {
      label: "Approved",
      value: approvedCount,
      icon: CheckCircle2,
      color: "text-green-600",
      leftBorderColor: "#22c55e",
    },
    {
      label: "Rejected",
      value: rejectedCount,
      icon: XCircle,
      color: "text-red-600",
      leftBorderColor: "#ef4444",
    },
  ];

  return (
    <div className="min-h-screen bg-secondary flex flex-col">
      {/* Navbar */}
      <header className="bg-white border-b border-border shadow-xs border-t-[3px] border-t-primary sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/assets/screenshot_2026-03-13_121927-019d4293-3512-7607-bebe-1695343f1501.png"
              alt="Infinexy Solution"
              className="h-10 w-auto object-contain"
            />
            <div className="w-px h-6 bg-border" />
            <div className="flex items-center gap-2">
              <span className="font-bold text-foreground text-base tracking-tight">
                LeaveFlow
              </span>
              <span className="inline-flex items-center px-2 py-0.5 text-[11px] font-semibold tracking-wider uppercase bg-primary/10 text-primary rounded border border-primary/20">
                Admin
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-semibold text-foreground leading-tight">
                {user?.fullName}
              </span>
              <span className="text-xs text-muted-foreground">
                Administrator
              </span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={openChangePasswordDialog}
              className="gap-1.5 border-border/70"
              data-ocid="admin.change_password.button"
            >
              <KeyRound className="h-4 w-4" />
              <span className="hidden sm:inline">Change Password</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={logout}
              className="gap-1.5 border-border/70"
              data-ocid="admin.logout.button"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-8 space-y-6">
        {/* Page Title */}
        <div>
          <h1 className="text-2xl font-bold text-foreground font-sans">
            Leave Management
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Review and manage all employee leave requests.
          </p>
        </div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {stats.map((s) => (
            <Card
              key={s.label}
              className="bg-card border border-border shadow-xs"
              style={{
                borderLeftWidth: "4px",
                borderLeftColor: s.leftBorderColor,
              }}
            >
              <CardContent className="pt-5 pb-4">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    {s.label}
                  </p>
                  <s.icon className={`h-4 w-4 ${s.color}`} />
                </div>
                <div className="mt-2 pt-2 border-t border-border">
                  <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </motion.div>

        {/* Leave Table */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Card className="shadow-card">
            <CardHeader className="pb-4 border-b border-border">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <CardTitle className="font-display text-xl">
                    Leave Requests
                  </CardTitle>
                  <CardDescription className="mt-0.5">
                    {filteredLeaves.length} request
                    {filteredLeaves.length !== 1 ? "s" : ""}{" "}
                    {filter !== "All" ? `(${filter.toLowerCase()})` : "total"}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={fetchLeaves}
                    disabled={isLoading}
                    className="gap-1.5 border-border/70"
                    data-ocid="admin.refresh.button"
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
                    />
                    Refresh
                  </Button>
                </div>
              </div>

              {/* Filter Tabs */}
              <Tabs
                value={filter}
                onValueChange={(v) => setFilter(v as FilterType)}
                className="mt-2"
              >
                <TabsList className="h-10 bg-muted/60 p-0.5">
                  <TabsTrigger
                    value="All"
                    className="text-xs"
                    data-ocid="admin.filter_all.tab"
                  >
                    All ({totalCount})
                  </TabsTrigger>
                  <TabsTrigger
                    value="Pending"
                    className="text-xs"
                    data-ocid="admin.filter_pending.tab"
                  >
                    Pending ({pendingCount})
                  </TabsTrigger>
                  <TabsTrigger
                    value="Approved"
                    className="text-xs"
                    data-ocid="admin.filter_approved.tab"
                  >
                    Approved ({approvedCount})
                  </TabsTrigger>
                  <TabsTrigger
                    value="Rejected"
                    className="text-xs"
                    data-ocid="admin.filter_rejected.tab"
                  >
                    Rejected ({rejectedCount})
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </CardHeader>

            <CardContent className="p-0">
              {isLoading ? (
                <div
                  className="p-6 space-y-3"
                  data-ocid="admin.leaves.loading_state"
                >
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-12 w-full rounded-md" />
                  ))}
                </div>
              ) : loadError ? (
                <div
                  className="p-8 text-center"
                  data-ocid="admin.leaves.error_state"
                >
                  <p className="text-sm text-destructive">{loadError}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={fetchLeaves}
                    className="mt-3 border-border/70"
                  >
                    Try Again
                  </Button>
                </div>
              ) : filteredLeaves.length === 0 ? (
                <div
                  className="p-12 text-center space-y-2"
                  data-ocid="admin.leaves.empty_state"
                >
                  <CheckCircle2 className="h-10 w-10 mx-auto text-muted-foreground/40" />
                  <p className="text-sm font-medium text-muted-foreground">
                    No {filter !== "All" ? filter.toLowerCase() : ""} leave
                    requests
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table data-ocid="admin.leaves.table">
                    <TableHeader>
                      <TableRow className="bg-muted/60">
                        <TableHead className="text-xs font-semibold uppercase tracking-wide">
                          Employee
                        </TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wide">
                          Leave Type
                        </TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wide">
                          Start
                        </TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wide">
                          End
                        </TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wide">
                          Reason
                        </TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wide">
                          Status
                        </TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wide">
                          Applied
                        </TableHead>
                        <TableHead className="text-xs font-semibold uppercase tracking-wide">
                          Actions
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredLeaves.map((leave, i) => (
                        <TableRow
                          key={String(leave.id)}
                          data-ocid={`admin.leaves.item.${i + 1}`}
                          className="hover:bg-muted/30 even:bg-muted/20"
                        >
                          <TableCell className="font-medium text-sm">
                            {leave.employeeName}
                          </TableCell>
                          <TableCell className="text-sm">
                            {leave.leaveType}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                            {leave.startDate}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                            {leave.endDate}
                          </TableCell>
                          <TableCell className="text-sm max-w-[160px] truncate">
                            {leave.reason}
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={leave.status} />
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                            {formatNano(leave.appliedAt)}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              {"Pending" in leave.status && (
                                <>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => openDialog(leave, "approve")}
                                    className="h-8 px-3 text-xs border-green-300 text-green-700 hover:bg-green-50 hover:border-green-400"
                                    data-ocid={`admin.approve.button.${i + 1}`}
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                                    Approve
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => openDialog(leave, "reject")}
                                    className="h-8 px-3 text-xs border-red-300 text-red-700 hover:bg-red-50 hover:border-red-400"
                                    data-ocid={`admin.reject.button.${i + 1}`}
                                  >
                                    <XCircle className="h-3.5 w-3.5 mr-1" />
                                    Reject
                                  </Button>
                                </>
                              )}
                              {!("Pending" in leave.status) && (
                                <span className="text-xs text-muted-foreground italic">
                                  {leave.remark || "—"}
                                </span>
                              )}
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => openDeleteDialog(leave)}
                                className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                data-ocid={`admin.delete.button.${i + 1}`}
                                title="Delete leave request"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-muted-foreground border-t border-border bg-white">
        © {new Date().getFullYear()} Infinexy Solution. All rights reserved.
      </footer>

      {/* Approve / Reject Dialog */}
      <Dialog
        open={dialog.open}
        onOpenChange={(open) => !open && closeDialog()}
      >
        <DialogContent
          className="sm:max-w-md"
          data-ocid={`admin.${dialog.type}_leave.dialog`}
        >
          <DialogHeader>
            <DialogTitle
              className={`font-display text-xl ${
                dialog.type === "approve" ? "text-green-700" : "text-red-700"
              }`}
            >
              {dialog.type === "approve" ? (
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5" />
                  Approve Leave Request
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  <XCircle className="h-5 w-5" />
                  Reject Leave Request
                </span>
              )}
            </DialogTitle>
            <DialogDescription className="text-sm">
              {dialog.leave && (
                <span>
                  <strong>{dialog.leave.employeeName}</strong> —{" "}
                  {dialog.leave.leaveType}
                  <br />
                  {dialog.leave.startDate} to {dialog.leave.endDate}
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-2">
            <Label htmlFor="action-remark" className="text-sm font-medium">
              Remark <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="action-remark"
              placeholder={`Enter your ${
                dialog.type === "approve" ? "approval" : "rejection"
              } remark...`}
              value={dialog.remark}
              onChange={(e) =>
                setDialog((d) => ({ ...d, remark: e.target.value }))
              }
              data-ocid="admin.remark.textarea"
              className="min-h-[90px] resize-none"
            />
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={closeDialog}
              disabled={dialog.isSubmitting}
              className="border-border/70"
              data-ocid="admin.dialog.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleConfirmAction}
              disabled={dialog.isSubmitting || !dialog.remark.trim()}
              className={`gap-2 ${
                dialog.type === "approve"
                  ? "bg-green-600 hover:bg-green-700 text-white"
                  : "bg-red-600 hover:bg-red-700 text-white"
              }`}
              data-ocid="admin.dialog.confirm_button"
            >
              {dialog.isSubmitting ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Processing...
                </>
              ) : dialog.type === "approve" ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm Approval
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4" />
                  Confirm Rejection
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog
        open={changePasswordDialog.open}
        onOpenChange={(open) => !open && closeChangePasswordDialog()}
      >
        <DialogContent
          className="sm:max-w-md"
          data-ocid="admin.change_password.dialog"
        >
          <DialogHeader>
            <DialogTitle className="font-display text-xl flex items-center gap-2">
              <KeyRound className="h-5 w-5 text-primary" />
              Change Password
            </DialogTitle>
            <DialogDescription className="text-sm">
              Update your admin account password.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="cp-current" className="text-sm font-medium">
                Current Password
              </Label>
              <Input
                id="cp-current"
                type="password"
                placeholder="Enter current password"
                value={changePasswordDialog.currentPassword}
                onChange={(e) =>
                  setChangePasswordDialog((d) => ({
                    ...d,
                    currentPassword: e.target.value,
                  }))
                }
                data-ocid="admin.change_password.input"
                disabled={changePasswordDialog.isSubmitting}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cp-new" className="text-sm font-medium">
                New Password
              </Label>
              <Input
                id="cp-new"
                type="password"
                placeholder="Enter new password (min. 4 characters)"
                value={changePasswordDialog.newPassword}
                onChange={(e) =>
                  setChangePasswordDialog((d) => ({
                    ...d,
                    newPassword: e.target.value,
                  }))
                }
                disabled={changePasswordDialog.isSubmitting}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="cp-confirm" className="text-sm font-medium">
                Confirm New Password
              </Label>
              <Input
                id="cp-confirm"
                type="password"
                placeholder="Re-enter new password"
                value={changePasswordDialog.confirmPassword}
                onChange={(e) =>
                  setChangePasswordDialog((d) => ({
                    ...d,
                    confirmPassword: e.target.value,
                  }))
                }
                disabled={changePasswordDialog.isSubmitting}
              />
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={closeChangePasswordDialog}
              disabled={changePasswordDialog.isSubmitting}
              className="border-border/70"
              data-ocid="admin.change_password.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={handleChangePassword}
              disabled={changePasswordDialog.isSubmitting}
              className="gap-2"
              data-ocid="admin.change_password.confirm_button"
            >
              {changePasswordDialog.isSubmitting ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" />
                  Update Password
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation AlertDialog */}
      <AlertDialog
        open={deleteDialog.open}
        onOpenChange={(open) => !open && closeDeleteDialog()}
      >
        <AlertDialogContent data-ocid="admin.delete_leave.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <Trash2 className="h-5 w-5" />
              Delete Leave Request
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm">
              {deleteDialog.leave && (
                <>
                  Are you sure you want to delete this leave request from{" "}
                  <strong>{deleteDialog.leave.employeeName}</strong> for{" "}
                  <strong>{deleteDialog.leave.leaveType}</strong> (
                  {deleteDialog.leave.startDate} to {deleteDialog.leave.endDate}
                  )?
                  <br />
                  <span className="text-destructive font-medium">
                    This action cannot be undone.
                  </span>
                </>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={deleteDialog.isSubmitting}
              data-ocid="admin.delete_leave.cancel_button"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteLeave}
              disabled={deleteDialog.isSubmitting}
              className="bg-destructive hover:bg-destructive/90 text-white gap-2"
              data-ocid="admin.delete_leave.confirm_button"
            >
              {deleteDialog.isSubmitting ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4" />
                  Delete
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
