'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, Briefcase, MapPin, FileText, History, Download, Calendar, DollarSign, Upload, Trash2 } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface EmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  employeeId: number | null;
  onUpdate?: () => void;
}

interface Employee {
  id: number;
  empCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  maritalStatus?: string;
  nationality?: string;
  aadharNumber?: string;
  panNumber?: string;
  passportNumber?: string;
  departmentId?: number;
  department?: { id: number; name: string; code: string };
  roleId?: number;
  role?: { id: number; name: string; code: string };
  hireDate?: string;
  exitDate?: string;
  status?: 'permanent' | 'contract' | 'probation' | 'inactive';
  salary?: number;
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
  addressLine1?: string;
  addressLine2?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  emergencyContactRelation?: string;
  qualifications?: string;
  previousEmployer?: string;
  previousDesignation?: string;
  yearsOfExperience?: number;
  createdAt: string;
  updatedAt: string;
}

interface Document {
  id: number;
  docType: string;
  originalFilename: string;
  sizeBytes: number;
  uploadedAt: string;
}

const DOCUMENT_TYPES = [
  { value: 'photo', label: 'Photo' },
  { value: 'aadhaar', label: 'Aadhaar Card' },
  { value: 'pan', label: 'PAN Card' },
  { value: 'voter_card', label: 'Voter ID' },
  { value: 'passport', label: 'Passport' },
  { value: 'signature', label: 'Signature' },
  { value: 'contract', label: 'Employment Contract' },
  { value: 'other', label: 'Other' },
];

