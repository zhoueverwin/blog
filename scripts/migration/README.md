# Image Migration Scripts

This directory contains scripts to migrate base64 images from post content to Supabase storage.

## 🎯 **Purpose**

Move embedded base64 images from the database to Supabase storage to:
- Reduce database storage usage
- Improve query performance
- Better utilize storage bucket capacity
- Enable CDN caching for images

## 📋 **Prerequisites**

1. **Environment Variables**
   ```bash
   VITE_SUPABASE_URL=your-supabase-url
   VITE_SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   ```

2. **Node.js Dependencies**
   ```bash
   cd scripts/migration
   npm install
   ```

3. **Supabase Storage Bucket**
   - Ensure `images` bucket exists in your Supabase project
   - Bucket should be public for image access

## 🚀 **Migration Process**

### **Step 1: Analysis**
Analyze current database to understand image usage:
```bash
npm run analyze
```

This will:
- Scan all posts for base64 images
- Generate statistics about image usage
- Create detailed analysis report
- Estimate migration requirements

### **Step 2: Migration**
Execute the migration:
```bash
npm run migrate
```

This will:
- Create automatic backup of all posts
- Extract base64 images from content and excerpt
- Upload images to Supabase storage
- Update post content with storage URLs
- Generate detailed migration log

### **Step 3: Validation**
Validate migration results:
```bash
npm run validate
```

This will:
- Check all posts for remaining base64 images
- Verify storage URLs are accessible
- Validate storage bucket contents
- Generate validation report

### **Step 4: Rollback (if needed)**
If migration fails, restore from backup:
```bash
npm run rollback
```

This will:
- List available backup files
- Restore database from selected backup
- Validate restoration success

## 📊 **Scripts Overview**

### **analyze-images.js**
- Scans database for base64 images
- Generates usage statistics
- Estimates migration requirements
- Creates analysis report

### **migrate-images.js**
- Creates database backup
- Extracts and uploads images
- Updates post content
- Tracks migration progress
- Handles errors gracefully

### **validate-migration.js**
- Validates migration success
- Checks URL accessibility
- Verifies storage bucket
- Generates validation report

### **rollback.js**
- Lists available backups
- Restores database from backup
- Validates restoration
- Emergency recovery tool

## 📁 **Output Files**

### **Analysis Results**
- `migration-analysis/image-analysis-{timestamp}.json`
- Detailed analysis of current image usage

### **Backups**
- `migration-backup/posts-backup-{timestamp}.json`
- Complete database backup before migration

### **Migration Logs**
- `migration-logs/migration-log-{timestamp}.json`
- Detailed migration progress and results

### **Validation Reports**
- `migration-reports/validation-report-{timestamp}.json`
- Post-migration validation results

## ⚠️ **Safety Features**

### **Automatic Backups**
- Full database backup before migration
- Timestamped backup files
- Easy rollback capability

### **Error Handling**
- Individual image failures don't stop migration
- Detailed error logging
- Progress tracking with resume capability

### **Validation**
- Pre-migration analysis
- Post-migration validation
- URL accessibility checks

## 🔧 **Configuration**

### **Environment Variables**
```bash
# Required
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Optional
BUCKET_NAME=images  # Default storage bucket name
```

### **Migration Settings**
- Batch size: 1 post at a time (safe approach)
- Retry logic: Built into upload process
- Timeout: 30 seconds per image upload
- Progress tracking: Real-time console output

## 📈 **Expected Results**

### **Before Migration**
- Images stored as base64 in database
- Large content fields (50-200KB per post)
- High database storage usage

### **After Migration**
- Images stored in Supabase storage
- Small content fields (5-20KB per post)
- 80-90% reduction in database storage
- Images served from CDN

## 🚨 **Troubleshooting**

### **Common Issues**

1. **Missing Environment Variables**
   ```
   ❌ Missing required environment variables
   ```
   - Ensure `.env` file exists with required variables

2. **Storage Bucket Not Found**
   ```
   ❌ Bucket not found
   ```
   - Create `images` bucket in Supabase dashboard
   - Ensure bucket is public

3. **Permission Denied**
   ```
   ❌ Permission denied
   ```
   - Check service role key permissions
   - Verify RLS policies on storage bucket

4. **Upload Failures**
   ```
   ❌ Failed to upload: [error]
   ```
   - Check storage quota
   - Verify network connectivity
   - Review error logs for details

### **Recovery Procedures**

1. **Migration Fails Mid-Process**
   - Check migration logs for details
   - Use rollback script to restore backup
   - Fix issues and retry migration

2. **Broken Image Links**
   - Run validation script to identify issues
   - Check storage bucket permissions
   - Verify image files exist in storage

3. **Database Corruption**
   - Use rollback script immediately
   - Restore from most recent backup
   - Contact support if needed

## 📞 **Support**

If you encounter issues:
1. Check the migration logs for error details
2. Review the validation report
3. Use the rollback script if needed
4. Contact support with log files

## 🔄 **Maintenance**

### **Regular Tasks**
- Monitor storage bucket usage
- Clean up old backup files
- Review migration logs
- Update scripts as needed

### **Monitoring**
- Check image accessibility
- Monitor storage costs
- Review database performance
- Validate backup integrity

---

**⚠️ IMPORTANT**: Always test migration scripts on a copy of your database before running on production data.
