// Wix Backend Code for Doctor Membership System
// This code should be placed in your Wix site's backend folder

import { wixData } from 'wix-data';
import { triggeredEmails } from 'wix-crm-backend';
import wixSecretsBackend from 'wix-secrets-backend';

// Database Collection Names
const COLLECTIONS = {
    DOCTOR_APPLICATIONS: 'DoctorApplications',
    MEMBERSHIP_SETTINGS: 'MembershipSettings',
    EMAIL_TEMPLATES: 'EmailTemplates'
};

// Application Status Constants
const STATUS = {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected'
};

const PAYMENT_STATUS = {
    UNPAID: 'unpaid',
    PAID: 'paid',
    REFUNDED: 'refunded'
};

/**
 * Submit a new doctor membership application
 * @param {Object} applicationData - The application form data
 * @returns {Promise<Object>} - The created application record
 */
export async function submitDoctorApplication(applicationData) {
    try {
        // Generate unique application ID
        const applicationId = await generateApplicationId();
        
        // Prepare application record
        const applicationRecord = {
            applicationId: applicationId,
            firstName: applicationData.firstName,
            lastName: applicationData.lastName,
            email: applicationData.email,
            phone: applicationData.phone,
            dateOfBirth: applicationData.dateOfBirth,
            licenseNumber: applicationData.licenseNumber,
            specialization: applicationData.specialization,
            experience: applicationData.experience,
            workplace: applicationData.workplace,
            degree: applicationData.degree,
            status: STATUS.PENDING,
            paymentStatus: PAYMENT_STATUS.UNPAID,
            membershipId: '', // Will be generated after payment
            submittedAt: new Date(),
            approvedAt: null,
            paidAt: null,
            documents: applicationData.documents || []
        };
        
        // Save to database
        const result = await wixData.save(COLLECTIONS.DOCTOR_APPLICATIONS, applicationRecord);
        
        // Send confirmation email to applicant
        await sendApplicationConfirmationEmail(result);
        
        // Notify admin about new application
        await notifyAdminNewApplication(result);
        
        return {
            success: true,
            applicationId: applicationId,
            message: 'Application submitted successfully'
        };
        
    } catch (error) {
        console.error('Error submitting application:', error);
        throw new Error('Failed to submit application');
    }
}

/**
 * Approve a doctor application
 * @param {string} applicationId - The application ID to approve
 * @param {string} adminId - ID of the admin performing the action
 * @returns {Promise<Object>} - Updated application record
 */
export async function approveApplication(applicationId, adminId) {
    try {
        // Get the application
        const application = await wixData.query(COLLECTIONS.DOCTOR_APPLICATIONS)
            .eq('applicationId', applicationId)
            .find();
            
        if (application.items.length === 0) {
            throw new Error('Application not found');
        }
        
        const app = application.items[0];
        
        // Update application status
        const updatedApp = {
            ...app,
            status: STATUS.APPROVED,
            approvedAt: new Date(),
            approvedBy: adminId
        };
        
        await wixData.update(COLLECTIONS.DOCTOR_APPLICATIONS, updatedApp);
        
        // Send approval email
        await sendApprovalEmail(updatedApp);
        
        return {
            success: true,
            message: 'Application approved successfully'
        };
        
    } catch (error) {
        console.error('Error approving application:', error);
        throw error;
    }
}

/**
 * Mark payment as received and generate membership
 * @param {string} applicationId - The application ID
 * @param {string} paymentReference - Payment reference/transaction ID
 * @param {string} adminId - ID of the admin performing the action
 * @returns {Promise<Object>} - Updated application with membership details
 */
