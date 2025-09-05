# Pustakverse Membership System - Setup Guide

## Overview
This membership system provides complete functionality for user registration, offline payment processing, and automated credential distribution for the Pustakverse website.

## Features Implemented

### 1. Membership Registration Form (`membership.html`)
- Beautiful, responsive registration form with two membership tiers
- Form validation and user-friendly interface
- Automatic Google Sheets integration
- Payment instructions display after registration

### 2. Google Apps Script Integration (`google-apps-script.js`)
- Handles form submissions and stores data in Google Sheets
- Automated email notifications (confirmation and credentials)
- Payment approval workflow
- Bulk operations support

### 3. Admin Panel (`admin-panel.html`)
- Dashboard with membership statistics
- Pending payment approvals
- Active member management
- Bulk operations interface

### 4. Enhanced Authentication (`Loginpage.html`)
- Dual login system (Members + Admin)
- Password reset functionality
- Responsive design with improved UX

### 5. Navigation Integration
- Added membership link to main navigation
- Consistent styling and user experience

## Setup Instructions

### Step 1: Google Sheets Setup

1. **Create a Google Sheet:**
   - Go to [Google Sheets](https://sheets.google.com)
   - Create a new spreadsheet
   - Name it "Pustakverse Memberships"
   - Copy the Sheet ID from the URL (the long string between `/d/` and `/edit`)

2. **Set up Google Apps Script:**
   - In your Google Sheet, go to Extensions > Apps Script
   - Delete the default code and paste the content from `google-apps-script.js`
   - Update the `CONFIG` object with your details:
     ```javascript
     const CONFIG = {
       SHEET_ID: 'YOUR_ACTUAL_GOOGLE_SHEET_ID',
       SHEET_NAME: 'Memberships',
       ADMIN_EMAIL: 'your-admin@email.com',
       PAYMENT_EMAIL: 'payments@yourdomain.com',
       // ... update other settings
     };
     ```

3. **Deploy the Apps Script:**
   - Click "Deploy" > "New deployment"
   - Choose type: "Web app"
   - Execute as: "Me"
   - Who has access: "Anyone"
   - Click "Deploy" and copy the web app URL

4. **Update the membership form:**
   - In `membership.html`, find this line:
     ```javascript
     const response = await fetch('YOUR_GOOGLE_APPS_SCRIPT_URL', {
     ```
   - Replace `'YOUR_GOOGLE_APPS_SCRIPT_URL'` with your actual Apps Script URL

### Step 2: Email Configuration

1. **Enable Gmail API** (if needed):
   - The script uses GmailApp which should work automatically
   - Ensure your Google account has Gmail enabled

2. **Test email functionality:**
   - Run the `setupMembershipSystem()` function in Apps Script
   - Test with a sample registration

### Step 3: Website Integration

1. **Upload all files to your web server:**
   - `membership.html` - Registration form
   - `admin-panel.html` - Admin dashboard
   - Updated `Loginpage.html` - Enhanced login page
   - Updated `index.html` - With membership navigation

2. **Update URLs and paths:**
   - Ensure all internal links point to correct file locations
   - Update any absolute URLs to match your domain

### Step 4: Admin Access

1. **Admin Login Credentials:**
   - Default: `admin@pustakverse.com` / `admin123`
   - Change these in the login page JavaScript for security

2. **Secure the admin panel:**
   - Consider adding proper authentication
   - Restrict access to admin-panel.html via server configuration

## Usage Workflow

### For New Members:
1. User visits `membership.html`
2. Fills out registration form
3. Receives confirmation email with payment instructions
4. Makes offline payment
5. Sends payment proof to designated email
6. Admin approves payment via admin panel
7. User receives login credentials via email
8. User can login via enhanced login page

### For Admin:
1. Login via `Loginpage.html` (Admin tab)
2. Access admin panel dashboard
3. View pending payments
4. Approve payments individually or in bulk
5. Manage active members
6. Send notifications and newsletters

## Customization Options

### Membership Plans
Edit the plans in `membership.html`:
```html
<!-- Update pricing and benefits as needed -->
<div class="text-3xl font-bold text-blue-600 mb-4">₹499 <span class="text-lg font-normal text-gray-600">/year</span></div>
```

### Email Templates
Modify email templates in `google-apps-script.js`:
```javascript
// Update the HTML templates in sendConfirmationEmail() and sendCredentialsEmail()
```

### Payment Methods
Update bank details in the configuration:
```javascript
BANK_DETAILS: {
  bank: 'Your Bank Name',
  account: 'Your Account Number',
  ifsc: 'Your IFSC Code',
  accountHolder: 'Account Holder Name'
}
```

## Security Considerations

1. **Admin Authentication:**
   - Change default admin credentials
   - Implement proper session management
   - Use HTTPS for all pages

2. **Data Protection:**
   - Google Sheets has built-in access controls
   - Regularly backup membership data
   - Monitor for unauthorized access

3. **Email Security:**
   - Use strong passwords for email accounts
   - Enable 2FA on Google accounts
   - Monitor email delivery logs

## Troubleshooting

### Common Issues:

1. **Form submission fails:**
   - Check Google Apps Script URL
   - Verify CORS settings in Apps Script
   - Check browser console for errors

2. **Emails not sending:**
   - Verify Gmail API permissions
   - Check spam folders
   - Test with different email addresses

3. **Admin panel not loading data:**
   - Ensure Google Sheets permissions are correct
   - Check Apps Script execution logs
   - Verify Sheet ID and sheet names

### Testing Checklist:

- [ ] Registration form submits successfully
- [ ] Data appears in Google Sheets
- [ ] Confirmation email is received
- [ ] Admin can see pending payments
- [ ] Payment approval works
- [ ] Credentials email is sent
- [ ] Member can login with new credentials
- [ ] Admin panel shows correct statistics

## Support and Maintenance

### Regular Tasks:
- Monitor pending payments daily
- Backup Google Sheets data weekly
- Review and respond to member queries
- Update membership benefits as needed

### Scaling Considerations:
- Google Sheets can handle ~1000 members efficiently
- For larger scales, consider migrating to a proper database
- Implement automated payment verification if volume increases

## Files Overview

| File | Purpose | Key Features |
|------|---------|--------------|
| `membership.html` | Registration form | Responsive design, form validation, payment instructions |
| `google-apps-script.js` | Backend logic | Form processing, email automation, payment approval |
| `admin-panel.html` | Admin dashboard | Member management, payment approval, statistics |
| `Loginpage.html` | Authentication | Dual login system, password reset |
| `index.html` | Main website | Updated navigation with membership link |

## Next Steps

After setup, consider these enhancements:
1. Member dashboard with exclusive content
2. Automated payment verification via payment gateway
3. Mobile app for members
4. Advanced reporting and analytics
5. Integration with existing e-commerce system

For technical support, refer to the inline code comments or contact the development team.