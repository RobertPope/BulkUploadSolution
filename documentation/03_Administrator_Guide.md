# Administrator Implementation Guide

## Table of Contents

- [Prerequisites](#prerequisites)
- [Pre-Installation Checklist](#pre-installation-checklist)
- [Installation Steps](#installation-steps)
- [Post-Installation Configuration](#post-installation-configuration)
- [Testing the Solution](#testing-the-solution)
- [Troubleshooting](#troubleshooting)
- [User Training](#user-training)

## Prerequisites

### System Requirements

**Salesforce Edition**:
- Enterprise Edition or higher
- Lightning Experience enabled

**Required Packages**:

1. **ConvertCSVToRecords Package** (Unofficial Salesforce)
   - Version: 1.6 or higher
   - Package ID: `033te00000lOmqb`
   - Namespace: `namespace0`
   - Publisher: Unofficial
   - **Author**: Narender Singh
   - **Documentation**: https://unofficialsf.com/narender-singh-brings-csv-imports-to-flow/
   - **Installation Link**: Use package ID `033te00000lOmqb` via Setup → Installed Packages → Install a Package

2. **Fonteva OrderApi Package** (or similar Event Management)
   - Required objects:
     - `OrderApi__Sales_Order__c`
     - `OrderApi__Sales_Order_Line__c`
   - Required functionality:
     - Order posting capability
     - Attendee auto-creation on order posting

**Required Objects** (must exist in your org):
- Account (Standard)
- Contact (Standard)
- Event or Training object (custom)
- Attendee object (custom, typically from Fonteva)

### User Permissions Required

**For Implementation Team**:
- System Administrator or equivalent
- Modify All Data
- Customize Application
- Manage Flows

**For End Users**:
- Read/Create on Bulk_Import__c
- Read/Create on Bulk_Import_Line__c
- Read on Contact, Account
- Access to CSV File Upload flow
- **Fonteva Package License** (required to create Sales Orders)

## Pre-Installation Checklist

Before deploying the solution, ensure:

- [ ] ConvertCSVToRecords package is installed
- [ ] Fonteva (or equivalent) package is installed and configured
- [ ] Event/Training object exists with required fields
- [ ] Attendee object exists
- [ ] Sales Order and Sales Order Line objects are accessible
- [ ] Email deliverability is configured
- [ ] Test organization/account exists
- [ ] Test event exists with available capacity
- [ ] Approval process users are identified

## Installation Steps

### Step 1: Install ConvertCSVToRecords Package

1. Navigate to **Setup** → **Installed Packages**
2. Click **Install a Package**
3. Enter Package ID: `033te00000lOmqb`
4. Click **Continue**
5. Select **Install for All Users**
6. Click **Install**
7. Grant access to Apex classes when prompted
8. Wait for installation to complete

**Verification**:
- Navigate to Setup → Installed Packages
- Confirm "ConvertCSVToRecords" appears with version 1.6
- Check Apex Classes for `ConvertCSVToRecords` and `ConvertCSVToRecordsTest`

### Step 2: Deploy Custom Objects

Using your preferred deployment method (Change Sets, VS Code, Workbench):

1. **Deploy Bulk_Import__c Object**
   ```
   force-app/main/default/objects/Bulk_Import__c/
   ├── Bulk_Import__c.object-meta.xml
   ├── fields/ (all field definitions)
   ├── listViews/
   └── compactLayouts/
   ```

2. **Deploy Bulk_Import_Line__c Object**
   ```
   force-app/main/default/objects/Bulk_Import_Line__c/
   ├── Bulk_Import_Line__c.object-meta.xml
   └── fields/ (all field definitions)
   ```

3. **Run Deployment Command** (if using Salesforce CLI):
   ```bash
   sf project deploy start --metadata CustomObject:Bulk_Import__c,CustomObject:Bulk_Import_Line__c
   ```

**Verification**:
- Navigate to Setup → Object Manager
- Confirm both objects appear
- Open each object and verify all fields deployed
- Check Master-Detail relationship on Bulk_Import_Line__c

### Step 3: Deploy Flows

Deploy all four flows:

1. **CSV_File_Upload.flow-meta.xml**
2. **Bulk_Import_Stage_Management.flow-meta.xml**
3. **Bulk_Import_Line_Update_with_Contact_Record.flow-meta.xml**
4. **Bulk_Import_Line_Order_Generations.flow-meta.xml**

**Deployment Command**:
```bash
sf project deploy start --metadata Flow
```

**Verification**:
- Navigate to Setup → Flows
- Confirm all four flows are present
- Check that all flows show Status = "Active"
- Click into each flow to verify no errors

### Step 4: Deploy Lightning Web Component

Deploy the `olcBulkImporter` component:

```bash
sf project deploy start --metadata LightningComponentBundle:olcBulkImporter
```

**Verification**:
- Navigate to Setup → Lightning Components
- Search for "olcBulkImporter"
- Confirm component appears with files: .html, .js, .js-meta.xml

### Step 5: Deploy Quick Actions

Deploy all Quick Actions on Bulk_Import__c:

```bash
sf project deploy start --metadata QuickAction:Bulk_Import__c.*
```

**Quick Actions to Verify**:
- Template
- Submit_for_Approval
- Create_Orders
- Post_All_Sales_Orders
- Cancel

**Verification**:
- Navigate to Setup → Object Manager → Bulk_Import__c → Buttons, Links, and Actions
- Confirm all five quick actions appear

### Step 6: Deploy Page Layout

Deploy the Bulk Import page layout:

```bash
sf project deploy start --metadata Layout:Bulk_Import__c-Bulk_Import_Layout
```

**Verification**:
- Navigate to Setup → Object Manager → Bulk_Import__c → Page Layouts
- Open "Bulk Import Layout"
- Verify all sections and fields are present
- Check that related lists appear at bottom

### Step 7: Deploy Email Templates and Workflow Alerts

**Email templates and workflow alerts are included in the deployment package:**

```bash
force-app/main/default/email/Bulk_Import_Notifications/
├── Bulk_Import_Notifications-meta.xml (folder definition)
├── X01_Submitted_Bulk_Import_Registration.email
├── X01_Submitted_Bulk_Import_Registration.email-meta.xml
├── X02_Completed_Bulk_Import_Registration.email
├── X02_Completed_Bulk_Import_Registration.email-meta.xml
├── X03_Cancelled_Bulk_Import.email
└── X03_Cancelled_Bulk_Import.email-meta.xml

force-app/main/default/workflows/
└── Bulk_Import__c.workflow-meta.xml (contains all 3 email alerts)
```

**Deploy using your preferred method:**

**Option A: Salesforce CLI**
```bash
sf project deploy start --metadata EmailTemplate,Workflow --target-org YourOrgAlias
```

**Option B: Via Change Set**
1. Navigate to Setup → Outbound Change Sets
2. Create new change set
3. Add Components:
   - Email Folder: "Bulk Import Notifications"
   - Email Templates: All 3 templates
   - Workflow: "Bulk_Import__c"
4. Upload and deploy to target org

**Verification**:
- Navigate to Setup → Email Templates
- Confirm folder "Bulk Import Notifications" exists with 3 templates
- Navigate to Setup → Workflow Actions → Email Alerts
- Confirm 3 email alerts exist on Bulk_Import__c object:
  - X01_Submitted_Bulk_Import_Registration
  - X02_Completed_Bulk_Import_Registration
  - X03_Cancelled_Bulk_Import

**Customization** (Optional):
- Edit email template content to match your org's branding
- Add additional recipients to email alerts
- Modify sender address to use organization-wide email address

### Step 8: Verify Flow Email Alert References

The flows are pre-configured to reference the deployed email alerts. Verify:

1. Open **Bulk_Import_Stage_Management** flow
2. Check each Email Alert action is properly linked:
   - Action "01 Submitted Bulk Import Registration" → uses X01_Submitted_Bulk_Import_Registration
   - Action "02 Completed Bulk Import Registration" → uses X02_Completed_Bulk_Import_Registration
   - Action "03 Cancelled: Bulk Import" → uses X03_Cancelled_Bulk_Import
3. If any alerts show errors, re-select the alert from the dropdown
4. Save and ensure flow is Active

## Post-Installation Configuration

### Configure Picklist Values

#### Bulk_Import__c.Stage__c Picklist

Ensure the following values exist (in order):

1. Ready for Import
2. Import Successful
3. Submitted for Approval
4. Approved
5. Create Orders
6. Orders Created
7. Posting Orders
8. Posted
9. Completed
10. Cancelled

#### Bulk_Import__c.Order_Type__c Picklist

Configure based on your Fonteva Posting Entities:
- Invoice
- Receipt
- (Add others as needed)

#### Bulk_Import_Line__c Picklists

Configure Industry_Type__c, Job_Function__c, and Job_Role__c to match your Contact object picklist values:

1. Navigate to **Setup** → **Object Manager** → **Contact**
2. Find fields: `FS_Industry_Type__c`, `FS_Job_Function__c`, `FS_Job_Role__c`
3. Copy picklist values
4. Navigate to **Bulk_Import_Line__c** object
5. Update matching picklist fields with same values

### Configure Field Mappings

#### Update Formula Fields

If your Event object has different field names:

1. **Event_Name__c** on Bulk_Import__c
   - Update formula to reference your event name field
   
2. **Event_Start_Date__c** on Bulk_Import__c
   - Update formula to reference your event date field

### Set Up Permissions

#### Create Permission Set: Bulk Import User

1. Navigate to **Setup** → **Permission Sets**
2. Click **New**
3. Label: "Bulk Import User"
4. Click **Save**

5. **Object Settings**:
   - Bulk_Import__c: Read, Create, Edit
   - Bulk_Import_Line__c: Read, Create, Edit (via parent)
   - Contact: Read
   - Account: Read

6. **Flow Access**:
   - Enable: CSV_File_Upload

7. **Assign Users**:
   - Click **Manage Assignments**
   - Add users who will perform bulk imports

#### Create Permission Set: Bulk Import Administrator

1. Navigate to **Setup** → **Permission Sets**
2. Click **New**
3. Label: "Bulk Import Administrator"

4. **Object Settings**:
   - Bulk_Import__c: Full Access (CRUDLS + Modify All)
   - Bulk_Import_Line__c: Full Access
   - Sales Orders: Read, Edit (for posting)

5. **Assign Users**:
   - Add administrators who will approve and post orders

### Configure App Navigation

#### Option 1: Add to Existing App

1. Navigate to **Setup** → **App Manager**
2. Edit your existing Lightning App
3. Add **Navigation Items**:
   - Bulk Imports (List View)
   - CSV File Upload (Flow)
4. Click **Save**

#### Option 2: Create Custom App

1. Navigate to **Setup** → **App Manager**
2. Click **New Lightning App**
3. App Name: "Bulk Import Management"
4. Add **Navigation Items**:
   - Home
   - Bulk Imports
   - CSV File Upload
   - Contacts
   - Accounts
   - Sales Orders
5. Set App Options and Save
6. Assign profiles

### Configure List Views

Create helpful list views for Bulk_Import__c:

1. **Active Imports**
   - Filter: Stage NOT EQUAL TO Completed, Cancelled
   - Columns: Name, Organization, Event Name, Stage, Bulk Import Lines, Created Date

2. **Pending Approval**
   - Filter: Stage EQUALS Submitted for Approval
   - Columns: Name, Organization, Event Name, Deadline, Bulk Import Lines, Submitted By

3. **Completed This Month**
   - Filter: Stage EQUALS Completed, Created Date = THIS_MONTH
   - Columns: Name, Organization, Event Name, Successful Imports, Completion Date

### Add Quick Actions to Page Layout

1. Navigate to **Setup** → **Object Manager** → **Bulk_Import__c** → **Page Layouts**
2. Edit "Bulk Import Layout"
3. Click **Mobile & Lightning Actions**
4. Remove default actions
5. Add custom actions in order:
   - Template
   - Edit
   - Submit_for_Approval
   - Create_Orders
   - Post_All_Sales_Orders
   - Cancel
6. Click **Save**

### Configure Tab Settings

1. Navigate to **Setup** → **Tabs**
2. Create new Custom Object Tab for Bulk_Import__c:
   - Object: Bulk_Import__c
   - Tab Style: Choose an icon
   - Visibility: Default On

## Testing the Solution

### Test 1: Template Generation

1. Create a test Bulk_Import__c record:
   - Organization: Test Account
   - Event: Test Event
   - Ticket Type: Test Ticket
   - Order Type: Invoice
   - Deadline: Future date

2. Click **Template** button
3. Verify CSV downloads with record ID in first column
4. Open CSV and verify headers match expected format

**Expected Result**: CSV file downloads with 10 empty rows and proper headers.

### Test 2: CSV Upload and Contact Creation

1. Fill out downloaded CSV with test data:
   ```csv
   Bulk_Import,First_Name,Last_Name,Title,Email,Industry_Type,Job_Role,Job_Function
   a0Q5e00000ABC123,John,Doe,Manager,john.doe@test.com,Technology,Manager,IT
   a0Q5e00000ABC123,Jane,Smith,Director,jane.smith@test.com,Finance,Director,Finance
   ```

2. Navigate to **CSV File Upload** flow
3. Upload the completed CSV
4. Click **Submit**

**Expected Results**:
- 2 Bulk_Import_Line__c records created
- Contacts created or matched for both records
- Bulk_Import__c.Stage updates to "Import Successful"
- Bulk_Import_Lines__c count = 2

### Test 3: Approval Workflow

1. On Bulk_Import__c record, click **Submit for Approval**
2. Check email for submission notification
3. Verify Stage = "Submitted for Approval"
4. Click **Create Orders** (simulating approval)
5. Verify Stage = "Create Orders"

**Expected Results**:
- Stage transitions correctly
- Email sent to record owner
- All child lines have Create_Order__c = true

### Test 4: Order Generation

1. Wait for flows to process (may take a few seconds)
2. Refresh Bulk_Import__c record
3. Check **Sales Orders** related list
4. Verify 2 Sales Orders created
5. Check each Sales Order has 1 Sales Order Line
6. Verify Bulk_Import_Line__c records have Sales_Order_Line__c populated

**Expected Results**:
- 2 Sales Orders created
- Each linked to correct Contact
- Order lines have correct ticket type
- Stage on lines = "Order Created"

### Test 5: Order Posting

1. Manually post one Sales Order (or use **Post All Sales Orders** button)
2. Verify attendee is created by Fonteva automation
3. Check Bulk_Import_Line__c for Attendee__c link
4. Verify Successful_Import__c = true

**Expected Results**:
- Sales Order status = Posted
- Attendee created and linked
- Line stage = "Completed"

### Test 6: Cancellation

1. Create new test Bulk_Import__c
2. Add test lines via CSV
3. Check **Cancel Bulk Import** checkbox
4. Save record
5. Verify Stage = "Cancelled"
6. Check for cancellation email

**Expected Results**:
- Stage updates to Cancelled
- Email sent to owner
- No orders created

## Troubleshooting

### Issue: CSV Upload Fails

**Symptom**: Error when submitting CSV File Upload flow

**Possible Causes**:
1. ConvertCSVToRecords package not installed
2. CSV headers don't match API names
3. Bulk_Import__c ID is invalid

**Solutions**:
- Verify package installation in Setup → Installed Packages
- Re-download template to get correct headers
- Ensure Bulk_Import__c record exists and ID is valid
- Check CSV file encoding (should be UTF-8)

### Issue: Contacts Not Creating

**Symptom**: Bulk_Import_Line__c records have no Contact

**Possible Causes**:
1. Flow not activated
2. Organization field on parent is empty
3. Flow error

**Solutions**:
- Navigate to Setup → Flows → Bulk_Import_Line_Update_with_Contact_Record
- Verify Status = Active
- Check Flow error emails for debugging information
- Ensure Bulk_Import__c.Organization__c is populated
- Verify Contact creation permissions

### Issue: Orders Not Generating

**Symptom**: No Sales Orders created after approval

**Possible Causes**:
1. Create_Order__c not set to true
2. Flow not activated
3. Missing Fonteva objects or fields

**Solutions**:
- Check Bulk_Import_Line__c.Create_Order__c field
- Verify Bulk_Import_Line_Order_Generations flow is active
- Check flow debug logs in Setup → Flows → Run Details
- Verify OrderApi__Sales_Order__c object is accessible
- Confirm Posting Entity values match your org

### Issue: Email Alerts Not Sending

**Symptom**: No emails received at stage transitions

**Possible Causes**:
1. Email alerts not created
2. Flow not referencing correct alerts
3. Email deliverability issues

**Solutions**:
- Navigate to Setup → Workflow Actions → Email Alerts
- Verify all three alerts exist
- Open Bulk_Import_Stage_Management flow
- Check each email alert action references correct alert
- Verify email templates exist
- Check Setup → Email Administration → Deliverability

### Issue: Attendees Not Linking

**Symptom**: Attendee__c field remains empty after posting

**Possible Causes**:
1. Attendee not created by Fonteva
2. Event field on parent is empty
3. Query in flow not finding attendee

**Solutions**:
- Verify Fonteva creates attendees when orders post
- Check Bulk_Import__c.Event__c is populated
- Manually verify attendee exists with correct Contact and Event
- Review flow debug logs

## User Training

### For End Users (Bulk Import Creators)

**Training Topics**:

1. **Creating a Bulk Import Record**
   - Selecting organization
   - Choosing event and ticket type
   - Setting deadline

2. **Downloading the Template**
   - Clicking Template button
   - Understanding CSV format

3. **Filling Out the CSV**
   - Required vs optional columns
   - Data format expectations
   - Common mistakes to avoid

4. **Uploading the CSV**
   - Navigating to CSV File Upload flow
   - Selecting file
   - Reviewing results

5. **Monitoring Progress**
   - Understanding stages
   - Checking for errors
   - When to contact administrators

**Training Materials**:
- See User Guide (04_User_Guide.md)
- Create screen recordings of each step
- Provide sample CSV files

### For Administrators (Approvers and Processors)

**Training Topics**:

1. **Reviewing Submissions**
   - Checking data quality
   - Verifying event capacity
   - Approval criteria

2. **Approving and Creating Orders**
   - Using Quick Actions
   - Understanding automation
   - Troubleshooting failures

3. **Posting Orders**
   - When to post
   - Bulk posting vs individual
   - Verifying attendees

4. **Handling Cancellations**
   - Cancellation process
   - Impact on orders
   - Communication with submitters

5. **Troubleshooting Common Issues**
   - Reading error messages
   - Using debug logs
   - When to escalate

## Maintenance and Support

### Regular Maintenance Tasks

**Weekly**:
- Review failed flows in Setup → Process Automation → Flow Run Details
- Check for stuck imports (Stage hasn't changed in 7+ days)

**Monthly**:
- Review email alert logs
- Update picklist values if needed
- Clean up cancelled/failed imports

**Quarterly**:
- Review and update documentation
- Gather user feedback
- Assess for enhancements

### Support Resources

- **Technical Documentation**: This folder
- **Salesforce Help**: [Flow Troubleshooting](https://help.salesforce.com)
- **Package Documentation**: ConvertCSVToRecords documentation
- **Internal Contacts**: List your org's administrators here

---

## Appendix: Deployment Checklist

Use this checklist to track your implementation:

### Pre-Deployment
- [ ] ConvertCSVToRecords package installed
- [ ] Fonteva package configured
- [ ] Prerequisites verified
- [ ] Backup created

### Deployment
- [ ] Bulk_Import__c object deployed
- [ ] Bulk_Import_Line__c object deployed
- [ ] All four flows deployed and activated
- [ ] olcBulkImporter LWC deployed
- [ ] Quick actions deployed
- [ ] Page layout deployed
- [ ] Email alerts created

### Configuration
- [ ] Picklist values configured
- [ ] Formula fields updated
- [ ] Permission sets created
- [ ] Users assigned permissions
- [ ] App navigation configured
- [ ] List views created
- [ ] Quick actions added to layout
- [ ] Tab created

### Testing
- [ ] Template generation tested
- [ ] CSV upload tested
- [ ] Contact creation tested
- [ ] Approval workflow tested
- [ ] Order generation tested
- [ ] Order posting tested
- [ ] Cancellation tested
- [ ] Email alerts tested

### Training and Documentation
- [ ] User guide distributed
- [ ] End user training completed
- [ ] Administrator training completed
- [ ] Support process established

### Go-Live
- [ ] Production deployment completed
- [ ] Users notified
- [ ] Monitoring in place
- [ ] Support team ready

---

**Document Version:** 1.0  
**Last Updated:** November 10, 2025  
**Next Review Date:** February 10, 2026
