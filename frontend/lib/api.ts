// Default API base now includes the Nest global prefix (api/v1). Override with NEXT_PUBLIC_API_URL in envs.
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role?: string;
  department?: string;
  mobile?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    department: string;
  };
}

class ApiClient {
  private baseUrl: string;
  private isRefreshing = false;
  private refreshSubscribers: ((token: string) => void)[] = [];

  constructor() {
    this.baseUrl = API_URL;
  }

  private isTokenExpired(): boolean {
    const token = localStorage.getItem('accessToken');
    if (!token) return true;
    
    try {
      const parts = token.split('.');
      const payload = JSON.parse(atob(parts[1]));
      const now = Math.floor(Date.now() / 1000);
      // Refresh if token expires in less than 5 minutes
      return now > (payload.exp - 300);
    } catch {
      return true;
    }
  }

  private async refreshAccessToken(): Promise<string | null> {
    if (this.isRefreshing) {
      return new Promise((resolve) => {
        this.refreshSubscribers.push((token: string) => resolve(token));
      });
    }

    this.isRefreshing = true;
    const refreshToken = localStorage.getItem('refreshToken');
    
    if (!refreshToken) {
      this.isRefreshing = false;
      return null;
    }

    try {
      const response = await fetch(`${this.baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        throw new Error('Token refresh failed');
      }

      const data = await response.json();
      localStorage.setItem('accessToken', data.accessToken);
      if (data.refreshToken) {
        localStorage.setItem('refreshToken', data.refreshToken);
      }

      this.isRefreshing = false;
      this.refreshSubscribers.forEach(callback => callback(data.accessToken));
      this.refreshSubscribers = [];

      return data.accessToken;
    } catch (error) {
      this.isRefreshing = false;
      this.refreshSubscribers = [];
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      return null;
    }
  }

  private getHeaders(): HeadersInit {
    const token = localStorage.getItem('accessToken');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    };
  }

  private async ensureTokenValid(): Promise<void> {
    if (this.isTokenExpired()) {
      const newToken = await this.refreshAccessToken();
      if (!newToken) {
        throw new Error('Token refresh failed - please login again');
      }
    }
  }

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await fetch(`${this.baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });

    if (!response.ok) {
      throw new Error('Login failed');
    }

    const data = await response.json();
    localStorage.setItem('accessToken', data.accessToken);
    localStorage.setItem('refreshToken', data.refreshToken);
    if (data.entitlements) {
      localStorage.setItem('entitlements', JSON.stringify(data.entitlements));
    }
    if (data.user) {
      localStorage.setItem('authData', JSON.stringify(data));
    }
    return data;
  }

  async register(data: RegisterData): Promise<any> {
    const response = await fetch(`${this.baseUrl}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Registration failed');
    }

    return response.json();
  }

  async getProfile(): Promise<any> {
    await this.ensureTokenValid();
    const response = await fetch(`${this.baseUrl}/auth/profile`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      const error: any = new Error('Failed to fetch profile');
      error.status = response.status;
      throw error;
    }

    const data = await response.json();
    if (data.entitlements) {
      localStorage.setItem('entitlements', JSON.stringify(data.entitlements));
    }
    if (data) {
      localStorage.setItem('authData', JSON.stringify({ user: data }));
    }
    return data;
  }

  async getUserPermissions(): Promise<any> {
    await this.ensureTokenValid();
    const response = await fetch(`${this.baseUrl}/users/me/permissions`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      const error: any = new Error('Failed to fetch permissions');
      error.status = response.status;
      throw error;
    }

    return response.json();
  }

  async getVendors(params?: any): Promise<any> {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    const response = await fetch(`${this.baseUrl}/vendors${queryString}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch vendors');
    }

    return response.json();
  }

  async getVendor(id: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/vendors/${id}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch vendor');
    }

    return response.json();
  }

  async createVendor(data: any): Promise<any> {
    const response = await fetch(`${this.baseUrl}/vendors`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to create vendor');
    }

    return response.json();
  }