export async function markPaymentReceived(applicationId, paymentReference, adminId) {
    try {
        // Get the application
        const application = await wixData.query(COLLECTIONS.DOCTOR_APPLICATIONS)
            .eq('applicationId', applicationId)
            .find();
            
        if (application.items.length === 0) {
            throw new Error('Application not found');
        }
        
        const app = application.items[0];
        
        // Verify application is approved
        if (app.status !== STATUS.APPROVED) {
            throw new Error('Application must be approved before payment can be processed');
        }
        
        // Generate membership ID
        const membershipId = await generateMembershipId();
        
        // Update application with payment info and membership
        const updatedApp = {
            ...app,
            paymentStatus: PAYMENT_STATUS.PAID,
            paidAt: new Date(),
            paymentReference: paymentReference,
            membershipId: membershipId,
            processedBy: adminId
        };
        
        await wixData.update(COLLECTIONS.DOCTOR_APPLICATIONS, updatedApp);
        
        // Check if both conditions are met (approved AND paid)
        if (updatedApp.status === STATUS.APPROVED && updatedApp.paymentStatus === PAYMENT_STATUS.PAID) {
            // Generate and send membership credentials
            await generateAndSendCredentials(updatedApp);
        }
        
        return {
            success: true,
            membershipId: membershipId,
            message: 'Payment processed and membership activated'
        };
        
    } catch (error) {
        console.error('Error processing payment:', error);
        throw error;
    }
}

/**
 * Get all applications with filtering options
 * @param {Object} filters - Filter criteria
 * @returns {Promise<Array>} - Array of applications
 */
export async function getApplications(filters = {}) {
    try {
        let query = wixData.query(COLLECTIONS.DOCTOR_APPLICATIONS);
        
        // Apply filters
        if (filters.status) {
            query = query.eq('status', filters.status);
        }
        
        if (filters.paymentStatus) {
            query = query.eq('paymentStatus', filters.paymentStatus);
        }
        
        if (filters.specialization) {
            query = query.eq('specialization', filters.specialization);
        }
        
        // Sort by submission date (newest first)
        query = query.descending('submittedAt');
        
        const results = await query.find();
        return results.items;
        
    } catch (error) {
        console.error('Error fetching applications:', error);
        throw error;
    }
}

/**
 * Get application statistics
 * @returns {Promise<Object>} - Statistics object
 */
export async function getApplicationStats() {
    try {
        const [pending, approved, paymentPending, activeMembers] = await Promise.all([
            wixData.query(COLLECTIONS.DOCTOR_APPLICATIONS).eq('status', STATUS.PENDING).count(),
            wixData.query(COLLECTIONS.DOCTOR_APPLICATIONS).eq('status', STATUS.APPROVED).count(),
            wixData.query(COLLECTIONS.DOCTOR_APPLICATIONS)
                .eq('status', STATUS.APPROVED)
                .eq('paymentStatus', PAYMENT_STATUS.UNPAID)
                .count(),
            wixData.query(COLLECTIONS.DOCTOR_APPLICATIONS)
                .eq('status', STATUS.APPROVED)
                .eq('paymentStatus', PAYMENT_STATUS.PAID)
                .count()
        ]);
        
        return {
            pending,
            approved,
            paymentPending,
            activeMembers,
            total: pending + approved
        };
        
    } catch (error) {
        console.error('Error fetching stats:', error);
        throw error;
    }
}

/**
 * Generate unique application ID
 * @returns {Promise<string>} - Unique application ID
 */
async function generateApplicationId() {
    const year = new Date().getFullYear();
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0');
    return `APP-${year}-${random}-${timestamp.toString().slice(-4)}`;
}

/**
 * Generate unique membership ID
 * @returns {Promise<string>} - Unique membership ID
 */
async function generateMembershipId() {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `MEM-${year}-${random}`;
}

/**
 * Generate temporary password for new member
 * @returns {string} - Temporary password
 */
