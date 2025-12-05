# CRM Complete Deployment Package

**Package Date:** November 29, 2025  
**Source:** Live EC2 Server (13.233.82.131)  
**Package Size:** 57MB

## Package Contents

```
crm_deployment_package/
├── backend/              # NestJS Backend Application (with node_modules)
├── frontend/             # Next.js Frontend Application (with node_modules)
├── docker-compose.yml    # Docker Compose Configuration
├── database_schema.sql   # PostgreSQL Database Schema (Schema Only)
└── DEPLOYMENT_README.md  # This file
```

## System Requirements

- Docker & Docker Compose
- Node.js 18+ (for local development)
- PostgreSQL 15+ (if not using Docker)
- Redis 7+ (if not using Docker)
- AWS S3 Bucket (for document storage)
- IAM Role with S3 permissions (for EC2 deployment)

## Quick Start Deployment

### 1. Extract Package
```bash
tar -xzf crm_complete_deployment_20251129_163045.tar.gz
cd crm_deployment_package
```

### 2. Configure Environment Variables

**Backend Environment (in docker-compose.yml):**
```yaml
environment:
  NODE_ENV: production
  PORT: 3000
  DATABASE_HOST: postgres
  DATABASE_PORT: 5432
  DATABASE_USER: postgres
  DATABASE_PASSWORD: postgres
  DATABASE_NAME: crm_db
  REDIS_HOST: redis
  REDIS_PORT: 6379
  JWT_SECRET: your-super-secret-jwt-key-change-in-production
  JWT_REFRESH_SECRET: your-super-secret-refresh-key-change-in-production
  CORS_ORIGIN: http://YOUR_SERVER_IP:3001
  AWS_REGION: ap-south-1
  AWS_S3_BUCKET: crm-tne-hr-documents
```

**Frontend Environment (in docker-compose.yml):**
```yaml
environment:
  # IMPORTANT: include the Nest global prefix (api/v1 by default)
  NEXT_PUBLIC_API_URL: http://YOUR_SERVER_IP:3000/api
```

### 3. Import Database Schema
```bash
# If using Docker Compose (recommended)
docker compose up -d postgres
docker compose exec postgres psql -U postgres -d crm_db -f /path/to/database_schema.sql

# If using standalone PostgreSQL
psql -U postgres -d crm_db -f database_schema.sql
```

### 4. Start Services
```bash
docker compose up -d
```

### 5. Verify Deployment
- Frontend: http://YOUR_SERVER_IP:3001
- Backend API: http://YOUR_SERVER_IP:3000/api
- Health Check: http://YOUR_SERVER_IP:3000/api/health

## AWS S3 Configuration

### For EC2 Deployment (Recommended)
1. Attach IAM Role to EC2 instance:
   - Role Name: `Devin_crm.tne` (or your custom role)
   - Required Permissions: `s3:PutObject`, `s3:GetObject`, `s3:DeleteObject`
   - Bucket: `crm-tne-hr-documents`

2. Restart backend container:
   ```bash
   docker compose restart backend
   ```

### For Local Development (Alternative)
Add AWS credentials to docker-compose.yml:
```yaml
AWS_ACCESS_KEY_ID: your-access-key
AWS_SECRET_ACCESS_KEY: your-secret-key
```

## Default Credentials

### System Owner
- Email: `admin@tripandevent.com`
- Password: `Admin@123`

### Tenant Admin (COMM1 Company)
- Email: `ccom1@gmail.com`
- Password: `P7%JJJh9GFoO`

**⚠️ IMPORTANT: Change these passwords immediately after deployment!**

## Database Schema

The included `database_schema.sql` contains:
- All table structures
- Indexes and constraints
- Foreign key relationships
- **Does NOT include:** Data (you need to seed initial data)

### Initial Data Seeding

After importing schema, you need to seed:
1. System modules and features
2. Default role templates
3. Leave types
4. Initial system owner user

Run the backend migrations:
```bash
docker compose exec backend npm run migration:run
```

## Architecture Overview

### Backend (NestJS)
- **Port:** 3000
- **Framework:** NestJS (Node.js)
- **Database:** PostgreSQL 15
- **Cache:** Redis 7
- **Storage:** AWS S3
- **Authentication:** JWT with refresh tokens

### Frontend (Next.js)
- **Port:** 3001
- **Framework:** Next.js 14
- **UI Library:** Tailwind CSS + shadcn/ui
- **State Management:** React Context
- **API Client:** Axios

### Key Features
- Multi-tenant architecture with company isolation
- Role-based access control (RBAC)
- Feature-based permissions system
- HR & Payroll management
- Employee document management with S3 storage
- Leave management system
- Department and role management
- Audit logging

## Troubleshooting

### Backend Container Won't Start
```bash
# Check logs
docker compose logs backend

# Common issues:
# 1. Database not ready - wait 30 seconds and retry
# 2. Port 3000 already in use - change port in docker-compose.yml
# 3. Missing environment variables - check docker-compose.yml
```

### Frontend Container Won't Start
```bash
# Check logs
docker compose logs frontend

# Common issues:
# 1. Backend not accessible - verify NEXT_PUBLIC_API_URL
# 2. Port 3001 already in use - change port in docker-compose.yml
```

### Document Upload Fails
```bash
# Verify IAM role is attached to EC2 instance
curl http://169.254.169.254/latest/meta-data/iam/security-credentials/

# Should return role name, not empty
# If empty, attach IAM role in AWS Console
```

### Database Connection Issues
```bash
# Check PostgreSQL is running
docker compose ps postgres

# Test connection
docker compose exec postgres psql -U postgres -d crm_db -c "SELECT 1;"
```

## Production Deployment Checklist

- [ ] Change all default passwords
- [ ] Update JWT secrets in docker-compose.yml
- [ ] Configure proper CORS_ORIGIN
- [ ] Attach IAM role to EC2 instance for S3 access
- [ ] Import database schema
- [ ] Run database migrations
- [ ] Seed initial data
- [ ] Configure SSL/TLS certificates (use nginx reverse proxy)
- [ ] Set up database backups
- [ ] Configure monitoring and logging
- [ ] Test all critical workflows

## Support & Documentation

For issues or questions, refer to:
- Backend API Documentation: http://YOUR_SERVER_IP:3000/api/docs
- Frontend Components: See `frontend/components/` directory
- Database Migrations: See `backend/src/database/migrations/` directory

## Recent Fixes Included

This deployment package includes the following fixes:
1. ✅ Multi-tenant isolation for employee documents (company_id column)
2. ✅ AWS S3 environment variables configured
3. ✅ Department code unique constraint fixed (company-scoped)
4. ✅ Feature-based role permissions system
5. ✅ Employee credential management
6. ✅ Document upload with S3 presigned URLs

## Version Information

- **Build Date:** November 29, 2025
- **Git Branch:** ec2-sync-backup
- **Git Commit:** d3cbf31
- **Node Version:** 18.x
- **PostgreSQL Version:** 15
- **Redis Version:** 7

---

**Package Created By:** Devin AI Assistant  
**Session ID:** 44f7a2bad2094275adb21ea122311627  
**Created For:** Samim Ahmed (samim97322@gmail.com)
