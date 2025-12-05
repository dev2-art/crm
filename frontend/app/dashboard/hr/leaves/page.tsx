'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Calendar, CheckCircle, XCircle, Clock, Filter, Users } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface LeaveType {
  id: number;
  code: string;
  name: string;
  maxDays: number;
  carryForward: boolean;
  isActive: boolean;
}

interface LeaveRequest {
  id: number;
  empId: number;
  employee?: {
    id: number;
    empCode: string;
    firstName: string;
    lastName: string;
    department?: { name: string };
  };
  leaveType: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: string;
  approvedBy?: number;
  approvedAt?: string;
  rejectionReason?: string;
  createdAt: string;
}

interface LeaveBalance {
  id: number;
  employeeId: number;
  leaveTypeId: number;
  leaveType?: LeaveType;
  year: number;
  totalAllocated: number;
  used: number;
  pending: number;
  available: number;
}

export default function LeavesPage() {
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [leaveBalances, setLeaveBalances] = useState<LeaveBalance[]>([]);
  const [loading, setLoading] = useState(true);
  const [isApplicationModalOpen, setIsApplicationModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState('my-leaves');
  const [formData, setFormData] = useState({
    leaveTypeId: '',
    startDate: '',
    endDate: '',
    reason: '',
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchLeaveTypes();
    fetchLeaveRequests();
    fetchLeaveBalances();
  }, []);

  const fetchLeaveTypes = async () => {
    try {
      const data = await apiClient.getActiveLeaveTypes();
      setLeaveTypes(data);
    } catch (error: any) {
      console.error('Failed to fetch leave types:', error);
    }
  };

  const fetchLeaveRequests = async () => {
    setLoading(true);
    try {
      const data = await apiClient.getLeaveRequests();
      setLeaveRequests(data);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to fetch leave requests',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchLeaveBalances = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const employeeId = user.employee_id || user.employeeId || 1;
      const currentYear = new Date().getFullYear();
      const data = await apiClient.getLeaveBalance(employeeId, currentYear);
      setLeaveBalances(data);
    } catch (error: any) {
      console.error('Failed to fetch leave balances:', error);
    }
  };

  const calculateWorkingDays = (startDate: string, endDate: string): number => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    let days = 0;
    
    for (let date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
      const dayOfWeek = date.getDay();
      if (dayOfWeek !== 0 && dayOfWeek !== 6) { // Exclude weekends
        days++;
      }
    }
    
    return days;
  };

  const handleOpenApplicationModal = () => {
    setFormData({
      leaveTypeId: '',
      startDate: '',
      endDate: '',
      reason: '',
    });
    setIsApplicationModalOpen(true);
  };

  const handleSubmitLeaveApplication = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.leaveTypeId || !formData.startDate || !formData.endDate) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields',
        variant: 'destructive',
      });
      return;
    }

    const workingDays = calculateWorkingDays(formData.startDate, formData.endDate);
    
    if (workingDays <= 0) {
      toast({
        title: 'Error',
        description: 'End date must be after start date',
        variant: 'destructive',
      });
      return;
    }

    try {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const employeeId = user.employee_id || user.employeeId || 1;
      
      await apiClient.createLeaveRequest({
        employeeId: employeeId,
        leaveTypeId: parseInt(formData.leaveTypeId),
        startDate: formData.startDate,
        endDate: formData.endDate,
        reason: formData.reason,
      });

      toast({
        title: 'Success',
        description: `Leave application submitted for ${workingDays} working days`,
      });

      setIsApplicationModalOpen(false);
      fetchLeaveRequests();
      fetchLeaveBalances();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to submit leave application',
        variant: 'destructive',
      });
    }
  };

  const handleApproveLeave = async (leaveId: number) => {
    try {
      await apiClient.updateLeaveRequest(leaveId, { status: 'APPROVED' });
      toast({
        title: 'Success',
        description: 'Leave request approved',
      });
      fetchLeaveRequests();
      fetchLeaveBalances();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to approve leave request',
        variant: 'destructive',
      });
    }
  };

  const handleRejectLeave = async (leaveId: number) => {
    const reason = prompt('Please enter rejection reason:');
    if (!reason) return;

    try {
      await apiClient.updateLeaveRequest(leaveId, { 
        status: 'REJECTED',
        rejectionReason: reason 
      });
      toast({
        title: 'Success',
        description: 'Leave request rejected',
      });
      fetchLeaveRequests();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to reject leave request',
        variant: 'destructive',
      });
    }
  };

  const filteredLeaveRequests = leaveRequests.filter(leave => {
    if (statusFilter === 'all') return true;
    return leave.status === statusFilter;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return <Badge variant="secondary"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'APPROVED':
        return <Badge variant="default"><CheckCircle className="h-3 w-3 mr-1" />Approved</Badge>;
      case 'REJECTED':
        return <Badge variant="destructive"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const workingDays = formData.startDate && formData.endDate 
    ? calculateWorkingDays(formData.startDate, formData.endDate)
    : 0;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Calendar className="h-8 w-8" />
            Leave Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage leave applications and approvals
          </p>
        </div>
        <Button onClick={handleOpenApplicationModal} className="gap-2">
          <Plus className="h-4 w-4" />
          Apply for Leave
        </Button>
      </div>

      {/* Leave Balance Summary */}
      <div className="grid gap-4 md:grid-cols-4">
        {leaveTypes.map((type) => (
          <Card key={type.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{type.name}</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{type.maxDays}</div>
              <p className="text-xs text-muted-foreground">
                days allocated
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList>
          <TabsTrigger value="my-leaves">
            <Calendar className="h-4 w-4 mr-2" />
            My Leaves
          </TabsTrigger>
          <TabsTrigger value="team-leaves">
            <Users className="h-4 w-4 mr-2" />
            Team Leaves (Manager)
          </TabsTrigger>
        </TabsList>

        {/* My Leaves Tab */}
        <TabsContent value="my-leaves">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>My Leave Requests</CardTitle>
                  <CardDescription>
                    View and track your leave applications
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="flex h-9 rounded-md border border-input bg-background px-3 py-1 text-sm"
                  >
                    <option value="all">All Status</option>
                    <option value="PENDING">Pending</option>
                    <option value="APPROVED">Approved</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">Loading leave requests...</div>
              ) : filteredLeaveRequests.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No leave requests found
                </div>
              ) : (
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Leave Type</TableHead>
                        <TableHead>Start Date</TableHead>
                        <TableHead>End Date</TableHead>
                        <TableHead>Days</TableHead>
                        <TableHead>Reason</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Applied On</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredLeaveRequests.map((leave) => (
                        <TableRow key={leave.id}>
                          <TableCell className="font-medium">{leave.leaveType}</TableCell>
                          <TableCell>{new Date(leave.startDate).toLocaleDateString()}</TableCell>
                          <TableCell>{new Date(leave.endDate).toLocaleDateString()}</TableCell>
                          <TableCell>{leave.days}</TableCell>
                          <TableCell className="max-w-xs truncate">{leave.reason}</TableCell>
                          <TableCell>{getStatusBadge(leave.status)}</TableCell>
                          <TableCell>{new Date(leave.createdAt).toLocaleDateString()}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Team Leaves Tab (Manager Approval) */}
        <TabsContent value="team-leaves">
          <Card>
            <CardHeader>
              <CardTitle>Team Leave Requests</CardTitle>
              <CardDescription>
                Approve or reject leave requests from your team members
              </CardDescription>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="text-center py-8 text-muted-foreground">Loading team leave requests...</div>
              ) : leaveRequests.filter(l => l.status === 'PENDING').length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No pending leave requests
                </div>
              ) : (
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Employee</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Leave Type</TableHead>
                        <TableHead>Start Date</TableHead>
                        <TableHead>End Date</TableHead>
                        <TableHead>Days</TableHead>
                        <TableHead>Reason</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {leaveRequests.filter(l => l.status === 'PENDING').map((leave) => (
                        <TableRow key={leave.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">
                                {leave.employee?.firstName} {leave.employee?.lastName}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {leave.employee?.empCode}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>{leave.employee?.department?.name || 'N/A'}</TableCell>
                          <TableCell className="font-medium">{leave.leaveType}</TableCell>
                          <TableCell>{new Date(leave.startDate).toLocaleDateString()}</TableCell>
                          <TableCell>{new Date(leave.endDate).toLocaleDateString()}</TableCell>
                          <TableCell>{leave.days}</TableCell>
                          <TableCell className="max-w-xs truncate">{leave.reason}</TableCell>
                          <TableCell>{getStatusBadge(leave.status)}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleApproveLeave(leave.id)}
                                className="text-green-600 hover:text-green-700"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleRejectLeave(leave.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <XCircle className="h-4 w-4" />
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
        </TabsContent>
      </Tabs>

      {/* Leave Application Modal */}
      <Dialog open={isApplicationModalOpen} onOpenChange={setIsApplicationModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Apply for Leave
            </DialogTitle>
            <DialogDescription>
              Submit a new leave application
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitLeaveApplication}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="leaveType">Leave Type *</Label>
                <select
                  id="leaveType"
                  value={formData.leaveTypeId}
                  onChange={(e) => setFormData({ ...formData, leaveTypeId: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  required
                >
                  <option value="">Select leave type</option>
                  {leaveTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.name} (Max: {type.maxDays} days)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate">Start Date *</Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endDate">End Date *</Label>
                  <Input
                    id="endDate"
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    required
                  />
                </div>
              </div>

              {workingDays > 0 && (
                <div className="p-4 bg-muted rounded-lg">
                  <p className="text-sm font-medium">
                    Total Working Days: <span className="text-lg font-bold">{workingDays}</span>
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    (Excludes weekends)
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="reason">Reason *</Label>
                <textarea
                  id="reason"
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  className="flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  placeholder="Please provide a reason for your leave"
                  required
                />
              </div>

              {formData.leaveTypeId && (
                <div className="p-4 border rounded-lg bg-blue-50 dark:bg-blue-950">
                  <p className="text-sm font-medium mb-2">Leave Balance</p>
                  <p className="text-xs text-muted-foreground">
                    Available balance will be validated upon submission
                  </p>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsApplicationModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                Submit Application
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
