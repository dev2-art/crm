# RBAC Helper Utilities - Usage Guide

## Overview

The RBAC helper utilities provide a clean, reusable API for checking user permissions throughout the application. All functions are exported from `@/lib/rbac.ts`.

---

## Installation

```typescript
import {
  hasModule,
  hasPermission,
  canView,
  canCreate,
  canEdit,
  canDelete,
  isSystemOwner,
  isTenantAdmin,
  getModulePermissions,
  getUserModules,
} from '@/lib/rbac';
```

---

## Basic Usage

### Check Module Access

```typescript
import { hasModule } from '@/lib/rbac';

// Check if user can access a module
if (hasModule('leads')) {
  // Show leads module
}

if (hasModule('system')) {
  // Show system tools
}
```

### Check Specific Permissions

```typescript
import { canView, canCreate, canEdit, canDelete } from '@/lib/rbac';

// Check individual permissions
const canViewLeads = canView('leads');
const canCreateLeads = canCreate('leads');
const canEditLeads = canEdit('leads');
const canDeleteLeads = canDelete('leads');
```

### Check User Role

```typescript
import { isSystemOwner, isTenantAdmin } from '@/lib/rbac';

if (isSystemOwner()) {
  // Show system owner features
}

if (isTenantAdmin()) {
  // Show tenant admin features
}
```

---

## Component Examples

### Example 1: Conditional Rendering

```typescript
import { hasModule } from '@/lib/rbac';

export function Dashboard() {
  return (
    <div>
      {hasModule('leads') && (
        <Card>
          <CardHeader>Leads Module</CardHeader>
          <CardContent>...</CardContent>
        </Card>
      )}
      
      {hasModule('system') && (
        <Card>
          <CardHeader>System Tools</CardHeader>
          <CardContent>...</CardContent>
        </Card>
      )}
    </div>
  );
}
```

### Example 2: Action Buttons

```typescript
import { canCreate, canEdit, canDelete } from '@/lib/rbac';

export function LeadActions({ lead }) {
  return (
    <div className="flex gap-2">
      {canCreate('leads') && (
        <Button onClick={handleCreate}>
          Create Lead
        </Button>
      )}
      
      {canEdit('leads') && (
        <Button onClick={() => handleEdit(lead.id)}>
          Edit
        </Button>
      )}
      
      {canDelete('leads') && (
        <Button variant="destructive" onClick={() => handleDelete(lead.id)}>
          Delete
        </Button>
      )}
    </div>
  );
}
```

### Example 3: Navigation Menu

```typescript
import { hasModule, getUserModules } from '@/lib/rbac';

export function NavigationMenu() {
  const modules = getUserModules();
  
  const menuItems = [
    { key: 'leads', label: 'Leads', icon: Users },
    { key: 'vendors', label: 'Vendors', icon: Building },
    { key: 'quotes', label: 'Quotes', icon: FileText },
    { key: 'hr', label: 'HR', icon: UserCheck },
    { key: 'system', label: 'System', icon: Settings },
  ];
  
  return (
    <nav>
      {menuItems
        .filter(item => hasModule(item.key))
        .map(item => (
          <NavItem key={item.key} {...item} />
        ))}
    </nav>
  );
}
```

### Example 4: Form with Permission-Based Fields

```typescript
import { canEdit, hasReadOnlyAccess } from '@/lib/rbac';

export function LeadForm({ lead }) {
  const isReadOnly = hasReadOnlyAccess('leads');
  const canEditField = canEdit('leads');
  
  return (
    <form>
      <Input
        name="name"
        value={lead.name}
        disabled={isReadOnly}
        onChange={canEditField ? handleChange : undefined}
      />
      
      <Input
        name="email"
        value={lead.email}
        disabled={isReadOnly}
        onChange={canEditField ? handleChange : undefined}
      />
      
      {canEditField && (
        <Button type="submit">Save Changes</Button>
      )}
    </form>
  );
}
```

