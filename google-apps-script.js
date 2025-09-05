/**
 * Google Apps Script for Pustakverse Membership System
 * This script handles form submissions, Google Sheets integration, and email automation
 */

// Configuration
const CONFIG = {
  SHEET_ID: 'YOUR_GOOGLE_SHEET_ID', // Replace with your Google Sheet ID
  SHEET_NAME: 'Memberships',
  EMAIL_TEMPLATE_SHEET: 'EmailTemplates',
  ADMIN_EMAIL: 'admin@pustakverse.com',
  PAYMENT_EMAIL: 'payment@pustakverse.com',
  BANK_DETAILS: {
    bank: 'State Bank of India',
    account: '1234567890',
    ifsc: 'SBIN0001234',
    accountHolder: 'Pustakverse Private Limited'
  }
};

/**
 * Handle POST requests from the membership form
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    
    // Add registration to Google Sheets
    const result = addMembershipRecord(data);
    
    if (result.success) {
      // Send confirmation email to user
      sendConfirmationEmail(data);
      
      // Send notification to admin
      sendAdminNotification(data);
      
      return ContentService
        .createTextOutput(JSON.stringify({ success: true, membershipId: data.membershipId }))
        .setMimeType(ContentService.MimeType.JSON);
    } else {
      throw new Error(result.error);
    }
  } catch (error) {
    console.error('Error in doPost:', error);
    return ContentService
      .createTextOutput(JSON.stringify({ success: false, error: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Add membership record to Google Sheets
 */
function addMembershipRecord(data) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.SHEET_ID).getSheetByName(CONFIG.SHEET_NAME);
    
    // If sheet doesn't exist, create it with headers
    if (!sheet) {
      const newSheet = SpreadsheetApp.openById(CONFIG.SHEET_ID).insertSheet(CONFIG.SHEET_NAME);
      const headers = [
        'Timestamp', 'Membership ID', 'First Name', 'Last Name', 'Email', 'Phone', 
        'Address', 'City', 'State', 'Pincode', 'Membership Plan', 'Categories', 
        'Status', 'Payment Status', 'Payment Date', 'Username', 'Password', 'Notes'
      ];
      newSheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      newSheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    }
    
    const targetSheet = sheet || SpreadsheetApp.openById(CONFIG.SHEET_ID).getSheetByName(CONFIG.SHEET_NAME);
    
    // Prepare row data
    const rowData = [
      data.timestamp,
      data.membershipId,
      data.firstName,
      data.lastName,
      data.email,
      data.phone,
      data.address,
      data.city,
      data.state,
      data.pincode,
      data.membershipPlan,
      data.categories,
      'Pending Payment',
      'Not Paid',
      '',
      '',
      '',
      'New registration'
    ];
    
    // Add row to sheet
    targetSheet.appendRow(rowData);
    
    return { success: true };
  } catch (error) {
    console.error('Error adding membership record:', error);
    return { success: false, error: error.toString() };
  }
}

/**
 * Send confirmation email to user with payment instructions
 */