  async updateVendor(id: number, data: any): Promise<any> {
    const response = await fetch(`${this.baseUrl}/vendors/${id}`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to update vendor');
    }

    return response.json();
  }

  async deleteVendor(id: number): Promise<void> {
    const response = await fetch(`${this.baseUrl}/vendors/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to delete vendor');
    }
  }

  async getActivities(params?: any): Promise<any> {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    const response = await fetch(`${this.baseUrl}/activities${queryString}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch activities');
    }

    return response.json();
  }

  async getActivity(id: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/activities/${id}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch activity');
    }

    return response.json();
  }

  async createActivity(data: any): Promise<any> {
    const response = await fetch(`${this.baseUrl}/activities`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to create activity');
    }

    return response.json();
  }

  async updateActivity(id: number, data: any): Promise<any> {
    const response = await fetch(`${this.baseUrl}/activities/${id}`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to update activity');
    }

    return response.json();
  }

  async deleteActivity(id: number): Promise<void> {
    const response = await fetch(`${this.baseUrl}/activities/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to delete activity');
    }
  }

  async getLeads(params?: any): Promise<any> {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    const response = await fetch(`${this.baseUrl}/leads${queryString}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch leads');
    }

    return response.json();
  }

  async getLead(id: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/leads/${id}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch lead');
    }

    return response.json();
  }

  async createLead(data: any): Promise<any> {
    const response = await fetch(`${this.baseUrl}/leads`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to create lead');
    }

    return response.json();
  }

  async updateLead(id: number, data: any): Promise<any> {
    const response = await fetch(`${this.baseUrl}/leads/${id}`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to update lead');
    }

    return response.json();
  }

  async deleteLead(id: number): Promise<void> {
    const response = await fetch(`${this.baseUrl}/leads/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to delete lead');
    }
  }

  async getQuotes(params?: any): Promise<any> {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    const response = await fetch(`${this.baseUrl}/quotes${queryString}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch quotes');
    }

    return response.json();
  }

  async getQuote(id: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/quotes/${id}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch quote');
    }

    return response.json();
  }

  async createQuote(data: any): Promise<any> {
    const response = await fetch(`${this.baseUrl}/quotes`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to create quote');
    }

    return response.json();
  }

  async updateQuote(id: number, data: any): Promise<any> {
    const response = await fetch(`${this.baseUrl}/quotes/${id}`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to update quote');
    }

    return response.json();
  }

  async duplicateQuote(sourceQuoteId: number, notes?: string): Promise<any> {
    const response = await fetch(`${this.baseUrl}/quotes/duplicate`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ sourceQuoteId, notes }),
    });

    if (!response.ok) {
      throw new Error('Failed to duplicate quote');
    }

    return response.json();
  }

  async getQuoteVersions(leadId: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/quotes/lead/${leadId}/versions`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch quote versions');
    }

    return response.json();
  }

  async deleteQuote(id: number): Promise<void> {
    const response = await fetch(`${this.baseUrl}/quotes/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to delete quote');
    }
  }

  async generateQuotePdf(id: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/quotes/${id}/generate-pdf`, {
      method: 'POST',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to generate PDF');
    }

    return response.json();
  }

  async downloadQuotePdf(id: number): Promise<Blob> {
    const response = await fetch(`${this.baseUrl}/quotes/${id}/download-pdf`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to download PDF');
    }

    return response.blob();
  }

  async sendQuote(id: number, data: { method: string; recipientEmail?: string; recipientMobile?: string; message?: string }): Promise<any> {
    const response = await fetch(`${this.baseUrl}/quotes/${id}/send`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to send quote');
    }

    return response.json();
  }

  async getRolePermissions(role: string): Promise<any> {
    const response = await fetch(`${this.baseUrl}/role-permissions/${role}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch role permissions');
    }

    return response.json();
  }

  async updateRolePermissions(role: string, data: any): Promise<any> {
    const response = await fetch(`${this.baseUrl}/role-permissions/${role}`, {
      method: 'PUT',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to update role permissions');
    }

    return response.json();
  }

  async resetRolePermissions(role: string): Promise<any> {
    const response = await fetch(`${this.baseUrl}/role-permissions/${role}/reset`, {
      method: 'POST',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to reset role permissions');
    }

    return response.json();
  }

  async getAuditLogs(params?: { role?: string; page?: number; limit?: number }): Promise<any> {
    const queryParams = new URLSearchParams();
    if (params?.role) queryParams.append('role', params.role);
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const response = await fetch(`${this.baseUrl}/role-permissions/audit-logs/all?${queryParams}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch audit logs');
    }

    return response.json();
  }

  async getVersionHistory(role: string): Promise<any> {
    const response = await fetch(`${this.baseUrl}/role-permissions/${role}/versions`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch version history');
    }

    return response.json();
  }

  async restoreVersion(role: string, versionId: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/role-permissions/${role}/restore`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ versionId }),
    });

    if (!response.ok) {
      throw new Error('Failed to restore version');
    }

    return response.json();
  }

  async getEmployees(params?: { page?: number; limit?: number; department?: string; status?: string; q?: string }): Promise<any> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.department) queryParams.append('department', params.department);
    if (params?.status) queryParams.append('status', params.status);
    if (params?.q) queryParams.append('q', params.q);
    const query = queryParams.toString();
    
    const response = await fetch(`${this.baseUrl}/employees${query ? `?${query}` : ''}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch employees');
    }

    const result = await response.json();
    
    if (result.data && Array.isArray(result.data)) {
      result.data = result.data.map((emp: any) => ({
        ...emp,
        name: `${emp.firstName || ''} ${emp.lastName || ''}`.trim() || emp.name || '—'
      }));
    }
    
    return result;
  }

  async getEmployee(id: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/employees/${id}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch employee');
    }

    return response.json();
  }

  async createEmployee(data: any): Promise<any> {
    const response = await fetch(`${this.baseUrl}/employees`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to create employee');
    }

    return response.json();
  }

  async updateEmployee(id: number, data: any): Promise<any> {
    const response = await fetch(`${this.baseUrl}/employees/${id}`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to update employee');
    }

    return response.json();
  }

  async deleteEmployee(id: number): Promise<void> {
    const response = await fetch(`${this.baseUrl}/employees/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to delete employee');
    }
  }

  async generateEmployeeCredentials(employeeId: number, data?: { email?: string }): Promise<any> {
    const response = await fetch(`${this.baseUrl}/employees/${employeeId}/credentials/generate`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data || {}),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error: any = new Error(errorData.message || 'Failed to generate credentials');
      error.response = { data: errorData };
      throw error;
    }

    return response.json();
  }

  async resetEmployeeCredentials(employeeId: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/employees/${employeeId}/credentials/reset`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error: any = new Error(errorData.message || 'Failed to reset credentials');
      error.response = { data: errorData };
      throw error;
    }

    return response.json();
  }

  async suspendEmployeeCredentials(employeeId: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/employees/${employeeId}/credentials/suspend`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error: any = new Error(errorData.message || 'Failed to suspend credentials');
      error.response = { data: errorData };
      throw error;
    }

    return response.json();
  }

  async reactivateEmployeeCredentials(employeeId: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/employees/${employeeId}/credentials/reactivate`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const error: any = new Error(errorData.message || 'Failed to reactivate credentials');
      error.response = { data: errorData };
      throw error;
    }

    return response.json();
  }

  async getLeaves(params?: { page?: number; limit?: number; status?: string; empId?: number }): Promise<any> {
    const queryParams = new URLSearchParams();
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.status) queryParams.append('status', params.status);
    if (params?.empId) queryParams.append('empId', params.empId.toString());
    const query = queryParams.toString();
    
    const response = await fetch(`${this.baseUrl}/leaves${query ? `?${query}` : ''}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch leaves');
    }

    return response.json();
  }

  async getLeave(id: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/leaves/${id}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch leave');
    }

    return response.json();
  }

  async createLeave(data: any): Promise<any> {
    const response = await fetch(`${this.baseUrl}/leaves`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to create leave');
    }

    return response.json();
  }

  async updateLeaveStatus(id: number, status: string): Promise<any> {
    const response = await fetch(`${this.baseUrl}/leaves/${id}`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      throw new Error('Failed to update leave status');
    }

    return response.json();
  }

  async getTodayAttendance(): Promise<any> {
    const response = await fetch(`${this.baseUrl}/attendance/today`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch today attendance');
    }

    return response.json();
  }

  async getHRKpis(): Promise<any> {
    const response = await fetch(`${this.baseUrl}/hr/kpis`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch HR KPIs');
    }

    return response.json();
  }

  async getDepartments(): Promise<any> {
    const response = await fetch(`${this.baseUrl}/departments`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch departments');
    }

    return response.json();
  }

  async getActiveDepartments(): Promise<any> {
    const response = await fetch(`${this.baseUrl}/departments/active`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch active departments');
    }

    return response.json();
  }

  async getDepartment(id: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/departments/${id}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch department');
    }

    return response.json();
  }

  async createDepartment(data: { name: string; description?: string; hodId?: number; isActive?: boolean }): Promise<any> {
    const response = await fetch(`${this.baseUrl}/departments`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to create department');
    }

    return response.json();
  }

  async updateDepartment(id: number, data: { name?: string; description?: string; hodId?: number; isActive?: boolean }): Promise<any> {
    const response = await fetch(`${this.baseUrl}/departments/${id}`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to update department');
    }

    return response.json();
  }

  async deleteDepartment(id: number): Promise<void> {
    const response = await fetch(`${this.baseUrl}/departments/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to delete department');
    }
  }

  async getHRRoles(): Promise<any> {
    const response = await fetch(`${this.baseUrl}/hr-roles`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch HR roles');
    }

    return response.json();
  }

  async getActiveHRRoles(): Promise<any> {
    const response = await fetch(`${this.baseUrl}/hr-roles/active`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch active HR roles');
    }

    return response.json();
  }

  async getHRRole(id: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/hr-roles/${id}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch HR role');
    }

    return response.json();
  }

  async createHRRole(data: { code: string; name: string; level?: number; isActive?: boolean }): Promise<any> {
    const response = await fetch(`${this.baseUrl}/hr-roles`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to create HR role');
    }

    return response.json();
  }

  async updateHRRole(id: number, data: { code?: string; name?: string; level?: number; isActive?: boolean }): Promise<any> {
    const response = await fetch(`${this.baseUrl}/hr-roles/${id}`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to update HR role');
    }

    return response.json();
  }

  async deleteHRRole(id: number): Promise<void> {
    const response = await fetch(`${this.baseUrl}/hr-roles/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to delete HR role');
    }
  }

  async presignDocumentUpload(data: {
    employeeId: number;
    docType: string;
    contentType: string;
    originalFilename: string;
    sizeBytes: number;
  }): Promise<any> {
    const response = await fetch(`${this.baseUrl}/documents/presign`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to get presigned upload URL');
    }

    return response.json();
  }

  async finalizeDocumentUpload(data: {
    employeeId: number;
    docType: string;
    s3Key: string;
    originalFilename: string;
    contentType: string;
    sizeBytes: number;
    etag?: string;
  }): Promise<any> {
    const response = await fetch(`${this.baseUrl}/documents/finalize`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to finalize document upload');
    }

    return response.json();
  }

  async getEmployeeDocuments(employeeId: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/documents/employee/${employeeId}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch employee documents');
    }

    return response.json();
  }

  async getDocumentDownloadUrl(documentId: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/documents/${documentId}/download-url`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to get document download URL');
    }

    return response.json();
  }

  async deleteDocument(documentId: number): Promise<void> {
    const response = await fetch(`${this.baseUrl}/documents/${documentId}`, {
      method: 'DELETE',
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to delete document');
    }
  }

  async getLeaveTypes(): Promise<any> {
    const response = await fetch(`${this.baseUrl}/leave-types`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch leave types');
    }

    return response.json();
  }

  async getActiveLeaveTypes(): Promise<any> {
    const response = await fetch(`${this.baseUrl}/leave-types/active`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch active leave types');
    }

    return response.json();
  }

  async getLeaveRequests(filters?: { employeeId?: number; status?: string }): Promise<any> {
    const params = new URLSearchParams();
    if (filters?.employeeId) params.append('employeeId', filters.employeeId.toString());
    if (filters?.status) params.append('status', filters.status);
    
    const response = await fetch(`${this.baseUrl}/leave-requests?${params.toString()}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch leave requests');
    }

    return response.json();
  }

  async createLeaveRequest(data: any): Promise<any> {
    const response = await fetch(`${this.baseUrl}/leave-requests`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to create leave request');
    }

    return response.json();
  }

  async updateLeaveRequest(id: number, data: any): Promise<any> {
    const response = await fetch(`${this.baseUrl}/leave-requests/${id}`, {
      method: 'PATCH',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Failed to update leave request');
    }

    return response.json();
  }

  async getLeaveBalance(employeeId: number, year: number): Promise<any> {
    const response = await fetch(`${this.baseUrl}/leave-requests/balance/${employeeId}/${year}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error('Failed to fetch leave balance');
    }

    return response.json();
  }

  logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('entitlements');
  }

  // Generic HTTP methods for NEW Tenant Admin RBAC
  async get(endpoint: string): Promise<{ data: any }> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      throw new Error(`GET ${endpoint} failed`);
    }

    const data = await response.json();
    return { data };
  }

  async post(endpoint: string, body: any): Promise<{ data: any }> {
    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`POST ${endpoint} failed`);
    }

    const data = await response.json();
    return { data };
  }

  async getCompanyRoles(companyId?: number): Promise<any> {
    await this.ensureTokenValid();
    const queryString = companyId ? `?companyId=${companyId}` : '';
    const url = `${this.baseUrl}/company-roles${queryString}`;
    console.log('[RBAC DEBUG] API Call: GET', url);
    const response = await fetch(url, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      console.error('[RBAC DEBUG] API Error: Failed to fetch company roles', response.status, response.statusText);
      throw new Error('Failed to fetch company roles');
    }

    const data = await response.json();
    console.log('[RBAC DEBUG] API Response:', data);
    return data;
  }

  async getCompanyRolePermissions(roleId: number): Promise<any> {
    await this.ensureTokenValid();
    const url = `${this.baseUrl}/company-roles/${roleId}/permissions`;
    console.log('[RBAC DEBUG] API Call: GET', url);
    const response = await fetch(url, {
      headers: this.getHeaders(),
    });

    if (!response.ok) {
      console.error('[RBAC DEBUG] API Error: Failed to fetch role permissions', response.status, response.statusText);
      throw new Error('Failed to fetch role permissions');
    }

    const data = await response.json();
    console.log('[RBAC DEBUG] API Response:', data);
    return data;
  }

  async updateCompanyRolePermissions(
    roleId: number,
    permissions: Array<{ moduleKey: string; action: string }>,
  ): Promise<any> {
    await this.ensureTokenValid();
    const url = `${this.baseUrl}/company-roles/${roleId}/permissions`;
    console.log('[RBAC DEBUG] API Call: POST', url, { permissions });
    const response = await fetch(url, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ permissions }),
    });

    if (!response.ok) {
      console.error('[RBAC DEBUG] API Error: Failed to update role permissions', response.status, response.statusText);
      throw new Error('Failed to update role permissions');
    }

    const data = await response.json();
    console.log('[RBAC DEBUG] API Response:', data);
    return data;
  }
}

export const apiClient = new ApiClient();