### Example 5: Module Permission Summary

```typescript
import { getModulePermissions } from '@/lib/rbac';

export function PermissionSummary({ module }: { module: string }) {
  const permissions = getModulePermissions(module);
  
  return (
    <div>
      <h3>{module} Permissions</h3>
      <ul>
        <li>View: {permissions.view ? '✅' : '❌'}</li>
        <li>Create: {permissions.create ? '✅' : '❌'}</li>
        <li>Edit: {permissions.edit ? '✅' : '❌'}</li>
        <li>Delete: {permissions.delete ? '✅' : '❌'}</li>
      </ul>
    </div>
  );
}
```

### Example 6: Protected Route

```typescript
import { hasModule } from '@/lib/rbac';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function ProtectedPage({ module }: { module: string }) {
  const router = useRouter();
  
  useEffect(() => {
    if (!hasModule(module)) {
      router.push('/dashboard');
    }
  }, [module, router]);
  
  if (!hasModule(module)) {
    return <div>Access Denied</div>;
  }
  
  return <div>Protected Content</div>;
}
```

### Example 7: Dynamic Table Actions

```typescript
import { canEdit, canDelete } from '@/lib/rbac';

export function DataTable({ data, module }) {
  const showEditColumn = canEdit(module);
  const showDeleteColumn = canDelete(module);
  
  return (
    <table>
      <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
          {showEditColumn && <th>Edit</th>}
          {showDeleteColumn && <th>Delete</th>}
        </tr>
      </thead>
      <tbody>
        {data.map(row => (
          <tr key={row.id}>
            <td>{row.name}</td>
            <td>{row.email}</td>
            {showEditColumn && (
              <td>
                <Button onClick={() => handleEdit(row.id)}>Edit</Button>
              </td>
            )}
            {showDeleteColumn && (
              <td>
                <Button onClick={() => handleDelete(row.id)}>Delete</Button>
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

---

## Advanced Usage

### Check Multiple Modules

```typescript
import { hasAnyModule, hasAllModules } from '@/lib/rbac';

// Check if user has ANY of these modules
if (hasAnyModule(['leads', 'vendors', 'quotes'])) {
  // Show sales section
}

// Check if user has ALL of these modules
if (hasAllModules(['hr', 'hr_payroll'])) {
  // Show full HR features
}
```

### Full Access Check

```typescript
import { hasFullAccess, hasReadOnlyAccess } from '@/lib/rbac';

if (hasFullAccess('leads')) {
  // User can view, create, edit, and delete
  console.log('Full access to leads');
}

if (hasReadOnlyAccess('leads')) {
  // User can only view
  console.log('Read-only access to leads');
}
```

### Custom Permission Logic

```typescript
import { hasPermission } from '@/lib/rbac';

// Check specific permission (module:action format)
if (hasPermission('leads', 'create')) {
  // Allow lead creation
}

if (hasPermission('vendors', 'delete')) {
  // Allow vendor deletion
}
```

---

## Best Practices

### 1. Use Semantic Function Names

```typescript
// ✅ Good: Clear intent
if (canDelete('leads')) {
  showDeleteButton();
}

// ❌ Bad: Unclear
if (hasPermission('leads', 'delete')) {
  showDeleteButton();
}
```

### 2. Cache Permission Checks in Components

```typescript
// ✅ Good: Check once, reuse
const canEditLeads = canEdit('leads');
const canDeleteLeads = canDelete('leads');

return (
  <>
    {canEditLeads && <EditButton />}
    {canDeleteLeads && <DeleteButton />}
  </>
);

// ❌ Bad: Multiple checks
return (
  <>
    {canEdit('leads') && <EditButton />}
    {canDelete('leads') && <DeleteButton />}
  </>
);
```

### 3. Use getModulePermissions for Complex UI

```typescript
// ✅ Good: Single call for all permissions
const permissions = getModulePermissions('leads');

