'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowLeft, ArrowRight, Check, Upload, FileText, Trash2 } from 'lucide-react';
import { apiClient } from '@/lib/api';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';

interface Department {
  id: number;
  code: string;
  name: string;
}

interface HRRole {
  id: number;
  code: string;
  name: string;
  level: number;
}

interface DocumentUpload {
  file: File;
  docType: string;
  uploading: boolean;
  uploaded: boolean;
  s3Key?: string;
  error?: string;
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

export default function AddEmployeePage() {
  const router = useRouter();
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [roles, setRoles] = useState<HRRole[]>([]);
  const [documents, setDocuments] = useState<DocumentUpload[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    middleName: '',
    lastName: '',
    email: '',
    phone: '',
    officeEmail: '',
    officePhone: '',
    
    departmentId: '',
    roleId: '',
    hireDate: new Date().toISOString().split('T')[0],
    exitDate: '',
    salary: '',
    status: 'permanent',
    
    presentAddress: {
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      pincode: '',
      country: 'India',
    },
    permanentAddress: {
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      pincode: '',
      country: 'India',
    },
    sameAsPresentAddress: false,
    bankAccount: {
      bankName: '',
      branchName: '',
      ifscCode: '',
      accountNumber: '',
    },
    
    aadhaarNo: '',
    panNo: '',
    voterId: '',
    qualification: '',
    healthInsurancePolicy: '',
  });

  useEffect(() => {
    fetchDepartments();
    fetchRoles();
  }, []);

  const fetchDepartments = async () => {
    try {
      const data = await apiClient.getActiveDepartments();
      setDepartments(data);
    } catch (error) {
      console.error('Failed to fetch departments:', error);
    }
  };

