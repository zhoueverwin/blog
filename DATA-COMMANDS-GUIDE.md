# 📋 Data Commands Guide

## Quick Reference Cheat Sheet

### 🎯 Primary Commands

| Command | Purpose | Risk Level | When to Use |
|---------|---------|------------|-------------|
| `npm run data:validate` | **Validation Only** - Read-only checks | 🔒 Zero Risk | Regular monitoring, health checks |
| `npm run data:transfer` | **Full Operation** - Backup + Transfer + Validate | ⚠️ Medium Risk | Actual data migrations, bulk changes |
| `npm run data:backup` | **Backup Only** - Create data snapshot | 🔒 Zero Risk | Before risky operations, regular backups |

---

## 🔍 `npm run data:validate` - Validation Only

### What It Does:
- ✅ Tests Supabase connection
- ✅ Checks database integrity  
- ✅ Validates no base64 images in content
- ✅ Verifies storage bucket access
- ✅ Reports current data status

### When to Use:
- Before deployments
- Regular health monitoring
- After migrations to verify success
- When troubleshooting data issues
- Daily/weekly system checks

### Safety:
- 🔒 **READ-ONLY** operation
- 🔒 No data changes made
- 🔒 Zero risk to production data
- 🔒 Safe to run anytime

### Example Output:
```
✅ Supabase connection successful
✅ Storage bucket access available  
🔍 Validating data integrity...
✅ Database contains 8 posts
✅ No base64 images found in post content
✅ 1 storage buckets available
✅ Validation completed
```

---

## 🔄 `npm run data:transfer` - Full Data Operation

### What It Does:
1. 💾 **Backup** - Creates automatic timestamped backup
2. 🔄 **Transfer** - Executes data migration/operations  
3. ✅ **Validate** - Runs comprehensive post-operation checks

### When to Use:
- Migrating data between systems
- Bulk updates to database records
- Importing/exporting data
- Schema modifications
- Major data restructuring

### Safety:
- ⚠️ **MODIFIES DATA** - Changes your database
- ⚠️ Always creates backup first
- ⚠️ Test in staging first
- ⚠️ Monitor closely during execution

### Risk Mitigation:
- Automatic backups created
- Validation before and after
- Comprehensive error handling
- Rollback capability from backups

---

## 💾 `npm run data:backup` - Backup Only

### What It Does:
- Creates timestamped JSON backup
- Stores in `scripts/backups/` directory
- Includes metadata and post count

### When to Use:
- Before running data transfers
- Regular backup schedule
- Before major system changes
- As disaster recovery preparation

---

## 🚀 How to Run

### Quick Commands:
```bash
# Safe validation (recommended for regular use)
npm run data:validate

# Full data operation (use with caution)  
npm run data:transfer

# Just create backup (safe)
npm run data:backup
```

### Direct Node Execution:
```bash
node scripts/data-transfer.js        # Full operation
node scripts/data-transfer.js backup # Backup only  
npm run data:validate               # Validation only
```

---

## 📊 Decision Flowchart

```
Do I need to CHANGE data?
    │
    ├───❌ No → Run: npm run data:validate
    │
    └───✅ Yes → 
        │
        ├── First: npm run data:backup
        ├── Then: npm run data:transfer  
        └── Finally: npm run data:validate
```

---

## 🛡️ Best Practices

1. **Always validate first** - Run `data:validate` before any changes
2. **Backup regularly** - Use `data:backup` before risky operations  
3. **Test in staging** - Never run data transfers directly in production
4. **Monitor closely** - Watch the output during data transfers
5. **Validate after** - Always run `data:validate` after changes

---

## 🆘 Emergency Recovery

If something goes wrong during data transfer:

1. **Check backups** in `scripts/backups/` directory
2. **Restore manually** from the latest backup file
3. **Contact support** if you need help with restoration

---

## 📝 Example Workflows

### Routine Health Check:
```bash
npm run data:validate
# Output shows everything is healthy ✅
```

### Pre-Migration Preparation:
```bash
npm run data:backup    # Create safety backup
npm run data:validate  # Verify current state
```

### Full Migration Process:
```bash
npm run data:backup     # Step 1: Backup
npm run data:transfer   # Step 2: Migrate  
npm run data:validate   # Step 3: Verify
```

---

## 🔧 Customization

To add your own data operations, edit:
`scripts/data-transfer.js` → `executeDataTransfer()` function

---

## 📞 Support

- Check `scripts/DATA-TRANSFER-README.md` for detailed docs
- Backups stored in: `scripts/backups/`
- Validation logs show in terminal output

---

**Remember**: 
- ✅ `validate` = Safe checking
- ⚠️ `transfer` = Actual changes  
- 🔒 `backup` = Safety net

Always know which one you're running! 🚀