return (
  <div>
    {permissions.view && <ViewSection />}
    {permissions.create && <CreateButton />}
    {permissions.edit && <EditButton />}
    {permissions.delete && <DeleteButton />}
  </div>
);
```

### 4. Combine with Loading States

```typescript
const [loading, setLoading] = useState(true);
const [hasAccess, setHasAccess] = useState(false);

useEffect(() => {
  setHasAccess(hasModule('leads'));
  setLoading(false);
}, []);

if (loading) return <Spinner />;
if (!hasAccess) return <AccessDenied />;

return <LeadsModule />;
```

---

## API Reference

### Module Access
- `hasModule(moduleKey: string): boolean` - Check if user has access to a module
- `hasAnyModule(modules: string[]): boolean` - Check if user has ANY of the modules
- `hasAllModules(modules: string[]): boolean` - Check if user has ALL of the modules
- `getUserModules(): string[]` - Get all modules user has access to

### Permission Checks
- `hasPermission(module: string, action: 'view' | 'create' | 'edit' | 'delete'): boolean` - Check specific permission
- `canView(module: string): boolean` - Check if user can view
- `canCreate(module: string): boolean` - Check if user can create
- `canEdit(module: string): boolean` - Check if user can edit
- `canDelete(module: string): boolean` - Check if user can delete

### Role Checks
- `isSystemOwner(): boolean` - Check if user is system owner
- `isTenantAdmin(): boolean` - Check if user is tenant admin

### Permission Levels
- `getModulePermissions(module: string)` - Get all permissions for a module
- `hasFullAccess(module: string): boolean` - Check if user has full CRUD access
- `hasReadOnlyAccess(module: string): boolean` - Check if user has read-only access

### Feature Access
- `hasFeature(featureKey: string): boolean` - Check if user has access to a feature
- `getUserFeatures(): string[]` - Get all features user has access to

---

## Migration Guide

### Before (Old System)

```typescript
// Old way: Direct localStorage access
const entitlements = JSON.parse(localStorage.getItem('entitlements') || '{}');
if (entitlements.modules?.includes('leads')) {
  // Show leads
}
```

### After (New System)

```typescript
// New way: Use RBAC helpers
import { hasModule } from '@/lib/rbac';

if (hasModule('leads')) {
  // Show leads
}
```

---

## Testing

```typescript
// Mock entitlements for testing
import { getEntitlements } from '@/lib/entitlements';

jest.mock('@/lib/entitlements', () => ({
  getEntitlements: jest.fn(() => ({
    modules: ['leads', 'vendors'],
    features: ['leads:create', 'leads:edit'],
  })),
}));

// Test permission checks
import { hasModule, canCreate } from '@/lib/rbac';

expect(hasModule('leads')).toBe(true);
expect(hasModule('system')).toBe(false);
expect(canCreate('leads')).toBe(true);
```

---

## Troubleshooting

### Problem: Permissions not updating after login

**Solution:** Ensure entitlements are stored in localStorage after login

```typescript
// In login API handler
localStorage.setItem('entitlements', JSON.stringify(data.entitlements));
```

### Problem: Permission checks returning false for valid users

**Solution:** Check that entitlements are properly formatted

```typescript
// Correct format
{
  "modules": ["leads", "vendors", "quotes"],
  "features": ["leads:create", "leads:edit"]
}
```

### Problem: TypeScript errors with RBAC functions

**Solution:** Ensure proper imports

```typescript
import { hasModule, canEdit } from '@/lib/rbac';
// NOT: import hasModule from '@/lib/rbac';
```

---

## Support

For issues or questions:
1. Check this usage guide
2. Review `/lib/rbac.ts` source code
3. Check `/lib/entitlements.ts` for entitlement storage
4. Verify localStorage contains valid entitlements

---

## Changelog

### v1.0.0 (2025-11-19)
- Initial release
- 20+ helper functions
- Full TypeScript support
- Comprehensive documentation