export function EmployeeModal({ isOpen, onClose, employeeId, onUpdate }: EmployeeModalProps) {
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [selectedDocType, setSelectedDocType] = useState<string>('photo');
  const { toast } = useToast();

  useEffect(() => {
    if (isOpen && employeeId) {
      fetchEmployee();
      fetchDocuments();
    }
  }, [isOpen, employeeId]);

  const fetchEmployee = async () => {
    if (!employeeId) return;
    
    setLoading(true);
    try {
      const data = await apiClient.getEmployee(employeeId);
      setEmployee(data);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to fetch employee details',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchDocuments = async () => {
    if (!employeeId) return;
    
    try {
      const data = await apiClient.getEmployeeDocuments(employeeId);
      setDocuments(data);
    } catch (error: any) {
      console.error('Failed to fetch documents:', error);
    }
  };

  const handleDownloadDocument = async (documentId: number, filename: string) => {
    try {
      const downloadUrl = await apiClient.getDocumentDownloadUrl(documentId);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: 'Success',
        description: 'Document download started',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to download document',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteDocument = async (documentId: number, filename: string) => {
    if (!confirm(`Are you sure you want to delete ${filename}?`)) {
      return;
    }

    try {
      await apiClient.deleteDocument(documentId);
      toast({
        title: 'Success',
        description: 'Document deleted successfully',
      });
      await fetchDocuments();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete document',
        variant: 'destructive',
      });
    }
  };

  const handleUploadDocument = async (file: File) => {
    if (!employeeId) return;

    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: 'Error',
        description: 'File size must be less than 10MB',
        variant: 'destructive',
      });
      return;
    }

    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'application/pdf'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        title: 'Error',
        description: 'Only images (JPEG, PNG, GIF) and PDF files are allowed',
        variant: 'destructive',
      });
      return;
    }

    setUploadingDoc(true);

    try {
      const presignResponse = await apiClient.presignDocumentUpload({
        employeeId,
        docType: selectedDocType,
        contentType: file.type,
        originalFilename: file.name,
        sizeBytes: file.size,
      });

      const uploadResponse = await fetch(presignResponse.uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload to S3');
      }

      const etag = uploadResponse.headers.get('ETag')?.replace(/"/g, '');

      await apiClient.finalizeDocumentUpload({
        employeeId,
        docType: selectedDocType,
        s3Key: presignResponse.s3Key,
        originalFilename: file.name,
        contentType: file.type,
        sizeBytes: file.size,
        etag,
      });

      toast({
        title: 'Success',
        description: 'Document uploaded successfully',
      });

      await fetchDocuments();
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to upload document',
        variant: 'destructive',
      });
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleSave = async () => {
    if (!employee || !employeeId) return;

    const phone = (employee.phone || '').trim();
    if (phone && !/^[6-9]\d{9}$/.test(phone)) {
      toast({
        variant: 'destructive',
        title: 'Invalid phone number',
        description: 'Enter a 10-digit mobile number starting with 6-9',
      });
      return;
    }

    try {
      const rawPayload = {
        firstName: employee.firstName,
        lastName: employee.lastName,
        email: employee.email,
        phone: phone || undefined,
        aadhaarNo: employee.aadharNumber || undefined,
        panNo: employee.panNumber || undefined,
        qualification: employee.qualifications || undefined,
        departmentId: employee.departmentId || employee.department?.id ? Number(employee.departmentId || employee.department?.id) : undefined,
        roleId: employee.roleId || employee.role?.id ? Number(employee.roleId || employee.role?.id) : undefined,
        salary: employee.salary ? Number(employee.salary) : undefined,
        hireDate: employee.hireDate || undefined,
      };

      const updatePayload = Object.fromEntries(
        Object.entries(rawPayload).filter(([_, v]) => v !== undefined && v !== null && v !== '')
      );

      await apiClient.updateEmployee(employeeId, updatePayload);
      toast({
        title: 'Success',
        description: 'Employee updated successfully',
      });
      setIsEditing(false);
      
      await fetchEmployee();
      
      if (onUpdate) onUpdate();
    } catch (error: any) {
      const errorMessage = Array.isArray(error?.response?.data?.message)
        ? error.response.data.message[0]
        : error?.response?.data?.message || error.message || 'Failed to update employee';
      
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    }
  };

  if (!employee) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-center py-8">
            {loading ? 'Loading employee details...' : 'No employee data available'}
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            {employee.firstName} {employee.lastName}
          </DialogTitle>
          <DialogDescription>
            Employee Code: {employee.empCode} | Status: {' '}
            <Badge variant={employee.status === 'permanent' ? 'default' : 'secondary'}>
              {employee.status ? employee.status.charAt(0).toUpperCase() + employee.status.slice(1) : 'Unknown'}
            </Badge>
          </DialogDescription>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="w-full flex flex-wrap gap-2 overflow-x-auto mt-2">
            <TabsTrigger value="personal">
              <User className="h-4 w-4 mr-2" />
              Personal
            </TabsTrigger>
            <TabsTrigger value="employment">
              <Briefcase className="h-4 w-4 mr-2" />
              Employment
            </TabsTrigger>
            <TabsTrigger value="banking">
              <MapPin className="h-4 w-4 mr-2" />
              Address & Bank
            </TabsTrigger>
            <TabsTrigger value="documents">
              <FileText className="h-4 w-4 mr-2" />
              Documents
            </TabsTrigger>
            <TabsTrigger value="history">
              <History className="h-4 w-4 mr-2" />
              History
            </TabsTrigger>
          </TabsList>

          {/* Personal Info Tab */}
          <TabsContent value="personal" className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>First Name</Label>
                <Input
                  value={employee.firstName}
                  onChange={(e) => setEmployee({ ...employee, firstName: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <Label>Last Name</Label>
                <Input
                  value={employee.lastName}
                  onChange={(e) => setEmployee({ ...employee, lastName: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <Label>Email</Label>
                <Input
                  value={employee.email}
                  onChange={(e) => setEmployee({ ...employee, email: e.target.value })}
                  disabled={!isEditing}
                  type="email"
                />
              </div>
              <div>
                <Label>Phone</Label>
                <Input
                  value={employee.phone || ''}
                  onChange={(e) => setEmployee({ ...employee, phone: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <Label>Date of Birth</Label>
                <Input
                  value={employee.dateOfBirth || ''}
                  onChange={(e) => setEmployee({ ...employee, dateOfBirth: e.target.value })}
                  disabled={!isEditing}
                  type="date"
                />
              </div>
              <div>
                <Label>Gender</Label>
                <Input
                  value={employee.gender || ''}
                  onChange={(e) => setEmployee({ ...employee, gender: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <Label>Marital Status</Label>
                <Input
                  value={employee.maritalStatus || ''}
                  onChange={(e) => setEmployee({ ...employee, maritalStatus: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <Label>Nationality</Label>
                <Input
                  value={employee.nationality || ''}
                  onChange={(e) => setEmployee({ ...employee, nationality: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <Label>Aadhar Number</Label>
                <Input
                  value={employee.aadharNumber || ''}
                  onChange={(e) => setEmployee({ ...employee, aadharNumber: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <Label>PAN Number</Label>
                <Input
                  value={employee.panNumber || ''}
                  onChange={(e) => setEmployee({ ...employee, panNumber: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <Label>Passport Number</Label>
                <Input
                  value={employee.passportNumber || ''}
                  onChange={(e) => setEmployee({ ...employee, passportNumber: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <Label>Qualifications</Label>
                <Input
                  value={employee.qualifications || ''}
                  onChange={(e) => setEmployee({ ...employee, qualifications: e.target.value })}
                  disabled={!isEditing}
                />
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-semibold mb-3">Emergency Contact</h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Contact Name</Label>
                  <Input
                    value={employee.emergencyContactName || ''}
                    onChange={(e) => setEmployee({ ...employee, emergencyContactName: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label>Contact Phone</Label>
                  <Input
                    value={employee.emergencyContactPhone || ''}
                    onChange={(e) => setEmployee({ ...employee, emergencyContactPhone: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label>Relation</Label>
                  <Input
                    value={employee.emergencyContactRelation || ''}
                    onChange={(e) => setEmployee({ ...employee, emergencyContactRelation: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Employment Tab */}
          <TabsContent value="employment" className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Department</Label>
                <Input
                  value={employee.department?.name || 'Not assigned'}
                  disabled
                  className="bg-muted"
                />
              </div>
              <div>
                <Label>Role</Label>
                <Input
                  value={employee.role?.name || 'Not assigned'}
                  disabled
                  className="bg-muted"
                />
              </div>
              <div>
                <Label>Hire Date</Label>
                <Input
                  value={employee.hireDate || ''}
                  onChange={(e) => setEmployee({ ...employee, hireDate: e.target.value })}
                  disabled={!isEditing}
                  type="date"
                />
              </div>
              <div>
                <Label>Exit Date</Label>
                <Input
                  value={employee.exitDate || ''}
                  onChange={(e) => {
                    const newExitDate = e.target.value;
                    setEmployee({ 
                      ...employee, 
                      exitDate: newExitDate,
                      status: !newExitDate ? employee.status : 'inactive' // Auto-deactivate if exit date is set
                    });
                  }}
                  disabled={!isEditing}
                  type="date"
                />
                {employee.exitDate && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Setting exit date will auto-deactivate employee
                  </p>
                )}
              </div>
              <div>
                <Label>Employment Status</Label>
                <Input
                  value={employee.status || ''}
                  onChange={(e) => setEmployee({ ...employee, status: e.target.value as any })}
                  disabled={!isEditing}
                />
              </div>
              <div>
                <Label>Salary</Label>
                <Input
                  value={employee.salary || ''}
                  onChange={(e) => setEmployee({ ...employee, salary: parseFloat(e.target.value) || undefined })}
                  disabled={!isEditing}
                  type="number"
                />
              </div>
              <div>
                <Label>Years of Experience</Label>
                <Input
                  value={employee.yearsOfExperience || ''}
                  onChange={(e) => setEmployee({ ...employee, yearsOfExperience: parseInt(e.target.value) || undefined })}
                  disabled={!isEditing}
                  type="number"
                />
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-semibold mb-3">Previous Employment</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Previous Employer</Label>
                  <Input
                    value={employee.previousEmployer || ''}
                    onChange={(e) => setEmployee({ ...employee, previousEmployer: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label>Previous Designation</Label>
                  <Input
                    value={employee.previousDesignation || ''}
                    onChange={(e) => setEmployee({ ...employee, previousDesignation: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Address & Banking Tab */}
          <TabsContent value="banking" className="space-y-4 mt-4">
            <div>
              <h3 className="font-semibold mb-3">Address Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <Label>Address Line 1</Label>
                  <Input
                    value={employee.addressLine1 || ''}
                    onChange={(e) => setEmployee({ ...employee, addressLine1: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
                <div className="col-span-2">
                  <Label>Address Line 2</Label>
                  <Input
                    value={employee.addressLine2 || ''}
                    onChange={(e) => setEmployee({ ...employee, addressLine2: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label>City</Label>
                  <Input
                    value={employee.city || ''}
                    onChange={(e) => setEmployee({ ...employee, city: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label>State</Label>
                  <Input
                    value={employee.state || ''}
                    onChange={(e) => setEmployee({ ...employee, state: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label>Postal Code</Label>
                  <Input
                    value={employee.postalCode || ''}
                    onChange={(e) => setEmployee({ ...employee, postalCode: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label>Country</Label>
                  <Input
                    value={employee.country || ''}
                    onChange={(e) => setEmployee({ ...employee, country: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <h3 className="font-semibold mb-3">Banking Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Bank Name</Label>
                  <Input
                    value={employee.bankName || ''}
                    onChange={(e) => setEmployee({ ...employee, bankName: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label>Account Number</Label>
                  <Input
                    value={employee.accountNumber || ''}
                    onChange={(e) => setEmployee({ ...employee, accountNumber: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
                <div>
                  <Label>IFSC Code</Label>
                  <Input
                    value={employee.ifscCode || ''}
                    onChange={(e) => setEmployee({ ...employee, ifscCode: e.target.value })}
                    disabled={!isEditing}
                  />
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Documents Tab */}
          <TabsContent value="documents" className="space-y-4 mt-4">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Uploaded Documents</h3>
                <div className="flex items-center gap-2">
                  <Select value={selectedDocType} onValueChange={setSelectedDocType}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Select document type" />
                    </SelectTrigger>
                    <SelectContent>
                      {DOCUMENT_TYPES.map((type) => (
                        <SelectItem key={type.value} value={type.value}>
                          {type.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Label htmlFor="doc-upload" className="cursor-pointer">
                    <Button disabled={uploadingDoc} asChild>
                      <span>
                        <Upload className="h-4 w-4 mr-2" />
                        {uploadingDoc ? 'Uploading...' : 'Upload Document'}
                      </span>
                    </Button>
                  </Label>
                  <input
                    id="doc-upload"
                    type="file"
                    className="hidden"
                    accept="image/*,application/pdf"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleUploadDocument(file);
                        e.target.value = '';
                      }
                    }}
                    disabled={uploadingDoc}
                  />
                </div>
              </div>
              {documents.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No documents uploaded yet</p>
              ) : (
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Document Type</TableHead>
                        <TableHead>Filename</TableHead>
                        <TableHead>Size</TableHead>
                        <TableHead>Uploaded</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {documents.map((doc) => (
                        <TableRow key={doc.id}>
                          <TableCell className="font-medium">
                            {DOCUMENT_TYPES.find(t => t.value === doc.docType)?.label || doc.docType}
                          </TableCell>
                          <TableCell>{doc.originalFilename}</TableCell>
                          <TableCell>{(doc.sizeBytes / 1024).toFixed(2)} KB</TableCell>
                          <TableCell>{new Date(doc.uploadedAt).toLocaleDateString()}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDownloadDocument(doc.id, doc.originalFilename)}
                                title="Download"
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteDocument(doc.id, doc.originalFilename)}
                                title="Delete"
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </div>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history" className="space-y-4 mt-4">
            <div>
              <h3 className="font-semibold mb-3">Audit History</h3>
              <Card>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">Employee Created</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(employee.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">Last Updated</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(employee.updatedAt).toLocaleString()}
                        </p>
                      </div>
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                    </div>
                    {employee.salary && (
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">Current Salary</p>
                          <p className="text-xs text-muted-foreground">
                            ₹{employee.salary.toLocaleString()} per month
                          </p>
                        </div>
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          {!isEditing ? (
            <Button onClick={() => setIsEditing(true)}>
              Edit Employee
            </Button>
          ) : (
            <>
              <Button variant="outline" onClick={() => {
                setIsEditing(false);
                fetchEmployee(); // Reset changes
              }}>
                Cancel
              </Button>
              <Button onClick={handleSave}>
                Save Changes
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
