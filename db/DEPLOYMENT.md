# Reservo Database Deployment Documentation

**Last Updated**: January 30, 2026  
**Migration**: `initial_reservo_schema_v2`

---

## 📊 Supabase Project Information

- **Project ID**: `xnzednelkpkowoldauem`
- **Project Name**: sebas.ismaelhz21@gmail.com's Project
- **Region**: us-east-2
- **Status**: ACTIVE_HEALTHY ✅
- **PostgreSQL Version**: 17.6.1.063

---

## ✅ Deployed Schema Summary

### Tables (8)
1. **profiles** - Extended user profile data
2. **businesses** - Multi-tenant business/organization data
3. **business_hours** - Operating hours per day of week
4. **services** - Services offered by businesses
5. **appointments** - Customer appointments/bookings
6. **blocked_times** - Blocked time slots (vacations, breaks)
7. **notifications** - Notification delivery tracking

### ENUM Types (4)
- `appointment_status`: pending, confirmed, completed, cancelled, no_show
- `notification_type`: booking_confirmation, reminder_24h, cancellation
- `notification_channel`: email, sms
- `notification_status`: pending, sent, failed

### RLS Policies (20)
- All tables have Row Level Security enabled
- Owners can manage their business data
- Public can view active businesses and create appointments

### Functions (2)
- `update_updated_at_column()` - Auto-updates timestamp triggers
- `get_available_slots()` - Calculates available appointment slots

### Extensions
- `uuid-ossp` v1.1
- `btree_gist` v1.7

---

## 🔑 Key Features

### Multi-Tenant Architecture
- Each business is a separate tenant
- Data isolation via RLS policies
- Public booking without authentication required

### Anti-Double-Booking
Uses the `get_available_slots()` function which:
- Checks business hours for the requested date
- Excludes existing appointments (non-cancelled)
- Excludes blocked time slots
- Considers service duration + buffer time

### Security
- All tables have RLS enabled
- Cancellation tokens for public appointment cancellation
- Proper foreign key constraints with CASCADE deletes
- Check constraints for data validation

---

## 🚀 Quick Reference

### Get Available Slots
```sql
SELECT * FROM get_available_slots(
  'business-uuid',
  'service-uuid',
  '2026-02-01'::DATE
);
```

### Check RLS Policies
```sql
SELECT schemaname, tablename, policyname, cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename;
```

### List All Tables
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND table_type = 'BASE TABLE'
ORDER BY table_name;
```

---

## 📝 Important Notes

### Business Slug Requirements
- Must be lowercase alphanumeric with hyphens: `^[a-z0-9-]+$`
- Length: 3-50 characters
- Must be unique across all businesses

### Appointment Flow
1. Public user browses active businesses
2. Selects service and checks available slots via `get_available_slots()`
3. Creates appointment with status 'pending'
4. Receives cancellation token for self-service cancellation
5. Business owner confirms → status changes to 'confirmed'
6. After appointment → status changes to 'completed'

### Time Zones
- Default timezone: `America/Tegucigalpa`
- Each business can configure its own timezone
- Important for correct appointment time calculations

---

## 🔗 Related Files

- [schema.sql](./schema.sql) - Original schema definition
- [.env](../.env) - Environment configuration (Supabase credentials)

---

## 📖 Migration History

| Date | Migration Name | Description | Status |
|------|---------------|-------------|--------|
| 2026-01-30 | `initial_reservo_schema_v2` | Initial schema deployment with 8 tables, RLS, functions | ✅ Success |

---

## 🛠️ Next Steps

### 1. Create Test Data
```sql
-- Create a test business (requires auth user first)
INSERT INTO businesses (owner_id, name, slug, timezone)
VALUES (
  'your-auth-user-id',
  'Barbería El Ejemplo',
  'barberia-ejemplo',
  'America/Tegucigalpa'
);

-- Add business hours (Mon-Fri: 9-6, Sat: 9-2, Sun: closed)
INSERT INTO business_hours (business_id, day_of_week, is_open, open_time, close_time)
VALUES
  ('business-id', 1, true, '09:00', '18:00'),
  ('business-id', 2, true, '09:00', '18:00'),
  ('business-id', 3, true, '09:00', '18:00'),
  ('business-id', 4, true, '09:00', '18:00'),
  ('business-id', 5, true, '09:00', '18:00'),
  ('business-id', 6, true, '09:00', '14:00'),
  ('business-id', 0, false, '09:00', '18:00');

-- Add services
INSERT INTO services (business_id, name, duration_minutes, price, display_order)
VALUES
  ('business-id', 'Corte de cabello', 30, 15.00, 1),
  ('business-id', 'Barba', 20, 10.00, 2),
  ('business-id', 'Corte + Barba', 45, 22.00, 3);
```

### 2. Generate TypeScript Types
Use Supabase CLI or the MCP server to generate types for your API.

### 3. Configure Environment Variables
Ensure your `.env` file has:
```env
SUPABASE_URL=https://xnzednelkpkowoldauem.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

---

## 📞 Support

For issues or questions:
1. Check Supabase logs in the dashboard
2. Review RLS policies if permission errors occur
3. Test functions directly in SQL Editor
4. Verify user authentication is working

---

**Deployment Status**: ✅ Complete and Verified  
**Database Ready**: Yes  
**Next Action**: Create test data or start API development
