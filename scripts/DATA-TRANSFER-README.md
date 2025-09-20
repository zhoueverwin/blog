# Data Transfer & Validation Scripts

## Overview
This directory contains scripts for data operations separate from deployment. Use these for database migrations, backups, and validation.

## Available Commands

### Full Data Transfer Operation
```bash
npm run data:transfer
```
- Performs complete data operation with validation
- Creates backup → Executes transfer → Validates results

### Backup Only
```bash
npm run data:backup
```
- Creates timestamped backup of current data
- Stores in `scripts/backups/` directory

### Validation Only
```bash
npm run data:validate
```
- Validates Supabase connection
- Checks data integrity
- Verifies no base64 images in content

## Usage Examples

### 1. Regular Data Validation
```bash
# Check data health without making changes
npm run data:validate
```

### 2. Before Major Changes
```bash
# Create backup and validate current state
npm run data:backup
npm run data:validate
```

### 3. Custom Data Migration
```bash
# Add your migration logic to data-transfer.js
# Then run full operation
npm run data:transfer
```

## Architecture

### Separation from Deployment
- **Deployment**: Handles static files → AWS S3
- **Data Operations**: Handles database content → Supabase
- **Never mixed**: Keep these processes separate

### Safety Features
- Automatic backups before operations
- Comprehensive validation
- Error handling and rollback readiness
- Environment variable validation

## Adding Custom Data Operations

Edit `scripts/data-transfer.js` and add your logic to the `executeDataTransfer()` function:

```javascript
async function executeDataTransfer() {
  // Example: Migrate data from another source
  const { data, error } = await supabase
    .from('posts')
    .update({ status: 'published' })
    .is('status', null);
    
  if (error) throw error;
  console.log(`Updated ${data.length} posts`);
}
```

## Environment Requirements

Ensure these environment variables are set:
```bash
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
# Optional: For full storage access
VITE_SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

## Best Practices

1. **Always backup** before data operations
2. **Validate results** after operations
3. **Test thoroughly** in staging first
4. **Monitor closely** during execution
5. **Keep deployments separate** from data transfers

## File Structure
```
scripts/
├── data-transfer.js          # Main data operation script
├── backups/                  # Automatic backups (gitignored)
│   └── backup-2025-09-20T12-30-00Z.json
└── DATA-TRANSFER-README.md   # This file
```