function sendConfirmationEmail(data) {
  try {
    const amount = data.membershipPlan === 'premium' ? '999' : '499';
    const planName = data.membershipPlan === 'premium' ? 'Premium' : 'Basic';
    
    const subject = `Registration Successful - Pustakverse ${planName} Membership`;
    
    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #3b82f6; color: white; padding: 20px; text-align: center;">
          <h1>Welcome to Pustakverse!</h1>
        </div>
        
        <div style="padding: 20px; background-color: #f8f9fa;">
          <h2>Registration Successful</h2>
          <p>Dear ${data.firstName} ${data.lastName},</p>
          <p>Thank you for registering for Pustakverse ${planName} Membership!</p>
          
          <div style="background-color: #e3f2fd; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3>Your Registration Details:</h3>
            <p><strong>Membership ID:</strong> ${data.membershipId}</p>
            <p><strong>Plan:</strong> ${planName} Membership</p>
            <p><strong>Amount:</strong> ₹${amount}</p>
            <p><strong>Email:</strong> ${data.email}</p>
          </div>
          
          <h3>Next Steps:</h3>
          <ol>
            <li>Complete the payment using the bank details below</li>
            <li>Send payment proof to <strong>${CONFIG.PAYMENT_EMAIL}</strong> with your Membership ID</li>
            <li>Your account will be activated within 24-48 hours</li>
            <li>You'll receive login credentials via email once payment is confirmed</li>
          </ol>
          
          <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3>Payment Details:</h3>
            <p><strong>Bank Name:</strong> ${CONFIG.BANK_DETAILS.bank}</p>
            <p><strong>Account Number:</strong> ${CONFIG.BANK_DETAILS.account}</p>
            <p><strong>IFSC Code:</strong> ${CONFIG.BANK_DETAILS.ifsc}</p>
            <p><strong>Account Holder:</strong> ${CONFIG.BANK_DETAILS.accountHolder}</p>
            <p><strong>Amount to Pay:</strong> ₹${amount}</p>
          </div>
          
          <p>If you have any questions, please contact us at <strong>${CONFIG.ADMIN_EMAIL}</strong></p>
          
          <p>Best regards,<br>
          Pustakverse Team</p>
        </div>
        
        <div style="background-color: #6c757d; color: white; padding: 10px; text-align: center; font-size: 12px;">
          <p>&copy; 2024 Pustakverse. All rights reserved.</p>
        </div>
      </div>
    `;
    
    GmailApp.sendEmail(data.email, subject, '', { htmlBody: htmlBody });
    console.log('Confirmation email sent to:', data.email);
  } catch (error) {
    console.error('Error sending confirmation email:', error);
  }
}

/**
 * Send notification to admin about new registration
 */
function sendAdminNotification(data) {
  try {
    const subject = `New Membership Registration - ${data.membershipId}`;
    const amount = data.membershipPlan === 'premium' ? '999' : '499';
    
    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>New Membership Registration</h2>
        <p><strong>Membership ID:</strong> ${data.membershipId}</p>
        <p><strong>Name:</strong> ${data.firstName} ${data.lastName}</p>
        <p><strong>Email:</strong> ${data.email}</p>
        <p><strong>Phone:</strong> ${data.phone}</p>
        <p><strong>Plan:</strong> ${data.membershipPlan} (₹${amount})</p>
        <p><strong>Address:</strong> ${data.address}, ${data.city}, ${data.state} - ${data.pincode}</p>
        <p><strong>Categories:</strong> ${data.categories}</p>
        <p><strong>Registration Time:</strong> ${data.timestamp}</p>
        
        <p>Please monitor for payment confirmation.</p>
      </div>
    `;
    
    GmailApp.sendEmail(CONFIG.ADMIN_EMAIL, subject, '', { htmlBody: htmlBody });
    console.log('Admin notification sent');
  } catch (error) {
    console.error('Error sending admin notification:', error);
  }
}

/**
 * Function to approve payment and send credentials
 * This should be called manually or triggered when payment is confirmed
 */
function approvePaymentAndSendCredentials(membershipId) {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.SHEET_ID).getSheetByName(CONFIG.SHEET_NAME);
    const data = sheet.getDataRange().getValues();
    
    // Find the membership record
    let rowIndex = -1;
    let memberData = null;
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][1] === membershipId) { // Column B contains Membership ID
        rowIndex = i + 1; // +1 because getRange is 1-indexed
        memberData = data[i];
        break;
      }
    }
    
    if (rowIndex === -1) {
      throw new Error('Membership ID not found');
    }
    
    // Generate credentials
    const username = generateUsername(memberData[2], memberData[3]); // firstName, lastName
    const password = generatePassword();
    
    // Update sheet with payment approval and credentials
    sheet.getRange(rowIndex, 13).setValue('Active'); // Status
    sheet.getRange(rowIndex, 14).setValue('Paid'); // Payment Status
    sheet.getRange(rowIndex, 15).setValue(new Date().toISOString()); // Payment Date
    sheet.getRange(rowIndex, 16).setValue(username); // Username
    sheet.getRange(rowIndex, 17).setValue(password); // Password
    sheet.getRange(rowIndex, 18).setValue('Payment approved and credentials sent'); // Notes
    
    // Send credentials email
    sendCredentialsEmail(memberData, username, password);
    
    console.log('Payment approved and credentials sent for:', membershipId);
    return { success: true, username: username };
  } catch (error) {
    console.error('Error approving payment:', error);
    return { success: false, error: error.toString() };
  }
}

/**
 * Generate username from name
 */
function generateUsername(firstName, lastName) {
  const base = (firstName.toLowerCase() + lastName.toLowerCase()).replace(/[^a-z]/g, '');
  const suffix = Math.floor(Math.random() * 1000);
  return base + suffix;
}

/**
 * Generate secure password
 */
