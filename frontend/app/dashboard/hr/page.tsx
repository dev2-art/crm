'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { apiClient } from '@/lib/api';
import { hasModuleAccess } from '@/lib/permissions';
import { useToast } from '@/hooks/use-toast';
import { 
  Users, UserPlus, Calendar, Clock, DollarSign, 
  FileText, Calculator, UsersIcon, CheckCircle2,
  XCircle, AlertCircle, Briefcase,
  ClipboardList, Receipt, FileSpreadsheet, ArrowLeft, Loader2, Eye,
  Building2, CalendarDays, Folder, Key, RotateCcw, UserX, UserCheck, Copy
} from 'lucide-react';
import { EmployeeModal } from '@/components/hr/EmployeeModal';
import { DocumentsDialog } from '@/components/hr/DocumentsDialog';
import { FeatureGate } from '@/components/FeatureGate';
import { Features } from '@/lib/features';

interface Employee {
  id: number;
  empCode: string;
  name: string;
  email: string;
  department: string;
  designation: string;
  hireDate: string;
  salary: number;
  status: string;
  userId?: number;
  loginEmail?: string;
  credentialStatus?: 'none' | 'active' | 'suspended';
}

interface AttendanceRecord {
  empId: number;
  name: string;
  empCode: string;
  department: string;
  status: string;
  checkIn: string;
  checkOut: string;
}

interface LeaveRequest {
  id: number;
  empId: number;
  employee: {
    name: string;
    empCode: string;
  };
  leaveType: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: string;
}

interface HRKpis {
  totalEmployees: number;
  presentToday: number;
  pendingLeaves: number;
  averageSalary: number;
}