  const fetchRoles = async () => {
    try {
      const data = await apiClient.getActiveHRRoles();
      setRoles(data);
    } catch (error) {
      console.error('Failed to fetch roles:', error);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, docType: string) => {
    const file = e.target.files?.[0];
    if (!file) return;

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

    setDocuments([...documents, {
      file,
      docType,
      uploading: false,
      uploaded: false,
    }]);
  };

  const removeDocument = (index: number) => {
    setDocuments(documents.filter((_, i) => i !== index));
  };

  const uploadDocumentToS3 = async (doc: DocumentUpload, employeeId: number): Promise<boolean> => {
    try {
      const presignResponse = await apiClient.presignDocumentUpload({
        employeeId,
        docType: doc.docType,
        contentType: doc.file.type,
        originalFilename: doc.file.name,
        sizeBytes: doc.file.size,
      });

      const uploadResponse = await fetch(presignResponse.uploadUrl, {
        method: 'PUT',
        body: doc.file,
        headers: {
          'Content-Type': doc.file.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error('Failed to upload to S3');
      }

      const etag = uploadResponse.headers.get('ETag')?.replace(/"/g, '');

      await apiClient.finalizeDocumentUpload({
        employeeId,
        docType: doc.docType,
        s3Key: presignResponse.s3Key,
        originalFilename: doc.file.name,
        contentType: doc.file.type,
        sizeBytes: doc.file.size,
        etag,
      });

      return true;
    } catch (error) {
      console.error('Document upload failed:', error);
      toast({
        title: 'Document Upload Failed',
        description: `Failed to upload ${doc.file.name}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        variant: 'destructive',
      });
      return false;
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);

    try {
      const employeeData: any = {
        firstName: formData.firstName,
        middleName: formData.middleName || undefined,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone || undefined,
        officeEmail: formData.officeEmail || undefined,
        officePhone: formData.officePhone || undefined,
        departmentId: parseInt(formData.departmentId),
        roleId: parseInt(formData.roleId),
        hireDate: formData.hireDate,
        exitDate: formData.exitDate || undefined,
        salary: parseFloat(formData.salary),
        status: formData.status,
        aadhaarNo: formData.aadhaarNo || undefined,
        panNo: formData.panNo || undefined,
        voterId: formData.voterId || undefined,
        qualification: formData.qualification || undefined,
        healthInsurancePolicy: formData.healthInsurancePolicy || undefined,
        presentAddress: formData.presentAddress.addressLine1 ? formData.presentAddress : undefined,
        permanentAddress: formData.sameAsPresentAddress ? formData.presentAddress : (formData.permanentAddress.addressLine1 ? formData.permanentAddress : undefined),
        bankAccount: formData.bankAccount.bankName ? formData.bankAccount : undefined,
      };

      const employee = await apiClient.createEmployee(employeeData);

      if (documents.length > 0) {
        toast({
          title: 'Uploading Documents',
          description: `Uploading ${documents.length} document(s)...`,
        });

        for (const doc of documents) {
          await uploadDocumentToS3(doc, employee.id);
        }
      }

      toast({
        title: 'Success',
        description: 'Employee created successfully',
      });

      router.push('/dashboard/hr');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to create employee',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const nextStep = () => {
    if (currentStep < 4) setCurrentStep(currentStep + 1);
  };

  const prevStep = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1:
        return formData.firstName && formData.lastName && formData.email;
      case 2:
        return formData.departmentId && formData.roleId && formData.hireDate && formData.salary;
      case 3:
        return true;
      case 4:
        return true;
      default:
        return false;
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => router.push('/dashboard/hr')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to HR Dashboard
        </Button>
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight">Add New Employee</h1>
        <p className="text-muted-foreground mt-1">
          Complete the 4-step process to onboard a new employee
        </p>
      </div>

      <div className="mb-8">
        <Progress value={(currentStep / 4) * 100} className="h-2" />
        <div className="flex justify-between mt-2">
          <span className={`text-sm ${currentStep >= 1 ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
            1. Basic Info
          </span>
          <span className={`text-sm ${currentStep >= 2 ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
            2. Employment
          </span>
          <span className={`text-sm ${currentStep >= 3 ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
            3. Banking & Address
          </span>
          <span className={`text-sm ${currentStep >= 4 ? 'text-primary font-medium' : 'text-muted-foreground'}`}>
            4. Documents
          </span>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>
            {currentStep === 1 && 'Basic Information'}
            {currentStep === 2 && 'Employment Details'}
            {currentStep === 3 && 'Banking & Address Information'}
            {currentStep === 4 && 'Document Upload'}
          </CardTitle>
          <CardDescription>
            {currentStep === 1 && 'Enter the employee\'s personal information'}
            {currentStep === 2 && 'Specify employment details and compensation'}
            {currentStep === 3 && 'Provide banking and address information'}
            {currentStep === 4 && 'Upload employee documents (optional)'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="middleName">Middle Name</Label>
                  <Input
                    id="middleName"
                    value={formData.middleName}
                    onChange={(e) => setFormData({ ...formData, middleName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Personal Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="officeEmail">Office Email</Label>
                  <Input
                    id="officeEmail"
                    type="email"
                    value={formData.officeEmail}
                    onChange={(e) => setFormData({ ...formData, officeEmail: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="officePhone">Office Phone</Label>
                  <Input
                    id="officePhone"
                    value={formData.officePhone}
                    onChange={(e) => setFormData({ ...formData, officePhone: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="aadhaarNo">Aadhaar Number</Label>
                  <Input
                    id="aadhaarNo"
                    value={formData.aadhaarNo}
                    onChange={(e) => setFormData({ ...formData, aadhaarNo: e.target.value })}
                    maxLength={12}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="panNo">PAN Number</Label>
                  <Input
                    id="panNo"
                    value={formData.panNo}
                    onChange={(e) => setFormData({ ...formData, panNo: e.target.value.toUpperCase() })}
                    maxLength={10}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="voterId">Voter ID</Label>
                  <Input
                    id="voterId"
                    value={formData.voterId}
                    onChange={(e) => setFormData({ ...formData, voterId: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="qualification">Qualification</Label>
                <Input
                  id="qualification"
                  value={formData.qualification}
                  onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
                  placeholder="e.g., B.Tech, MBA, etc."
                />
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="department">Department *</Label>
                  <Select
                    value={formData.departmentId}
                    onValueChange={(value) => setFormData({ ...formData, departmentId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent>
                      {departments.map((dept) => (
                        <SelectItem key={dept.id} value={dept.id.toString()}>
                          {dept.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">Role *</Label>
                  <Select
                    value={formData.roleId}
                    onValueChange={(value) => setFormData({ ...formData, roleId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select role" />
                    </SelectTrigger>
                    <SelectContent>
                      {roles.map((role) => (
                        <SelectItem key={role.id} value={role.id.toString()}>
                          {role.name} (Level {role.level})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="hireDate">Hire Date *</Label>
                  <Input
                    id="hireDate"
                    type="date"
                    value={formData.hireDate}
                    onChange={(e) => setFormData({ ...formData, hireDate: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="salary">Monthly Salary (₹) *</Label>
                  <Input
                    id="salary"
                    type="number"
                    value={formData.salary}
                    onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                    required
                    min="0"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="status">Employment Status</Label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) => setFormData({ ...formData, status: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="permanent">Permanent</SelectItem>
                      <SelectItem value="probation">Probation</SelectItem>
                      <SelectItem value="contract">Contract</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="exitDate">Date of Exit (Optional)</Label>
                  <Input
                    id="exitDate"
                    type="date"
                    value={formData.exitDate || ''}
                    onChange={(e) => setFormData({ ...formData, exitDate: e.target.value })}
                    autoComplete="off"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="healthInsurancePolicy">Health Insurance Policy Number</Label>
                <Input
                  id="healthInsurancePolicy"
                  value={formData.healthInsurancePolicy}
                  onChange={(e) => setFormData({ ...formData, healthInsurancePolicy: e.target.value })}
                  placeholder="Enter policy number"
                />
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-4">Present Address</h3>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="presentAddressLine1">Address Line 1</Label>
                    <Input
                      id="presentAddressLine1"
                      value={formData.presentAddress.addressLine1}
                      onChange={(e) => setFormData({
                        ...formData,
                        presentAddress: { ...formData.presentAddress, addressLine1: e.target.value }
                      })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="presentAddressLine2">Address Line 2</Label>
                    <Input
                      id="presentAddressLine2"
                      value={formData.presentAddress.addressLine2}
                      onChange={(e) => setFormData({
                        ...formData,
                        presentAddress: { ...formData.presentAddress, addressLine2: e.target.value }
                      })}
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="presentCity">City</Label>
                      <Input
                        id="presentCity"
                        value={formData.presentAddress.city}
                        onChange={(e) => setFormData({
                          ...formData,
                          presentAddress: { ...formData.presentAddress, city: e.target.value }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="presentState">State</Label>
                      <Input
                        id="presentState"
                        value={formData.presentAddress.state}
                        onChange={(e) => setFormData({
                          ...formData,
                          presentAddress: { ...formData.presentAddress, state: e.target.value }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="presentZip">Pincode</Label>
                      <Input
                        id="presentZip"
                        value={formData.presentAddress.pincode}
                        onChange={(e) => setFormData({
                          ...formData,
                          presentAddress: { ...formData.presentAddress, pincode: e.target.value }
                        })}
                        maxLength={6}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="sameAddress"
                  checked={formData.sameAsPresentAddress}
                  onChange={(e) => setFormData({ ...formData, sameAsPresentAddress: e.target.checked })}
                  className="rounded"
                />
                <Label htmlFor="sameAddress">Permanent address same as present address</Label>
              </div>

              {!formData.sameAsPresentAddress && (
                <div>
                  <h3 className="text-lg font-semibold mb-4">Permanent Address</h3>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="permanentAddressLine1">Address Line 1</Label>
                      <Input
                        id="permanentAddressLine1"
                        value={formData.permanentAddress.addressLine1}
                        onChange={(e) => setFormData({
                          ...formData,
                          permanentAddress: { ...formData.permanentAddress, addressLine1: e.target.value }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="permanentAddressLine2">Address Line 2</Label>
                      <Input
                        id="permanentAddressLine2"
                        value={formData.permanentAddress.addressLine2}
                        onChange={(e) => setFormData({
                          ...formData,
                          permanentAddress: { ...formData.permanentAddress, addressLine2: e.target.value }
                        })}
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="permanentCity">City</Label>
                        <Input
                          id="permanentCity"
                          value={formData.permanentAddress.city}
                          onChange={(e) => setFormData({
                            ...formData,
                            permanentAddress: { ...formData.permanentAddress, city: e.target.value }
                          })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="permanentState">State</Label>
                        <Input
                          id="permanentState"
                          value={formData.permanentAddress.state}
                          onChange={(e) => setFormData({
                            ...formData,
                            permanentAddress: { ...formData.permanentAddress, state: e.target.value }
                          })}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="permanentZip">Pincode</Label>
                        <Input
                          id="permanentZip"
                          value={formData.permanentAddress.pincode}
                          onChange={(e) => setFormData({
                            ...formData,
                            permanentAddress: { ...formData.permanentAddress, pincode: e.target.value }
                          })}
                          maxLength={6}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-lg font-semibold mb-4">Bank Account Details</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="bankName">Bank Name</Label>
                      <Input
                        id="bankName"
                        value={formData.bankAccount.bankName}
                        onChange={(e) => setFormData({
                          ...formData,
                          bankAccount: { ...formData.bankAccount, bankName: e.target.value }
                        })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="branchName">Branch Name</Label>
                      <Input
                        id="branchName"
                        value={formData.bankAccount.branchName}
                        onChange={(e) => setFormData({
                          ...formData,
                          bankAccount: { ...formData.bankAccount, branchName: e.target.value }
                        })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="ifscCode">IFSC Code</Label>
                      <Input
                        id="ifscCode"
                        value={formData.bankAccount.ifscCode}
                        onChange={(e) => setFormData({
                          ...formData,
                          bankAccount: { ...formData.bankAccount, ifscCode: e.target.value.toUpperCase() }
                        })}
                        maxLength={11}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="accountNumber">Account Number</Label>
                      <Input
                        id="accountNumber"
                        value={formData.bankAccount.accountNumber}
                        onChange={(e) => setFormData({
                          ...formData,
                          bankAccount: { ...formData.bankAccount, accountNumber: e.target.value }
                        })}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-4">
              <div className="border-2 border-dashed rounded-lg p-8 text-center">
                <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-sm text-muted-foreground mb-4">
                  Upload employee documents (max 10MB per file)
                </p>
                <div className="grid grid-cols-2 gap-4">
                  {DOCUMENT_TYPES.map((docType) => (
                    <div key={docType.value}>
                      <Label
                        htmlFor={`doc-${docType.value}`}
                        className="cursor-pointer inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 w-full"
                      >
                        <FileText className="h-4 w-4 mr-2" />
                        {docType.label}
                      </Label>
                      <input
                        id={`doc-${docType.value}`}
                        type="file"
                        className="hidden"
                        accept="image/*,application/pdf"
                        onChange={(e) => handleFileSelect(e, docType.value)}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {documents.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-semibold">Selected Documents ({documents.length})</h3>
                  {documents.map((doc, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">{doc.file.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {DOCUMENT_TYPES.find(t => t.value === doc.docType)?.label} • {(doc.file.size / 1024).toFixed(2)} KB
                          </p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeDocument(index)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex justify-between mt-6 pt-6 border-t">
            <Button
              variant="outline"
              onClick={prevStep}
              disabled={currentStep === 1 || submitting}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>
            {currentStep < 4 ? (
              <Button onClick={nextStep} disabled={!canProceed()}>
                Next
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button onClick={handleSubmit} disabled={submitting}>
                {submitting ? 'Creating...' : (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Create Employee
                  </>
                )}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