function generatePassword() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
  let password = '';
  for (let i = 0; i < 12; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

/**
 * Send credentials email to approved member
 */
function sendCredentialsEmail(memberData, username, password) {
  try {
    const [timestamp, membershipId, firstName, lastName, email, phone, address, city, state, pincode, plan] = memberData;
    const planName = plan === 'premium' ? 'Premium' : 'Basic';
    
    const subject = `Your Pustakverse ${planName} Membership is Active!`;
    
    const htmlBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background-color: #10b981; color: white; padding: 20px; text-align: center;">
          <h1>🎉 Welcome to Pustakverse ${planName}!</h1>
        </div>
        
        <div style="padding: 20px; background-color: #f8f9fa;">
          <h2>Your Membership is Now Active!</h2>
          <p>Dear ${firstName} ${lastName},</p>
          <p>Congratulations! Your payment has been confirmed and your Pustakverse ${planName} membership is now active.</p>
          
          <div style="background-color: #d1ecf1; padding: 15px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #17a2b8;">
            <h3>Your Login Credentials:</h3>
            <p><strong>Username:</strong> ${username}</p>
            <p><strong>Password:</strong> ${password}</p>
            <p><strong>Membership ID:</strong> ${membershipId}</p>
          </div>
          
          <div style="background-color: #fff3cd; padding: 15px; border-radius: 5px; margin: 20px 0;">
            <h3>Important Security Notes:</h3>
            <ul>
              <li>Please keep your credentials secure and do not share them</li>
              <li>We recommend changing your password after first login</li>
              <li>If you forget your password, contact us at ${CONFIG.ADMIN_EMAIL}</li>
            </ul>
          </div>
          
          <h3>Your ${planName} Benefits:</h3>
          ${plan === 'premium' ? `
          <ul>
            <li>25% extra discount on all books</li>
            <li>Free shipping on all orders</li>
            <li>Exclusive access to limited editions</li>
            <li>Monthly book club access</li>
            <li>Birthday special offers</li>
          </ul>
          ` : `
          <ul>
            <li>15% extra discount on all books</li>
            <li>Free shipping on orders above ₹299</li>
            <li>Monthly newsletter with book recommendations</li>
            <li>Priority customer support</li>
          </ul>
          `}
          
          <div style="text-align: center; margin: 30px 0;">
            <a href="https://www.theaadi.org/Loginpage.html" 
               style="background-color: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; font-weight: bold;">
              Login to Your Account
            </a>
          </div>
          
          <p>Thank you for choosing Pustakverse. Happy reading!</p>
          
          <p>Best regards,<br>
          Pustakverse Team</p>
        </div>
        
        <div style="background-color: #6c757d; color: white; padding: 10px; text-align: center; font-size: 12px;">
          <p>&copy; 2024 Pustakverse. All rights reserved.</p>
          <p>Need help? Contact us at ${CONFIG.ADMIN_EMAIL}</p>
        </div>
      </div>
    `;
    
    GmailApp.sendEmail(email, subject, '', { htmlBody: htmlBody });
    console.log('Credentials email sent to:', email);
  } catch (error) {
    console.error('Error sending credentials email:', error);
  }
}

/**
 * Bulk approve payments (for admin use)
 * Pass an array of membership IDs
 */
function bulkApprovePayments(membershipIds) {
  const results = [];
  for (const id of membershipIds) {
    try {
      const result = approvePaymentAndSendCredentials(id);
      results.push({ membershipId: id, ...result });
    } catch (error) {
      results.push({ membershipId: id, success: false, error: error.toString() });
    }
  }
  return results;
}

/**
 * Get pending memberships (for admin dashboard)
 */
function getPendingMemberships() {
  try {
    const sheet = SpreadsheetApp.openById(CONFIG.SHEET_ID).getSheetByName(CONFIG.SHEET_NAME);
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const pendingMembers = [];
    
    for (let i = 1; i < data.length; i++) {
      if (data[i][12] === 'Pending Payment') { // Status column
        const member = {};
        headers.forEach((header, index) => {
          member[header] = data[i][index];
        });
        pendingMembers.push(member);
      }
    }
    
    return pendingMembers;
  } catch (error) {
    console.error('Error getting pending memberships:', error);
    return [];
  }
}

/**
 * Setup function to create necessary sheets and configure the script
 * Run this once after setting up the script
 */
function setupMembershipSystem() {
  try {
    const spreadsheet = SpreadsheetApp.openById(CONFIG.SHEET_ID);
    
    // Create main membership sheet if it doesn't exist
    let membershipSheet = spreadsheet.getSheetByName(CONFIG.SHEET_NAME);
    if (!membershipSheet) {
      membershipSheet = spreadsheet.insertSheet(CONFIG.SHEET_NAME);
      const headers = [
        'Timestamp', 'Membership ID', 'First Name', 'Last Name', 'Email', 'Phone', 
        'Address', 'City', 'State', 'Pincode', 'Membership Plan', 'Categories', 
        'Status', 'Payment Status', 'Payment Date', 'Username', 'Password', 'Notes'
      ];
      membershipSheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      membershipSheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
      membershipSheet.setFrozenRows(1);
    }
    
    console.log('Membership system setup completed successfully!');
    return { success: true, message: 'Setup completed successfully' };
  } catch (error) {
    console.error('Error setting up membership system:', error);
    return { success: false, error: error.toString() };
  }
}