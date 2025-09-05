# Doctor Membership System - Wix Implementation Guide

## 🏥 Complete Membership Workflow System

This system implements a comprehensive 4-step doctor membership workflow for Wix websites:

1. **Doctor submits form** → `status=pending`, `paymentStatus=unpaid`, `membershipId=""`
2. **Admin reviews** → changes `status` to "approved"  
3. **Payment confirmed** → Admin updates `paymentStatus` to "paid"
4. **Backend detects** both `status="approved"` AND `paymentStatus="paid"` → generates Membership ID + sends credentials

## 📁 Files Included

### Frontend Files
- `doctor-membership-form.html` - Multi-step application form
- `admin-dashboard.html` - Complete admin management interface
- `workflow-demo.html` - Interactive workflow demonstration

### Backend Files
- `wix-backend-code.js` - Complete Wix backend functions
- `wix-database-schema.json` - Database collections and structure

## 🚀 Wix Setup Instructions

### Step 1: Database Collections Setup

1. **Go to your Wix Editor** → Database → Create New Collection
2. **Create the following collections** using the schema from `wix-database-schema.json`:

#### DoctorApplications Collection
```json
{
  "name": "DoctorApplications",
  "permissions": {
    "insert": "Admin",
    "update": "Admin", 
    "remove": "Admin",
    "read": "Admin"
  }
}
```

**Fields to add:**
- `applicationId` (Text, Required)
- `firstName` (Text, Required)  
- `lastName` (Text, Required)
- `email` (Text, Required)
- `phone` (Text, Required)
- `licenseNumber` (Text, Required)
- `specialization` (Text, Required)
- `experience` (Text, Required)
- `workplace` (Text, Required)
- `degree` (Text, Required)
- `status` (Text, Required) - Options: pending, approved, rejected
- `paymentStatus` (Text, Required) - Options: unpaid, paid, refunded
- `membershipId` (Text)
- `submittedAt` (DateTime, Required)
- `approvedAt` (DateTime)
- `paidAt` (DateTime)
- `documents` (Media Gallery)

#### Other Collections
- `MembershipSettings` - For system configuration
- `EmailTemplates` - For email templates
- `AuditLog` - For tracking admin actions

### Step 2: Backend Code Setup

1. **Open Wix Code** → Backend → Create new .js file: `membershipSystem.js`
2. **Copy the entire content** from `wix-backend-code.js`
3. **Update the following**:
   - Replace `'yoursite.wixsite.com'` with your actual Wix site URL
   - Configure your admin email in Wix Secrets: `ADMIN_EMAIL`

### Step 3: Email Templates Setup

1. **Go to Marketing Tools** → Triggered Emails
2. **Create the following email templates**:

#### Application Confirmation Email
- **Key:** `application-confirmation`
- **Subject:** `Application Received - PustakVerse Medical`
- **Variables:** `firstName`, `lastName`, `applicationId`, `submittedDate`

#### Application Approved Email  
- **Key:** `application-approved`
- **Subject:** `Application Approved - PustakVerse Medical`
- **Variables:** `firstName`, `lastName`, `applicationId`, `approvalDate`

#### Membership Credentials Email
- **Key:** `membership-credentials` 
- **Subject:** `Welcome to PustakVerse Medical - Membership Activated`
- **Variables:** `firstName`, `lastName`, `membershipId`, `username`, `temporaryPassword`, `loginUrl`

### Step 4: Pages Setup

1. **Create new pages** in your Wix site:
   - `/doctor-application` - Upload `doctor-membership-form.html`
   - `/admin-dashboard` - Upload `admin-dashboard.html` 
   - `/workflow-demo` - Upload `workflow-demo.html`

2. **Configure page permissions**:
   - Doctor application: Public
   - Admin dashboard: Admin only
   - Workflow demo: Public

### Step 5: Frontend Integration

1. **Replace localStorage calls** with Wix Data API calls:

```javascript
// Replace localStorage with Wix Data
import wixData from 'wix-data';

// Instead of localStorage.setItem()
wixData.save('DoctorApplications', applicationData);

// Instead of localStorage.getItem()
wixData.query('DoctorApplications').find();
```

2. **Add form submission handler**:

```javascript
import { submitDoctorApplication } from 'backend/membershipSystem';

$w('#membershipForm').onSubmit(async (event) => {
  const formData = $w('#membershipForm').value;
  const result = await submitDoctorApplication(formData);
  // Handle result
});
```

### Step 6: Admin Dashboard Integration

1. **Connect dashboard to backend**:

```javascript
import { getApplications, approveApplication, markPaymentReceived } from 'backend/membershipSystem';

// Load applications
const applications = await getApplications();

// Approve application
await approveApplication(applicationId, currentUser.id);

// Mark as paid
await markPaymentReceived(applicationId, paymentRef, currentUser.id);
```

## 🔧 Configuration

### Environment Variables (Wix Secrets)
Set up the following in Wix Secrets Manager:

- `ADMIN_EMAIL` - Admin email for notifications
- `MEMBERSHIP_FEE` - Annual membership fee
- `SITE_URL` - Your Wix site URL

### Permissions Setup
- **DoctorApplications**: Admin read/write only
- **Admin Dashboard**: Admin role required
- **Doctor Form**: Public access

## 🎯 Workflow Logic

### Automatic Membership Activation
The system automatically detects when BOTH conditions are met:
- `status === "approved"` 
- `paymentStatus === "paid"`

When both conditions are true, the system:
1. Generates unique membership ID
2. Creates member account
3. Sends welcome email with credentials
4. Updates application record

### Status Tracking
- **Pending**: Initial application state
- **Approved**: Admin has reviewed and approved
- **Active Member**: Both approved AND paid

## 📧 Email Notifications

The system sends automated emails for:
- Application confirmation
- Approval notification  
- Payment instructions
- Welcome & credentials
- Admin notifications

## 📱 Mobile Responsive

All interfaces are fully mobile-responsive using Tailwind CSS:
- Touch-friendly forms
- Responsive admin dashboard
- Mobile-optimized workflows

## 🔒 Security Features

- Role-based access control
- Input validation and sanitization
- Secure file uploads
- Audit logging
- GDPR compliance ready

## 🧪 Testing the Workflow

1. **Submit test application** via doctor form
2. **Check admin dashboard** for new application
3. **Approve application** - verify email sent
4. **Mark payment as received** - verify membership activation
5. **Check member credentials** email

## 📊 Analytics & Reporting

The admin dashboard provides:
- Application statistics
- Status breakdowns  
- Member export functionality
- Activity tracking

## 🆘 Support & Troubleshooting

### Common Issues:

1. **Emails not sending**: Check Triggered Email setup
2. **Database errors**: Verify collection permissions
3. **Form not submitting**: Check backend function imports
4. **Admin access denied**: Verify user roles

### Debug Mode:
Enable console logging in backend functions to troubleshoot issues.

## 🚀 Go Live Checklist

- [ ] Database collections created
- [ ] Backend functions uploaded
- [ ] Email templates configured  
- [ ] Pages published
- [ ] Permissions set correctly
- [ ] Test workflow completed
- [ ] Admin account configured
- [ ] SSL certificate active

## 📞 Additional Features

The system is designed to be extensible. You can add:
- Payment gateway integration
- Document verification
- Member portal
- Renewal reminders
- Advanced reporting
- API integrations

---

**Ready to launch your professional doctor membership system!** 🎉

For support or customizations, contact the development team.