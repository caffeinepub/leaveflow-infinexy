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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  CalendarDays,
  ClipboardList,
  FileText,
  LogOut,
  PlusCircle,
  RefreshCw,
  Send,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import type { LeaveRequest, LeaveStatus, SimpleResult } from "../backend";
import { useAuth } from "../contexts/AuthContext";

const LEAVE_TYPES = [
  "Annual Leave",
  "Sick Leave",
  "Casual Leave",
  "Emergency Leave",
  "Maternity Leave",
  "Paternity Leave",
  "Vacation Leave",
  "Marriage Leave",
];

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

interface DeleteDialogState {
  open: boolean;
  leave: LeaveRequest | null;
  isSubmitting: boolean;
}

export default function EmployeeDashboard() {
  const { actor, token, user, logout } = useAuth();

  // Leave application form
  const [form, setForm] = useState({
    leaveType: "",
    startDate: "",
    endDate: "",
    reason: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // My leaves list
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [isLoadingLeaves, setIsLoadingLeaves] = useState(true);
  const [leavesError, setLeavesError] = useState("");

  // Delete dialog
  const [deleteDialog, setDeleteDialog] = useState<DeleteDialogState>({
    open: false,
    leave: null,
    isSubmitting: false,
  });

  const fetchLeaves = useCallback(async () => {
    if (!actor || !token) return;
    setIsLoadingLeaves(true);
    setLeavesError("");
    try {
      const result = await actor.getMyLeaves(token);
      setLeaves(result);
    } catch {
      setLeavesError("Failed to load your leaves.");
    } finally {
      setIsLoadingLeaves(false);
    }
  }, [actor, token]);

  useEffect(() => {
    fetchLeaves();
  }, [fetchLeaves]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.leaveType ||
      !form.startDate ||
      !form.endDate ||
      !form.reason.trim()
    ) {
      toast.error("Please fill in all fields.");
      return;
    }
    if (new Date(form.startDate) > new Date(form.endDate)) {
      toast.error("Start date cannot be after end date.");
      return;
    }
    if (!actor || !token) return;

    setIsSubmitting(true);
    try {
      const result = await actor.applyLeave(
        token,
        form.leaveType,
        form.startDate,
        form.endDate,
        form.reason,
      );
      if ("ok" in result) {
        toast.success(
          "Leave application submitted successfully! Your manager will review it shortly.",
        );
        setForm({ leaveType: "", startDate: "", endDate: "", reason: "" });
        await fetchLeaves();
      } else {
        toast.error(result.err);
      }
    } catch {
      toast.error("Failed to submit leave application.");
    } finally {
      setIsSubmitting(false);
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

  const pendingCount = leaves.filter((l) => "Pending" in l.status).length;
  const approvedCount = leaves.filter((l) => "Approved" in l.status).length;
  const rejectedCount = leaves.filter((l) => "Rejected" in l.status).length;

  const statCards = [
    {
      label: "Pending",
      count: pendingCount,
      color: "text-amber-600",
      leftBorderColor: "#f59e0b",
    },
    {
      label: "Approved",
      count: approvedCount,
      color: "text-green-600",
      leftBorderColor: "#22c55e",
    },
    {
      label: "Rejected",
      count: rejectedCount,
      color: "text-red-600",
      leftBorderColor: "#ef4444",
    },
  ];

  return (
    <div className="min-h-screen bg-secondary flex flex-col">
      {/* Navbar */}
      <header className="bg-white border-b border-border shadow-xs border-t-[3px] border-t-primary sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/assets/screenshot_2026-03-13_121927-019d4293-3512-7607-bebe-1695343f1501.png"
              alt="Infinexy Solution"
              className="h-10 w-auto object-contain"
            />
            <div className="w-px h-6 bg-border" />
            <span className="font-bold text-foreground text-base tracking-tight">
              LeaveFlow
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-sm font-semibold text-foreground leading-tight">
                {user?.fullName}
              </span>
              <span className="text-xs text-muted-foreground">Employee</span>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={logout}
              className="gap-1.5 border-border/70"
              data-ocid="employee.logout.button"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto w-full px-6 py-8 space-y-6">
        {/* Stats Row */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="grid grid-cols-3 gap-4"
        >
          {statCards.map((s) => (
            <Card
              key={s.label}
              className="bg-card border border-border shadow-xs"
              style={{
                borderLeftWidth: "4px",
                borderLeftColor: s.leftBorderColor,
              }}
            >
              <CardContent className="pt-4 pb-4">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  {s.label}
                </p>
                <div className="mt-2 pt-2 border-t border-border">
                  <p className={`text-2xl font-bold ${s.color}`}>{s.count}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </motion.div>

        {/* Main Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.1 }}
        >
          <Tabs defaultValue="apply" className="w-full">
            <TabsList className="h-10 bg-muted/60 p-0.5">
              <TabsTrigger
                value="apply"
                className="gap-2 text-sm"
                data-ocid="employee.apply_leave.tab"
              >
                <PlusCircle className="h-4 w-4" />
                Apply Leave
              </TabsTrigger>
              <TabsTrigger
                value="myleaves"
                className="gap-2 text-sm"
                data-ocid="employee.my_leaves.tab"
              >
                <ClipboardList className="h-4 w-4" />
                My Leaves
                {pendingCount > 0 && (
                  <span className="ml-1 bg-amber-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {pendingCount}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>

            {/* Apply Leave Tab */}
            <TabsContent value="apply" className="mt-6">
              <Card className="shadow-card">
                <CardHeader className="pb-4 border-b border-border">
                  <CardTitle className="font-display text-xl flex items-center gap-2">
                    <CalendarDays className="h-5 w-5 text-primary" />
                    New Leave Application
                  </CardTitle>
                  <CardDescription>
                    Fill in the details below to submit your leave request for
                    approval.
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-6">
                  <form onSubmit={handleApply} className="space-y-5">
                    <div className="space-y-1.5">
                      <Label className="text-sm font-medium">Leave Type</Label>
                      <Select
                        value={form.leaveType}
                        onValueChange={(val) =>
                          setForm((p) => ({ ...p, leaveType: val }))
                        }
                      >
                        <SelectTrigger
                          data-ocid="apply_leave.type.select"
                          className="h-10"
                        >
                          <SelectValue placeholder="Select leave type" />
                        </SelectTrigger>
                        <SelectContent>
                          {LEAVE_TYPES.map((t) => (
                            <SelectItem key={t} value={t}>
                              {t}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <Label
                          htmlFor="start-date"
                          className="text-sm font-medium"
                        >
                          Start Date
                        </Label>
                        <Input
                          id="start-date"
                          type="date"
                          value={form.startDate}
                          onChange={(e) =>
                            setForm((p) => ({
                              ...p,
                              startDate: e.target.value,
                            }))
                          }
                          data-ocid="apply_leave.start_date.input"
                          className="h-10"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label
                          htmlFor="end-date"
                          className="text-sm font-medium"
                        >
                          End Date
                        </Label>
                        <Input
                          id="end-date"
                          type="date"
                          value={form.endDate}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, endDate: e.target.value }))
                          }
                          data-ocid="apply_leave.end_date.input"
                          className="h-10"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="reason" className="text-sm font-medium">
                        Reason for Leave
                      </Label>
                      <Textarea
                        id="reason"
                        placeholder="Please provide a brief reason for your leave request..."
                        value={form.reason}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, reason: e.target.value }))
                        }
                        data-ocid="apply_leave.reason.textarea"
                        className="min-h-[100px] resize-none"
                      />
                    </div>

                    <Button
                      type="submit"
                      className="gap-2"
                      disabled={isSubmitting}
                      data-ocid="apply_leave.submit_button"
                    >
                      {isSubmitting ? (
                        <>
                          <RefreshCw className="h-4 w-4 animate-spin" />
                          Submitting...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          Submit Application
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            {/* My Leaves Tab */}
            <TabsContent value="myleaves" className="mt-6">
              <Card className="shadow-card">
                <CardHeader className="pb-4 border-b border-border">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="font-display text-xl flex items-center gap-2">
                        <FileText className="h-5 w-5 text-primary" />
                        My Leave History
                      </CardTitle>
                      <CardDescription>
                        Track the status of all your leave applications.
                      </CardDescription>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={fetchLeaves}
                      disabled={isLoadingLeaves}
                      className="gap-1.5 border-border/70"
                      data-ocid="my_leaves.refresh.button"
                    >
                      <RefreshCw
                        className={`h-4 w-4 ${
                          isLoadingLeaves ? "animate-spin" : ""
                        }`}
                      />
                      Refresh
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {isLoadingLeaves ? (
                    <div
                      className="p-6 space-y-3"
                      data-ocid="my_leaves.loading_state"
                    >
                      {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-12 w-full rounded-md" />
                      ))}
                    </div>
                  ) : leavesError ? (
                    <div
                      className="p-8 text-center text-destructive"
                      data-ocid="my_leaves.error_state"
                    >
                      <p className="text-sm">{leavesError}</p>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={fetchLeaves}
                        className="mt-3 border-border/70"
                      >
                        Try Again
                      </Button>
                    </div>
                  ) : leaves.length === 0 ? (
                    <div
                      className="p-12 text-center space-y-2"
                      data-ocid="my_leaves.empty_state"
                    >
                      <CalendarDays className="h-10 w-10 mx-auto text-muted-foreground/50" />
                      <p className="text-sm font-medium text-muted-foreground">
                        No leave applications yet
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Use the &quot;Apply Leave&quot; tab to submit your first
                        request.
                      </p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table data-ocid="my_leaves.table">
                        <TableHeader>
                          <TableRow className="bg-muted/60">
                            <TableHead className="text-xs font-semibold uppercase tracking-wide">
                              Type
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
                              Remark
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
                          {leaves.map((leave, i) => (
                            <TableRow
                              key={String(leave.id)}
                              data-ocid={`my_leaves.item.${i + 1}`}
                              className="hover:bg-muted/30 even:bg-muted/20"
                            >
                              <TableCell className="font-medium text-sm">
                                {leave.leaveType}
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {leave.startDate}
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {leave.endDate}
                              </TableCell>
                              <TableCell className="text-sm max-w-[160px] truncate">
                                {leave.reason}
                              </TableCell>
                              <TableCell>
                                <StatusBadge status={leave.status} />
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {leave.remark || (
                                  <span className="text-muted-foreground/50 italic">
                                    —
                                  </span>
                                )}
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                                {formatNano(leave.appliedAt)}
                              </TableCell>
                              <TableCell>
                                {"Pending" in leave.status ? (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => openDeleteDialog(leave)}
                                    className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                    data-ocid={`my_leaves.delete.button.${i + 1}`}
                                    title="Delete leave request"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </Button>
                                ) : (
                                  <span className="text-muted-foreground/40 text-xs">
                                    —
                                  </span>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="py-4 text-center text-xs text-muted-foreground border-t border-border bg-white">
        © {new Date().getFullYear()} Infinexy Solution. All rights reserved.
      </footer>

      {/* Delete Confirmation AlertDialog */}
      <AlertDialog
        open={deleteDialog.open}
        onOpenChange={(open) => !open && closeDeleteDialog()}
      >
        <AlertDialogContent data-ocid="my_leaves.delete_leave.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <Trash2 className="h-5 w-5" />
              Delete Leave Request
            </AlertDialogTitle>
            <AlertDialogDescription className="text-sm">
              {deleteDialog.leave && (
                <>
                  Are you sure you want to delete your{" "}
                  <strong>{deleteDialog.leave.leaveType}</strong> request (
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
              data-ocid="my_leaves.delete_leave.cancel_button"
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteLeave}
              disabled={deleteDialog.isSubmitting}
              className="bg-destructive hover:bg-destructive/90 text-white gap-2"
              data-ocid="my_leaves.delete_leave.confirm_button"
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