export default function HRDashboardPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [kpisLoading, setKpisLoading] = useState(true);
  const [employeesLoading, setEmployeesLoading] = useState(true);
  const [leavesLoading, setLeavesLoading] = useState(true);
  const [attendanceLoading, setAttendanceLoading] = useState(true);
  
  const [kpis, setKpis] = useState<HRKpis>({ totalEmployees: 0, presentToday: 0, pendingLeaves: 0, averageSalary: 0 });
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  
  const [showAddEmployeeDialog, setShowAddEmployeeDialog] = useState(false);
  const [showApplyLeaveDialog, setShowApplyLeaveDialog] = useState(false);
  const [actionDialogTitle, setActionDialogTitle] = useState('');
  const [showActionDialog, setShowActionDialog] = useState(false);
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState<number | null>(null);
  const [showDocumentsDialog, setShowDocumentsDialog] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [showCredentialDialog, setShowCredentialDialog] = useState(false);
  const [credentialAction, setCredentialAction] = useState<'generate' | 'reset' | 'suspend' | 'reactivate'>('generate');
  const [credentialLoading, setCredentialLoading] = useState(false);
  const [tempPassword, setTempPassword] = useState<string | null>(null);
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [overrideEmail, setOverrideEmail] = useState<string>('');

  const [newEmployee, setNewEmployee] = useState({
    empCode: '',
    name: '',
    email: '',
    department: '',
    designation: '',
    hireDate: '',
    salary: '',
    status: 'permanent'
  });

  const [newLeave, setNewLeave] = useState({
    empId: '',
    leaveType: 'casual',
    startDate: '',
    endDate: '',
    days: 1,
    reason: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const profile = await apiClient.getProfile();
        setUser(profile);

        if (!hasModuleAccess(profile.role, 'hr')) {
          router.push('/dashboard');
          return;
        }

        setLoading(false);
        
        fetchKpis();
        fetchEmployees();
        fetchLeaveRequests();
        fetchAttendance();
      } catch (error) {
        console.error('Failed to load HR dashboard:', error);
        toast({
          title: 'Error',
          description: 'Failed to load HR dashboard',
          variant: 'destructive',
        });
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  const fetchKpis = async () => {
    try {
      setKpisLoading(true);
      const data = await apiClient.getHRKpis();
      setKpis(data);
    } catch (error) {
      console.error('Failed to load KPIs:', error);
      toast({
        title: 'Error',
        description: 'Failed to load HR KPIs',
        variant: 'destructive',
      });
    } finally {
      setKpisLoading(false);
    }
  };

  const fetchEmployees = async () => {
    try {
      setEmployeesLoading(true);
      const response = await apiClient.getEmployees({ limit: 100 });
      setEmployees(response.data || []);
    } catch (error) {
      console.error('Failed to load employees:', error);
      toast({
        title: 'Error',
        description: 'Failed to load employees',
        variant: 'destructive',
      });
    } finally {
      setEmployeesLoading(false);
    }
  };

  const fetchLeaveRequests = async () => {
    try {
      setLeavesLoading(true);
      const response = await apiClient.getLeaves({ limit: 100 });
      setLeaveRequests(response.data || []);
    } catch (error) {
      console.error('Failed to load leave requests:', error);
      toast({
        title: 'Error',
        description: 'Failed to load leave requests',
        variant: 'destructive',
      });
    } finally {
      setLeavesLoading(false);
    }
  };

  const fetchAttendance = async () => {
    try {
      setAttendanceLoading(true);
      const data = await apiClient.getTodayAttendance();
      setAttendanceRecords(data.records || []);
    } catch (error) {
      console.error('Failed to load attendance:', error);
      toast({
        title: 'Error',
        description: 'Failed to load attendance',
        variant: 'destructive',
      });
    } finally {
      setAttendanceLoading(false);
    }
  };

  const handleAddEmployee = async () => {
    try {
      await apiClient.createEmployee({
        ...newEmployee,
        salary: parseFloat(newEmployee.salary),
      });
      
      toast({
        title: 'Success',
        description: 'Employee added successfully',
      });
      
      setShowAddEmployeeDialog(false);
      setNewEmployee({
        empCode: '',
        name: '',
        email: '',
        department: '',
        designation: '',
        hireDate: '',
        salary: '',
        status: 'permanent'
      });
      
      fetchEmployees();
      fetchKpis();
    } catch (error: any) {
      console.error('Failed to add employee:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to add employee',
        variant: 'destructive',
      });
    }
  };

  const handleApplyLeave = async () => {
    try {
      await apiClient.createLeave({
        ...newLeave,
        empId: parseInt(newLeave.empId),
      });
      
      toast({
        title: 'Success',
        description: 'Leave request submitted successfully',
      });
      
      setShowApplyLeaveDialog(false);
      setNewLeave({
        empId: '',
        leaveType: 'casual',
        startDate: '',
        endDate: '',
        days: 1,
        reason: ''
      });
      
      fetchLeaveRequests();
      fetchKpis();
    } catch (error: any) {
      console.error('Failed to apply leave:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to apply leave',
        variant: 'destructive',
      });
    }
  };

  const handleLeaveAction = async (leaveId: number, status: string) => {
    try {
      await apiClient.updateLeaveStatus(leaveId, status);
      
      toast({
        title: 'Success',
        description: `Leave request ${status} successfully`,
      });
      
      fetchLeaveRequests();
      fetchKpis();
    } catch (error: any) {
      console.error('Failed to update leave:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to update leave request',
        variant: 'destructive',
      });
    }
  };

  const handleActionClick = (title: string) => {
    if (title === 'Apply Leave') {
      setShowApplyLeaveDialog(true);
    } else {
      setActionDialogTitle(title);
      setShowActionDialog(true);
    }
  };

  const handleViewEmployee = (employeeId: number) => {
    setSelectedEmployeeId(employeeId);
    setShowEmployeeModal(true);
  };

  const handleEmployeeModalClose = () => {
    setShowEmployeeModal(false);
    setSelectedEmployeeId(null);
  };

  const handleEmployeeUpdate = () => {
    fetchEmployees();
  };

  const handleCredentialAction = async (employee: Employee, action: 'generate' | 'reset' | 'suspend' | 'reactivate') => {
    setSelectedEmployee(employee);
    setCredentialAction(action);
    setOverrideEmail('');
    setShowCredentialDialog(true);
  };

  const confirmCredentialAction = async () => {
    if (!selectedEmployee) return;

    try {
      setCredentialLoading(true);
      let result;

      switch (credentialAction) {
        case 'generate':
          result = await apiClient.generateEmployeeCredentials(
            selectedEmployee.id,
            overrideEmail ? { email: overrideEmail } : undefined
          );
          setTempPassword(result.tempPassword);
          setShowPasswordDialog(true);
          toast({
            title: 'Success',
            description: 'Login credentials generated successfully',
          });
          break;
        case 'reset':
          result = await apiClient.resetEmployeeCredentials(selectedEmployee.id);
          setTempPassword(result.tempPassword);
          setShowPasswordDialog(true);
          toast({
            title: 'Success',
            description: 'Login credentials reset successfully',
          });
          break;
        case 'suspend':
          await apiClient.suspendEmployeeCredentials(selectedEmployee.id);
          toast({
            title: 'Success',
            description: 'User access suspended successfully',
          });
          break;
        case 'reactivate':
          await apiClient.reactivateEmployeeCredentials(selectedEmployee.id);
          toast({
            title: 'Success',
            description: 'User access reactivated successfully',
          });
          break;
      }

      setShowCredentialDialog(false);
      fetchEmployees();
    } catch (error: any) {
      console.error('Credential action failed:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || error.message || 'Failed to perform action',
        variant: 'destructive',
      });
    } finally {
      setCredentialLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: 'Copied',
      description: 'Password copied to clipboard',
    });
  };

  const presentPercentage = kpis.totalEmployees > 0 
    ? Math.round((kpis.presentToday / kpis.totalEmployees) * 100) 
    : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading HR Dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push('/dashboard')}
                className="text-white hover:bg-white/20"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center space-x-3">
              <Briefcase className="h-8 w-8" />
              <h1 className="text-3xl font-bold">HR & Payroll Management</h1>
            </div>
            <p className="mt-2 text-blue-100">Enhanced employee management with integrated leave policy & automated payroll</p>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-l-4 border-l-blue-500 hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Employees</CardTitle>
              <Users className="h-5 w-5 text-blue-500" />
            </CardHeader>
            <CardContent>
              {kpisLoading ? (
                <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
              ) : (
                <>
                  <div className="text-3xl font-bold text-gray-900">{kpis.totalEmployees}</div>
                  <p className="text-xs text-green-600 mt-1">Active workforce</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500 hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Present Today</CardTitle>
              <CheckCircle2 className="h-5 w-5 text-green-500" />
            </CardHeader>
            <CardContent>
              {kpisLoading ? (
                <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
              ) : (
                <>
                  <div className="text-3xl font-bold text-gray-900">{kpis.presentToday}</div>
                  <p className="text-xs text-green-600 mt-1">{presentPercentage}% attendance</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-orange-500 hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Pending Leaves</CardTitle>
              <FileText className="h-5 w-5 text-orange-500" />
            </CardHeader>
            <CardContent>
              {kpisLoading ? (
                <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
              ) : (
                <>
                  <div className="text-3xl font-bold text-gray-900">{kpis.pendingLeaves}</div>
                  <p className="text-xs text-orange-600 mt-1">Require approval</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500 hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Average Salary</CardTitle>
              <DollarSign className="h-5 w-5 text-purple-500" />
            </CardHeader>
            <CardContent>
              {kpisLoading ? (
                <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
              ) : (
                <>
                  <div className="text-3xl font-bold text-gray-900">₹{kpis.averageSalary.toLocaleString()}</div>
                  <p className="text-xs text-gray-600 mt-1">Monthly average</p>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Action Buttons */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
              <FeatureGate featureKey={Features.HR.ADD_EMPLOYEE}>
                <Button
                  onClick={() => router.push('/dashboard/hr/employees/add')}
                  className="bg-green-500 hover:bg-green-600 text-white flex flex-col items-center justify-center h-20 space-y-1"
                >
                  <UserPlus className="h-5 w-5" />
                  <span className="text-xs">Add Employee</span>
                </Button>
              </FeatureGate>

              <FeatureGate featureKey={Features.HR.APPLY_LEAVE}>
                <Button
                  onClick={() => handleActionClick('Apply Leave')}
                  className="bg-orange-500 hover:bg-orange-600 text-white flex flex-col items-center justify-center h-20 space-y-1"
                >
                  <Calendar className="h-5 w-5" />
                  <span className="text-xs">Apply Leave</span>
                </Button>
              </FeatureGate>

              <FeatureGate featureKey={Features.HR.VIEW_LEAVES}>
                <Button
                  onClick={() => handleActionClick('Leave Balance')}
                  className="bg-teal-500 hover:bg-teal-600 text-white flex flex-col items-center justify-center h-20 space-y-1"
                >
                  <ClipboardList className="h-5 w-5" />
                  <span className="text-xs">Leave Balance</span>
                </Button>
              </FeatureGate>

              <Button
                onClick={() => handleActionClick('Mark Attendance')}
                className="bg-blue-500 hover:bg-blue-600 text-white flex flex-col items-center justify-center h-20 space-y-1"
              >
                <Clock className="h-5 w-5" />
                <span className="text-xs">Mark Attendance</span>
              </Button>

              <FeatureGate featureKey={Features.HR_PAYROLL.VIEW}>
                <Button
                  onClick={() => handleActionClick('Calculate Payroll')}
                  className="bg-purple-500 hover:bg-purple-600 text-white flex flex-col items-center justify-center h-20 space-y-1"
                >
                  <Calculator className="h-5 w-5" />
                  <span className="text-xs">Calculate Payroll</span>
                </Button>
              </FeatureGate>

              <FeatureGate featureKey={Features.HR_PAYROLL.BULK}>
                <Button
                  onClick={() => handleActionClick('Bulk Payroll')}
                  className="bg-indigo-500 hover:bg-indigo-600 text-white flex flex-col items-center justify-center h-20 space-y-1"
                >
                  <UsersIcon className="h-5 w-5" />
                  <span className="text-xs">Bulk Payroll</span>
                </Button>
              </FeatureGate>

              <FeatureGate featureKey={Features.HR_PAYROLL.VIEW}>
                <Button
                  onClick={() => handleActionClick('Process Payroll')}
                  className="bg-violet-500 hover:bg-violet-600 text-white flex flex-col items-center justify-center h-20 space-y-1"
                >
                  <Receipt className="h-5 w-5" />
                  <span className="text-xs">Process Payroll</span>
                </Button>
              </FeatureGate>

              <FeatureGate featureKey={Features.HR.EXPORT}>
                <Button
                  onClick={() => handleActionClick('Generate Reports')}
                  className="bg-red-500 hover:bg-red-600 text-white flex flex-col items-center justify-center h-20 space-y-1"
                >
                  <FileSpreadsheet className="h-5 w-5" />
                  <span className="text-xs">Generate Reports</span>
                </Button>
              </FeatureGate>

              <FeatureGate featureKey={Features.HR.MANAGE_DEPARTMENTS}>
                <Button
                  onClick={() => router.push('/dashboard/hr/departments')}
                  className="bg-cyan-500 hover:bg-cyan-600 text-white flex flex-col items-center justify-center h-20 space-y-1"
                >
                  <Building2 className="h-5 w-5" />
                  <span className="text-xs">Manage Departments</span>
                </Button>
              </FeatureGate>

              <FeatureGate featureKey={Features.HR.MANAGE_ROLES}>
                <Button
                  onClick={() => router.push('/dashboard/hr/roles')}
                  className="bg-purple-500 hover:bg-purple-600 text-white flex flex-col items-center justify-center h-20 space-y-1"
                >
                  <Briefcase className="h-5 w-5" />
                  <span className="text-xs">Manage Roles</span>
                </Button>
              </FeatureGate>

              <FeatureGate featureKey={Features.HR.VIEW_LEAVES}>
                <Button
                  onClick={() => router.push('/dashboard/hr/leaves')}
                  className="bg-amber-500 hover:bg-amber-600 text-white flex flex-col items-center justify-center h-20 space-y-1"
                >
                  <CalendarDays className="h-5 w-5" />
                  <span className="text-xs">Leave Management</span>
                </Button>
              </FeatureGate>
            </div>
          </CardContent>
        </Card>

        {/* Company Leave Policy */}
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <AlertCircle className="h-5 w-5 text-blue-600" />
              <CardTitle className="text-lg font-semibold">Company Leave Policy (Fully Integrated)</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-semibold text-blue-900 mb-2">Casual Leave (CL)</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• 10 days per year</li>
                  <li>• 1 day per month cap</li>
                  <li>• Max 3 consecutive days</li>
                  <li>• 1 day advance notice</li>
                </ul>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h3 className="font-semibold text-green-900 mb-2">Sick Leave (SL)</h3>
                <ul className="text-sm text-green-800 space-y-1">
                  <li>• 7 days per year</li>
                  <li>• Medical certificate required</li>
                  <li>• No advance notice needed</li>
                  <li>• Can be extended</li>
                </ul>
              </div>

              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <h3 className="font-semibold text-purple-900 mb-2">Privilege Leave (PL)</h3>
                <ul className="text-sm text-purple-800 space-y-1">
                  <li>• 15 days per year</li>
                  <li>• 7 days advance notice</li>
                  <li>• Can be carried forward</li>
                  <li>• Encashment allowed</li>
                </ul>
              </div>

              <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                <h3 className="font-semibold text-orange-900 mb-2">Other Leave</h3>
                <ul className="text-sm text-orange-800 space-y-1">
                  <li>• Maternity: 180 days</li>
                  <li>• Paternity: 15 days</li>
                  <li>• Bereavement: 5 days</li>
                  <li>• Marriage: 7 days</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Today's Attendance */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold">Today's Attendance</CardTitle>
              <span className="text-sm text-gray-600">
                {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
          </CardHeader>
          <CardContent>
            {attendanceLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
              </div>
            ) : attendanceRecords.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No attendance records for today</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Employee ID</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Department</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">In Time</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceRecords.map((record) => (
                      <tr key={record.empId} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">{record.empCode}</td>
                        <td className="py-3 px-4 font-medium">{record.name}</td>
                        <td className="py-3 px-4">{record.department}</td>
                        <td className="py-3 px-4">{record.checkIn || '-'}</td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            record.status === 'present' ? 'bg-green-100 text-green-800' :
                            record.status === 'late' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Leave Requests */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Recent Leave Requests</CardTitle>
          </CardHeader>
          <CardContent>
            {leavesLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
              </div>
            ) : leaveRequests.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No leave requests found</p>
            ) : (
              <div className="space-y-4">
                {leaveRequests.slice(0, 10).map((leave) => (
                  <div key={leave.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold text-gray-900">{leave.employee?.name || 'Unknown'}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            leave.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            leave.status === 'approved' ? 'bg-green-100 text-green-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {leave.status.charAt(0).toUpperCase() + leave.status.slice(1)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {leave.leaveType.charAt(0).toUpperCase() + leave.leaveType.slice(1)} Leave • {leave.days} day(s)
                        </p>
                        <p className="text-sm text-gray-600">
                          {new Date(leave.startDate).toLocaleDateString()} - {new Date(leave.endDate).toLocaleDateString()}
                        </p>
                        <p className="text-sm text-gray-700 mt-2">{leave.reason}</p>
                      </div>
                      {leave.status === 'pending' && (
                        <FeatureGate featureKey={Features.HR.APPROVE_LEAVE}>
                          <div className="flex space-x-2 ml-4">
                            <Button
                              size="sm"
                              onClick={() => handleLeaveAction(leave.id, 'approved')}
                              className="bg-green-500 hover:bg-green-600"
                            >
                              <CheckCircle2 className="h-4 w-4 mr-1" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleLeaveAction(leave.id, 'rejected')}
                              variant="destructive"
                            >
                              <XCircle className="h-4 w-4 mr-1" />
                              Reject
                            </Button>
                          </div>
                        </FeatureGate>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Employee Directory */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Employee Directory</CardTitle>
          </CardHeader>
          <CardContent>
            {employeesLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
              </div>
            ) : employees.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No employees found</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Employee ID</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Name</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Email</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Department</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Position</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Salary</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.map((emp) => (
                      <tr key={emp.id} className="border-b hover:bg-gray-50">
                        <td className="py-3 px-4">{emp.empCode}</td>
                        <td className="py-3 px-4 font-medium">{emp.name}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">{emp.email}</td>
                        <td className="py-3 px-4">{emp.department}</td>
                        <td className="py-3 px-4">{emp.designation}</td>
                        <td className="py-3 px-4">₹{emp.salary.toLocaleString()}</td>
                        <td className="py-3 px-4">
                          <div className="flex flex-col space-y-1">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold inline-block w-fit ${
                              emp.status === 'permanent' ? 'bg-green-100 text-green-800' :
                              emp.status === 'contract' ? 'bg-blue-100 text-blue-800' :
                              emp.status === 'probation' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {emp.status.charAt(0).toUpperCase() + emp.status.slice(1)}
                            </span>
                            {emp.credentialStatus === 'suspended' && (
                              <span className="px-2 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-800 inline-block w-fit">
                                Suspended
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleViewEmployee(emp.id)}
                              className="h-8 w-8 p-0"
                              title="View Details"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setSelectedEmployee(emp);
                                setShowDocumentsDialog(true);
                              }}
                              className="h-8 w-8 p-0"
                              title="Manage Documents"
                            >
                              <Folder className="h-4 w-4" />
                            </Button>
                            {emp.credentialStatus === 'none' && (
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleCredentialAction(emp, 'generate')}
                                className="h-8 w-8 p-0 text-green-600 hover:text-green-700"
                                title="Generate Credentials"
                              >
                                <Key className="h-4 w-4" />
                              </Button>
                            )}
                            {emp.credentialStatus === 'active' && (
                              <>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleCredentialAction(emp, 'reset')}
                                  className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700"
                                  title="Reset Credentials"
                                >
                                  <RotateCcw className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleCredentialAction(emp, 'suspend')}
                                  className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                                  title="Suspend User"
                                >
                                  <UserX className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                            {emp.credentialStatus === 'suspended' && (
                              <>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleCredentialAction(emp, 'reset')}
                                  className="h-8 w-8 p-0 text-blue-600 hover:text-blue-700"
                                  title="Reset Credentials"
                                >
                                  <RotateCcw className="h-4 w-4" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleCredentialAction(emp, 'reactivate')}
                                  className="h-8 w-8 p-0 text-green-600 hover:text-green-700"
                                  title="Reactivate User"
                                >
                                  <UserCheck className="h-4 w-4" />
                                </Button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add Employee Dialog */}
      <Dialog open={showAddEmployeeDialog} onOpenChange={setShowAddEmployeeDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Employee</DialogTitle>
            <DialogDescription>Enter employee details to add them to the system</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="empCode">Employee Code</Label>
              <Input
                id="empCode"
                value={newEmployee.empCode}
                onChange={(e) => setNewEmployee({ ...newEmployee, empCode: e.target.value })}
                placeholder="EMP0001"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={newEmployee.name}
                onChange={(e) => setNewEmployee({ ...newEmployee, name: e.target.value })}
                placeholder="John Doe"
              />
            </div>
            <div className="space-y-2 col-span-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={newEmployee.email}
                onChange={(e) => setNewEmployee({ ...newEmployee, email: e.target.value })}
                placeholder="john@tripandevent.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="department">Department</Label>
              <Input
                id="department"
                value={newEmployee.department}
                onChange={(e) => setNewEmployee({ ...newEmployee, department: e.target.value })}
                placeholder="Sales"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="designation">Designation</Label>
              <Input
                id="designation"
                value={newEmployee.designation}
                onChange={(e) => setNewEmployee({ ...newEmployee, designation: e.target.value })}
                placeholder="Sales Executive"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hireDate">Hire Date</Label>
              <Input
                id="hireDate"
                type="date"
                value={newEmployee.hireDate}
                onChange={(e) => setNewEmployee({ ...newEmployee, hireDate: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="salary">Salary</Label>
              <Input
                id="salary"
                type="number"
                value={newEmployee.salary}
                onChange={(e) => setNewEmployee({ ...newEmployee, salary: e.target.value })}
                placeholder="35000"
              />
            </div>
            <div className="space-y-2 col-span-2">
              <Label htmlFor="status">Employment Status</Label>
              <Select value={newEmployee.status} onValueChange={(value) => setNewEmployee({ ...newEmployee, status: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="permanent">Permanent</SelectItem>
                  <SelectItem value="contract">Contract</SelectItem>
                  <SelectItem value="probation">Probation</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setShowAddEmployeeDialog(false)}>Cancel</Button>
            <Button onClick={handleAddEmployee}>Add Employee</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Apply Leave Dialog */}
      <Dialog open={showApplyLeaveDialog} onOpenChange={setShowApplyLeaveDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Apply for Leave</DialogTitle>
            <DialogDescription>Submit a new leave request</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="empId">Employee</Label>
              <Select value={newLeave.empId} onValueChange={(value) => setNewLeave({ ...newLeave, empId: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select employee" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((emp) => (
                    <SelectItem key={emp.id} value={emp.id.toString()}>
                      {emp.name} ({emp.empCode})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="leaveType">Leave Type</Label>
              <Select value={newLeave.leaveType} onValueChange={(value) => setNewLeave({ ...newLeave, leaveType: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="casual">Casual Leave</SelectItem>
                  <SelectItem value="sick">Sick Leave</SelectItem>
                  <SelectItem value="privilege">Privilege Leave</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={newLeave.startDate}
                  onChange={(e) => setNewLeave({ ...newLeave, startDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">End Date</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={newLeave.endDate}
                  onChange={(e) => setNewLeave({ ...newLeave, endDate: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="days">Number of Days</Label>
              <Input
                id="days"
                type="number"
                value={newLeave.days}
                onChange={(e) => setNewLeave({ ...newLeave, days: parseInt(e.target.value) })}
                min="1"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="reason">Reason</Label>
              <Textarea
                id="reason"
                value={newLeave.reason}
                onChange={(e) => setNewLeave({ ...newLeave, reason: e.target.value })}
                placeholder="Enter reason for leave"
                rows={3}
              />
            </div>
          </div>
          <div className="flex justify-end space-x-2">
            <Button variant="outline" onClick={() => setShowApplyLeaveDialog(false)}>Cancel</Button>
            <Button onClick={handleApplyLeave}>Submit Request</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Generic Action Dialog */}
      <Dialog open={showActionDialog} onOpenChange={setShowActionDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{actionDialogTitle}</DialogTitle>
            <DialogDescription>This feature will be available in Phase HR-D3</DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-gray-600">
              The {actionDialogTitle} feature is planned for the next phase of development.
            </p>
          </div>
          <div className="flex justify-end">
            <Button onClick={() => setShowActionDialog(false)}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Employee Modal */}
      <EmployeeModal
        isOpen={showEmployeeModal}
        onClose={handleEmployeeModalClose}
        employeeId={selectedEmployeeId}
        onUpdate={handleEmployeeUpdate}
      />

      {/* Documents Dialog */}
      {selectedEmployee && (
        <DocumentsDialog
          isOpen={showDocumentsDialog}
          onClose={() => {
            setShowDocumentsDialog(false);
            setSelectedEmployee(null);
          }}
          employeeId={selectedEmployee.id}
          employeeName={selectedEmployee.name}
        />
      )}

      {/* Credential Action Confirmation Dialog */}
      <Dialog open={showCredentialDialog} onOpenChange={setShowCredentialDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {credentialAction === 'generate' && 'Generate Login Credentials'}
              {credentialAction === 'reset' && 'Reset Login Credentials'}
              {credentialAction === 'suspend' && 'Suspend User Access'}
              {credentialAction === 'reactivate' && 'Reactivate User Access'}
            </DialogTitle>
            <DialogDescription>
              {credentialAction === 'generate' && `Generate login credentials for ${selectedEmployee?.name}? A temporary password will be created.`}
              {credentialAction === 'reset' && `Reset login credentials for ${selectedEmployee?.name}? A new temporary password will be generated.`}
              {credentialAction === 'suspend' && `Suspend login access for ${selectedEmployee?.name}? They will not be able to log in until reactivated.`}
              {credentialAction === 'reactivate' && `Reactivate login access for ${selectedEmployee?.name}? They will be able to log in again.`}
            </DialogDescription>
          </DialogHeader>
          {credentialAction === 'generate' && (
            <div className="space-y-2 py-4">
              <Label htmlFor="overrideEmail">Login Email (Optional)</Label>
              <Input
                id="overrideEmail"
                type="email"
                value={overrideEmail}
                onChange={(e) => setOverrideEmail(e.target.value)}
                placeholder={selectedEmployee?.email || 'Enter email address'}
              />
              <p className="text-sm text-gray-500">
                Leave blank to use employee's email: {selectedEmployee?.email}
              </p>
            </div>
          )}
          <div className="flex justify-end space-x-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setShowCredentialDialog(false)}
              disabled={credentialLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={confirmCredentialAction}
              disabled={credentialLoading}
              className={
                credentialAction === 'suspend' ? 'bg-red-600 hover:bg-red-700' :
                credentialAction === 'reactivate' ? 'bg-green-600 hover:bg-green-700' :
                ''
              }
            >
              {credentialLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  {credentialAction === 'generate' && 'Generate'}
                  {credentialAction === 'reset' && 'Reset'}
                  {credentialAction === 'suspend' && 'Suspend'}
                  {credentialAction === 'reactivate' && 'Reactivate'}
                </>
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Temporary Password Display Dialog */}
      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Temporary Password Generated</DialogTitle>
            <DialogDescription>
              Please save this password securely. It will only be shown once.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 mb-1">Employee</p>
                  <p className="font-semibold">{selectedEmployee?.name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 mb-1">Login Email</p>
                  <p className="font-semibold">{selectedEmployee?.loginEmail || selectedEmployee?.email}</p>
                </div>
              </div>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-sm text-yellow-800 mb-2 font-semibold">Temporary Password:</p>
              <div className="flex items-center justify-between bg-white border border-yellow-300 rounded px-3 py-2">
                <code className="text-lg font-mono font-bold text-gray-900">{tempPassword}</code>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => tempPassword && copyToClipboard(tempPassword)}
                  className="ml-2"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> The employee must change this password on first login. This password will not be shown again.
              </p>
            </div>
          </div>
          <div className="flex justify-end mt-4">
            <Button
              onClick={() => {
                setShowPasswordDialog(false);
                setTempPassword(null);
                setSelectedEmployee(null);
              }}
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
