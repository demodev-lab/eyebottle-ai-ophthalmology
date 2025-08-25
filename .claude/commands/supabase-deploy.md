# Supabase Deployment Assistant

Handle Supabase deployment and database management for $ARGUMENTS with automated testing and verification.

## Task

I'll help you with Supabase deployment by:

1. Validating migration files before deployment
2. Running RLS policy tests automatically  
3. Creating database backups before major changes
4. Deploying with health checks and rollback capability
5. Monitoring deployment status and performance
6. Managing Edge Functions deployment

## Process

I'll follow these steps:

1. **Pre-deployment Validation**
   - Check migration file syntax
   - Validate RLS policies
   - Run test suite against database schema
   - Verify environment configurations

2. **Backup & Safety**
   - Create database snapshot
   - Export current schema
   - Store rollback scripts
   - Verify backup integrity

3. **Deployment Execution**
   - Apply migrations in transaction
   - Deploy Edge Functions
   - Update RLS policies
   - Run post-deployment tests

4. **Health Check & Monitoring**
   - Verify database connectivity
   - Test API endpoints
   - Check authentication flows
   - Monitor performance metrics

5. **Rollback Preparation**
   - Prepare rollback procedures
   - Document changes made
   - Set up monitoring alerts

## Deployment Commands

### Migration Management
```bash
# Validate migrations
supabase db diff --check

# Create new migration
supabase db diff -f migration_name

# Apply migrations
supabase db push

# Reset local database
supabase db reset
```

### Edge Functions
```bash
# Deploy single function
supabase functions deploy function_name

# Deploy all functions
supabase functions deploy

# Test function locally
supabase functions serve
```

### Database Operations
```bash
# Generate types
supabase gen types typescript --local

# Backup database
supabase db dump -f backup.sql

# Restore from backup
supabase db reset && psql -f backup.sql
```

## Medical Data Safety

### Special Considerations for Medical Projects
- **HIPAA Compliance**: Ensure patient data encryption
- **Audit Logging**: Track all database changes
- **Access Control**: Verify RLS policies for medical data
- **Backup Retention**: Long-term medical record storage
- **Performance**: Medical queries optimization

### Validation Checks
- Patient data isolation verification
- Medical calculation accuracy
- Korean medical term consistency
- Regulatory compliance checks

## Error Handling & Recovery

### Deployment Failures
- Automatic rollback triggers
- Error notification system
- Detailed logging for debugging
- Recovery procedure documentation

### Database Issues
- Connection failure recovery
- Transaction rollback procedures
- Data integrity verification
- Performance degradation alerts

## Security Checklist

- [ ] RLS policies tested and verified
- [ ] Patient data access controls checked
- [ ] API keys and secrets secured
- [ ] Backup encryption verified
- [ ] Audit logging enabled
- [ ] Error messages sanitized (no patient data)

## Monitoring & Alerts

Post-deployment monitoring includes:
- Database performance metrics
- API response times
- Error rates and types
- Security audit logs
- Resource usage patterns

I'll ensure all deployments follow medical software standards and maintain the highest level of data security and privacy.