function generateTemporaryPassword() {
    const length = 12;
    const charset = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*";
    let password = "";
    for (let i = 0; i < length; i++) {
        password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return password;
}

/**
 * Send application confirmation email
 * @param {Object} application - Application record
 */
async function sendApplicationConfirmationEmail(application) {
    try {
        const emailData = {
            to: application.email,
            variables: {
                firstName: application.firstName,
                lastName: application.lastName,
                applicationId: application.applicationId,
                submittedDate: application.submittedAt.toLocaleDateString()
            }
        };
        
        await triggeredEmails.emailMember('application-confirmation', application.email, emailData.variables);
        
    } catch (error) {
        console.error('Error sending confirmation email:', error);
    }
}

/**
 * Send approval notification email
 * @param {Object} application - Application record
 */
async function sendApprovalEmail(application) {
    try {
        const emailData = {
            to: application.email,
            variables: {
                firstName: application.firstName,
                lastName: application.lastName,
                applicationId: application.applicationId,
                approvalDate: application.approvedAt.toLocaleDateString()
            }
        };
        
        await triggeredEmails.emailMember('application-approved', application.email, emailData.variables);
        
    } catch (error) {
        console.error('Error sending approval email:', error);
    }
}

/**
 * Generate and send membership credentials
 * @param {Object} application - Application record
 */
async function generateAndSendCredentials(application) {
    try {
        // Generate temporary password
        const temporaryPassword = generateTemporaryPassword();
        
        // Create member account (this would integrate with Wix Members)
        // For demo purposes, we'll just send the credentials
        
        const emailData = {
            to: application.email,
            variables: {
                firstName: application.firstName,
                lastName: application.lastName,
                membershipId: application.membershipId,
                username: application.email,
                temporaryPassword: temporaryPassword,
                loginUrl: 'https://yoursite.wixsite.com/member-login'
            }
        };
        
        await triggeredEmails.emailMember('membership-credentials', application.email, emailData.variables);
        
        // Log credential generation for audit trail
        console.log(`Credentials generated for member: ${application.membershipId}`);
        
    } catch (error) {
        console.error('Error generating credentials:', error);
    }
}

/**
 * Notify admin about new application
 * @param {Object} application - Application record
 */
async function notifyAdminNewApplication(application) {
    try {
        const adminEmail = await wixSecretsBackend.getSecret('ADMIN_EMAIL');
        
        const emailData = {
            variables: {
                applicantName: `${application.firstName} ${application.lastName}`,
                applicationId: application.applicationId,
                specialization: application.specialization,
                submittedDate: application.submittedAt.toLocaleDateString(),
                dashboardUrl: 'https://yoursite.wixsite.com/admin-dashboard'
            }
        };
        
        await triggeredEmails.emailMember('new-application-admin', adminEmail, emailData.variables);
        
    } catch (error) {
        console.error('Error notifying admin:', error);
    }
}

/**
 * Webhook handler for payment notifications
 * This would be called by your payment processor
 * @param {Object} paymentData - Payment notification data
 */
export async function handlePaymentWebhook(paymentData) {
    try {
        const { applicationId, paymentReference, status, amount } = paymentData;
        
        if (status === 'completed') {
            await markPaymentReceived(applicationId, paymentReference, 'system');
        }
        
        return { success: true };
        
    } catch (error) {
        console.error('Error handling payment webhook:', error);
        throw error;
    }
}

/**
 * Scheduled function to check for applications that need follow-up
 * This can be set up as a Wix scheduled job
 */
export async function checkPendingApplications() {
    try {
        const threeDaysAgo = new Date();
        threeDaysAgo.setDate(threeDaysAgo.getDate() - 3);
        
        // Find applications pending for more than 3 days
        const pendingApplications = await wixData.query(COLLECTIONS.DOCTOR_APPLICATIONS)
            .eq('status', STATUS.PENDING)
            .lt('submittedAt', threeDaysAgo)
            .find();
        
        // Send reminder emails to admin
        if (pendingApplications.items.length > 0) {
            const adminEmail = await wixSecretsBackend.getSecret('ADMIN_EMAIL');
            
            const emailData = {
                variables: {
                    count: pendingApplications.items.length,
                    applications: pendingApplications.items.map(app => ({
                        id: app.applicationId,
                        name: `${app.firstName} ${app.lastName}`,
                        submittedDate: app.submittedAt.toLocaleDateString()
                    }))
                }
            };
            
            await triggeredEmails.emailMember('pending-applications-reminder', adminEmail, emailData.variables);
        }
        
    } catch (error) {
        console.error('Error checking pending applications:', error);
    }
}

// Export all functions for use in pages
export {
    STATUS,
    PAYMENT_STATUS,
    COLLECTIONS
};