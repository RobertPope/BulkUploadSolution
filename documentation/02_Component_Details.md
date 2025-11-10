# Component Details

## Table of Contents

- [Custom Objects](#custom-objects)
- [Flows](#flows)
- [Lightning Web Components](#lightning-web-components)
- [Quick Actions](#quick-actions)
- [Email Alerts](#email-alerts)
- [Page Layouts](#page-layouts)

## Custom Objects

### Bulk_Import__c

**Label**: Bulk Import  
**API Name**: `Bulk_Import__c`  
**Record Name**: Auto-numbered (e.g., BI-00000142)

#### Field Definitions

| Field Label | API Name | Type | Description | Required |
|------------|----------|------|-------------|----------|
| Organization | `Organization__c` | Lookup(Account) | The organization/account requesting the bulk import | Yes |
| Event | `Event__c` | Lookup | The event for registrations | No |
| Event Name | `Event_Name__c` | Formula/Text | Display name of the event | N/A |
| Event Start Date | `Event_Start_Date__c` | Formula/Date | Start date from event | N/A |
| Institute Offering | `Institute_Offering__c` | Text/Picklist | Training or institute offering | No |
| Ticket Type | `Ticket_Type__c` | Text/Picklist | Type of registration ticket | Yes |
| Pass | `Pass__c` | Lookup | Workshop pass product | No |
| Order Type | `Order_Type__c` | Picklist | Order posting type (Invoice/Receipt) | Yes |
| Source Code | `Source_Code__c` | Text | Marketing source code | No |
| Price Override | `Price_Override__c` | Currency | Optional price override | No |
| Override Sale Price | `Override_Sale_Price__c` | Checkbox | Enable price override | No |
| Deadline for Bulk Import | `Deadline_for_Bulk_Import__c` | Date | Import deadline | Yes |
| Stage | `Stage__c` | Picklist | Current workflow stage | Auto |
| Additional Information | `Additional_Information__c` | Long Text | Notes and additional details | No |
| Bulk Import Lines | `Bulk_Import_Lines__c` | Roll-up Summary (COUNT) | Number of child lines | Auto |
| Successful Imports | `Successful_Imports__c` | Roll-up Summary (COUNT) | Number completed successfully | Auto |
| # of Sales Order Lines | `of_Sales_Order_Lines__c` | Roll-up Summary (COUNT) | Sales order lines created | Auto |
| Event Registration Remaining | `Event_Registration_Remaining__c` | Number | Calculated available slots | Auto |
| Workshop Passes Remaining | `Workshop_Passes_Remaining__c` | Number | Available workshop passes | Auto |
| Is Submitted for Approval | `Is_Submitted_for_Approval__c` | Checkbox | Approval submission flag | No |
| Is Approved for Order Generation | `Is_Approved_for_Order_Generation__c` | Checkbox | Approval granted | No |
| Is Posted | `Is_Posted__c` | Checkbox | All orders posted | No |
| Cancel Bulk Import | `Cancel_Bulk_Import__c` | Checkbox | Cancel this import | No |
| Do Not Send Receipt | `Do_Not_Send_Receipt__c` | Checkbox | Suppress receipt emails | No |
| Do Not Send Attendee Communication | `Do_Not_Send_Attendee_Communication__c` | Checkbox | Suppress attendee emails | No |

#### Stage Picklist Values

1. **Ready for Import** - Initial state, awaiting CSV upload
2. **Import Successful** - CSV processed, lines created
3. **Submitted for Approval** - Awaiting approval
4. **Approved** - Approved for order generation
5. **Create Orders** - Triggering order creation
6. **Orders Created** - All orders generated
7. **Posting Orders** - Orders being posted
8. **Posted** - All orders posted
9. **Completed** - Process complete
10. **Cancelled** - Import cancelled

#### Validation Rules

- Organization is required
- Deadline for Bulk Import is required
- Order Type is required
- Ticket Type is required

#### Related Lists

- Bulk Import Lines (Bulk_Import_Line__c)
- Sales Orders (OrderApi__Sales_Order__c)
- Bulk Import History

---

### Bulk_Import_Line__c

**Label**: Bulk Import Line  
**API Name**: `Bulk_Import_Line__c`  
**Record Name**: Auto-numbered (e.g., BIL-00001234)  
**Master-Detail**: Bulk_Import__c

#### Field Definitions

| Field Label | API Name | Type | Description | Required |
|------------|----------|------|-------------|----------|
| Bulk Import | `Bulk_Import__c` | Master-Detail | Parent bulk import | Yes |
| First Name | `First_Name__c` | Text(80) | Attendee first name | No |
| Last Name | `Last_Name__c` | Text(80) | Attendee last name | No |
| Email | `Email__c` | Email | Attendee email address | No |
| Title | `Title__c` | Text(128) | Job title | No |
| Industry Type | `Industry_Type__c` | Picklist | Industry classification | No |
| Job Function | `Job_Function__c` | Picklist | Job function | No |
| Job Role | `Job_Role__c` | Picklist | Job role | No |
| Contact | `Contact__c` | Lookup(Contact) | Linked contact record | Auto |
| Organization | `Organization__c` | Formula(Text) | From parent | N/A |
| Ticket Type | `Ticket_Type__c` | Formula(Text) | From parent | N/A |
| Workshop Pass | `Workshop_Pass__c` | Formula(Text) | From parent | N/A |
| Overall Total | `Overall_Total__c` | Currency | Line item total | Auto |
| Stage | `Stage__c` | Text | Processing stage | Auto |
| Order Status | `Order_Status__c` | Formula(Text) | Status from sales order | N/A |
| Sales Order Line | `Sales_Order_Line__c` | Lookup | Created order line | Auto |
| Attendee | `Attendee__c` | Lookup | Linked attendee | Auto |
| Create Order | `Create_Order__c` | Checkbox | Trigger order creation | Auto |
| Create Attendee | `Create_Attendee__c` | Checkbox | Trigger attendee creation | Auto |
| Order Generated | `Order_Generated__c` | Checkbox | Order created flag | Auto |
| Successful Import | `Successful_Import__c` | Checkbox | Success flag | Auto |
| Is Posted | `Is_Posted__c` | Formula(Checkbox) | Order posted status | N/A |

#### CSV Import Mapping

When CSV is uploaded, columns map directly to API names:

| CSV Column Header | Maps To Field |
|------------------|---------------|
| Bulk_Import | `Bulk_Import__c` (ID) |
| First_Name | `First_Name__c` |
| Last_Name | `Last_Name__c` |
| Title | `Title__c` |
| Email | `Email__c` |
| Industry_Type | `Industry_Type__c` |
| Job_Role | `Job_Role__c` |
| Job_Function | `Job_Function__c` |

---

## Flows

### CSV_File_Upload

**Type**: Screen Flow  
**API Name**: `CSV_File_Upload`  
**Status**: Active  
**Trigger**: Manual (launched by users)

#### Purpose

Provides user interface for uploading CSV files containing bulk import line data.

#### Flow Components

1. **Screen: Upload_File**
   - Display Text: Instructions to use template
   - File Upload Component: `Upload_CSV_File`
   - Label: "Upload CSV File"
   - Required: Yes
   - Submit Button: "Submit"

2. **Action: Convert_CSV_to_Bulk_Import_Lines**
   - Type: Apex Action
   - Apex Class: `ConvertCSVToRecords` (from package)
   - Input Parameters:
     - `contentDocumentIdList`: File upload IDs
     - `objectApiName`: "Bulk_Import_Line__c"
     - `DSep`: "," (decimal separator)
     - `FSep`: "," (field separator)
     - `TSep`: "," (thousands separator)
     - `vCur`: "," (currency separator)
   - Output: `convertedCSVRows` (List of Bulk_Import_Line__c)

3. **Record Create: Create_Records**
   - Creates all converted records in bulk
   - Input: `convertedCSVRows` from Apex action

#### User Experience

1. User navigates to flow (via App Launcher or custom tab)
2. Sees instructions to download template first
3. Uploads completed CSV file
4. Clicks Submit
5. Records are created automatically
6. Flow completes with success message

---

### Bulk_Import_Stage_Management

**Type**: Record-Triggered Flow  
**API Name**: `Bulk_Import_Stage_Management`  
**Status**: Active  
**Object**: Bulk_Import__c  
**Trigger**: After Update

#### Purpose

Manages stage transitions and workflow progression for Bulk Import records. Sends email notifications at key milestones.

#### Trigger Conditions

Runs when Bulk_Import__c record is updated.

#### Flow Logic

**Decision 1: Update Stage**

Evaluates conditions in order:

1. **Cancel Bulk Import**
   - Condition: `Cancel_Bulk_Import__c` = true
   - Actions:
     - Update Stage to "Cancelled"
     - Send email alert: "03 Cancelled: Bulk Import"
   
2. **Ready for Import**
   - Condition: `Bulk_Import_Lines__c` = 0 (changed)
   - Actions: (Remains in Ready for Import stage)

3. **Import Successful**
   - Condition: `Bulk_Import_Lines__c` > 0 (changed)
   - Actions:
     - Update Stage to "Import Successful"

4. **Submitted for Approval**
   - Condition: `Is_Submitted_for_Approval__c` = true
   - Actions:
     - Update Stage to "Submitted for Approval"
     - Send email alert: "01 Submitted Bulk Import Registration"

5. **Approved**
   - Condition: `Is_Approved_for_Order_Generation__c` = true
   - Actions:
     - Update Stage to "Approved"

6. **Create Orders**
   - Condition: Stage = "Approved"
   - Actions:
     - Update Stage to "Create Orders"
     - Update all child lines: Set `Create_Order__c` = true

7. **Orders Created**
   - Condition: All lines have `Order_Generated__c` = true
   - Actions:
     - Update Stage to "Orders Created"

8. **Posting Orders**
   - Condition: Stage = "Posting Orders"
   - Actions: (Manual stage for admin posting)

9. **Posted**
   - Condition: Stage = "Posting Orders" AND `Is_Posted__c` = true
   - Actions:
     - Update all Sales Orders to Posted status
     - Update Stage to "Posted"

10. **Completed**
    - Condition: All lines have `Successful_Import__c` = true
    - Actions:
      - Update Stage to "Completed"
      - Send email alert: "02 Completed Bulk Import Registration"

#### Email Alerts Sent

1. **01 Submitted Bulk Import Registration** - On submission for approval
2. **02 Completed Bulk Import Registration** - On completion
3. **03 Cancelled: Bulk Import** - On cancellation

---

### Bulk_Import_Line_Update_with_Contact_Record

**Type**: Record-Triggered Flow  
**API Name**: `Bulk_Import_Line_Update_with_Contact_Record`  
**Status**: Active  
**Object**: Bulk_Import_Line__c  
**Trigger**: After Create

#### Purpose

Matches imported lines to existing contacts or creates new contacts as needed.

#### Flow Logic

1. **Record Lookup: Find_an_existing_Contact**
   - Object: Contact
   - Filter: 
     - Email = `$Record.Email__c`
     - AccountId = `$Record.Bulk_Import__r.Organization__c`
   - Store: First record only

2. **Decision: Found a Match**

   **Outcome: Yes (Contact Found)**
   - Action: Update Bulk_Import_Line__c
   - Field: `Contact__c` = Found Contact ID
   
   **Outcome: No, Create New Contact**
   - Action: Create Contact
   - Fields:
     - AccountId = `$Record.Bulk_Import__r.Organization__c`
     - FirstName = `$Record.First_Name__c`
     - LastName = `$Record.Last_Name__c`
     - Email = `$Record.Email__c`
     - Title = `$Record.Title__c`
     - FS_Industry_Type__c = `$Record.Industry_Type__c`
     - FS_Job_Function__c = `$Record.Job_Function__c`
     - FS_Job_Role__c = `$Record.Job_Role__c`
   - Store ID in variable

3. **Record Lookup: Find_Recently_Created_Contact**
   - Only runs if new contact was created
   - Retrieves full contact record

4. **Record Update: Add_Contact_to_Bulk_Import_Line**
   - Updates `Contact__c` field with new contact ID

#### Business Rules

- Contact matching is by Email + Account only
- If no match, always creates new contact
- Contact information is enriched with job details from import line
- Duplicate contact prevention relies on email uniqueness within account

---

### Bulk_Import_Line_Order_Generations

**Type**: Record-Triggered Flow  
**API Name**: `Bulk_Import_Line_Order_Generations`  
**Status**: Active  
**Object**: Bulk_Import_Line__c  
**Trigger**: After Create, After Update  
**Description**: 2ND INTERATION

#### Purpose

Creates sales orders and order lines for each bulk import line, then links attendees after orders are posted.

#### Flow Logic

**Decision 1: Stage**

Evaluates `$Record.Stage__c`:

**Outcome: Create Order** (Stage = "Create Order")

1. **Record Create: Create_Sales_Order**
   - Object: OrderApi__Sales_Order__c
   - Fields:
     - `Bulk_Import__c` = Parent Bulk Import ID
     - `OrderApi__Contact__c` = Line's Contact ID
     - `OrderApi__Posting_Entity__c` = Parent's Order Type
     - `Disable_System_Email_Alerts__c` = Parent's Do Not Send Receipt flag
     - `Disable_Attendee_System_Email_Alerts__c` = Parent's Do Not Send Attendee Communication flag
   - Store ID in variable: `SalesOrderID`

2. **Record Create: Create_Sales_Order_Line**
   - Object: OrderApi__Sales_Order_Line__c
   - Fields:
     - `OrderApi__Sales_Order__c` = New Sales Order ID
     - `OrderApi__Item__c` = Ticket Type or Workshop Pass from parent
     - `OrderApi__Quantity__c` = 1
     - `OrderApi__Sale_Price__c` = Price Override (if specified)
     - Additional Fonteva-specific fields

3. **Record Lookup: Find_Recently_Created_Sales_Order_Line**
   - Retrieves full Sales Order Line record

4. **Decision: Found SOL**
   - If found, updates Bulk_Import_Line__c:
     - `Sales_Order_Line__c` = New line ID
     - `Order_Generated__c` = true
     - `Stage__c` = "Order Created"

**Outcome: Link Attendee** (Stage = "Order Posted")

1. **Record Lookup: Find_Attendee**
   - Object: Attendee (custom object)
   - Filter:
     - Contact = Line's Contact ID
     - Event = Parent's Event ID
   - Store: First record only

2. **Decision: Found Attendee**
   - If found, updates Bulk_Import_Line__c:
     - `Attendee__c` = Attendee ID
     - `Successful_Import__c` = true
     - `Stage__c` = "Completed"

#### Variables

- `SalesOrderID`: Stores newly created Sales Order ID for reference

#### Integration Points

- Creates records in Fonteva OrderApi package objects
- Relies on Fonteva automation to create attendees when orders post
- Links back to attendees created by Fonteva

---

## Lightning Web Components

### olcBulkImporter

**API Name**: `olcBulkImporter`  
**Type**: Lightning Web Component  
**Exposed**: Yes (for Quick Actions)

#### Purpose

Generates and downloads a CSV template file pre-populated with the Bulk Import record ID.

#### Properties

- `@api recordId`: Current Bulk_Import__c record ID (provided by Quick Action context)

#### Methods

**`downloadCSVFile()`**

Generates CSV file with:
- Header row: `Bulk_Import, First_Name, Last_Name, Title, Email, Industry_Type, Job_Role, Job_Function`
- 10 empty data rows with Bulk_Import ID pre-filled
- Downloads as `olcBulkImportCsvFile.csv`

**`invoke()`** (API method)

Called by Quick Action framework. Invokes `downloadCSVFile()`.

#### Template

Empty template (headless component - no visual UI).

#### Technical Details

```javascript
// CSV Generation Logic
- Creates CSV string with headers
- Pre-fills Bulk_Import column with record ID
- Uses JavaScript data URI encoding
- Triggers browser download via anchor element
- File format: UTF-8 encoded CSV
```

#### Usage

Component is invoked via Quick Action button. Does not render visible UI - only triggers file download.

---

## Quick Actions

### Bulk_Import__c.Template

**Label**: Template  
**Type**: Lightning Web Component  
**Object**: Bulk_Import__c  
**Component**: `olcBulkImporter`

#### Configuration

- Action Subtype: Action
- Create Feed Item: No
- Placement: Quick Actions on Bulk_Import__c record page

#### Behavior

1. User clicks "Template" button on Bulk Import record
2. Quick Action invokes `olcBulkImporter` component
3. Component generates CSV file with current record ID
4. Browser downloads file automatically
5. User fills out CSV and uploads via CSV File Upload flow

---

### Bulk_Import__c.Submit_for_Approval

**Label**: Submit for Approval  
**Type**: Update a Record  
**Object**: Bulk_Import__c

#### Configuration

Updates current record:
- `Is_Submitted_for_Approval__c` = true

Triggers `Bulk_Import_Stage_Management` flow to:
- Update Stage to "Submitted for Approval"
- Send email notification

---

### Bulk_Import__c.Create_Orders

**Label**: Create Orders  
**Type**: Update a Record  
**Object**: Bulk_Import__c

#### Configuration

Updates current record:
- `Is_Approved_for_Order_Generation__c` = true

Triggers `Bulk_Import_Stage_Management` flow to:
- Update Stage to "Create Orders"
- Set `Create_Order__c` = true on all lines

---

### Bulk_Import__c.Post_All_Sales_Orders

**Label**: Post All Sales Orders  
**Type**: Update a Record  
**Object**: Bulk_Import__c

#### Configuration

Updates current record:
- `Is_Posted__c` = true
- Stage = "Posting Orders"

Triggers `Bulk_Import_Stage_Management` flow to:
- Post all related Sales Orders
- Update Stage to "Posted"

---

### Bulk_Import__c.Cancel

**Label**: Cancel  
**Type**: Update a Record  
**Object**: Bulk_Import__c

#### Configuration

Updates current record:
- `Cancel_Bulk_Import__c` = true

Triggers `Bulk_Import_Stage_Management` flow to:
- Update Stage to "Cancelled"
- Send cancellation email

---

## Email Templates and Alerts

The solution includes three email templates and corresponding workflow alerts that send notifications at key stages of the bulk import process. These are deployed as part of the solution package.

### Email Template Folder

**Folder**: `Bulk_Import_Notifications`  
**Location**: `force-app/main/default/email/Bulk_Import_Notifications/`  
**Access Type**: Public  

Contains three text-based email templates with merge field support.

---

### 01 Submitted Bulk Import Registration

**Template API Name**: `X01_Submitted_Bulk_Import_Registration`  
**Email Alert API Name**: `X01_Submitted_Bulk_Import_Registration`  
**Object**: Bulk_Import__c  

**Trigger**: When `Is_Submitted_for_Approval__c` set to true  
**Sent By**: `Bulk_Import_Stage_Management` flow

**Recipients**: 
- Record Owner (via User Lookup field)
- Additional recipients (configured in Workflow Alert settings)

**Content**:
- Notification that bulk import has been submitted for review
- Bulk Import Name, Event, Organization, Total Registrations
- Current Stage and Submitted Date
- Link to record for review ({!Bulk_Import__c.Link})
- Next steps for approval process

**Files**:
- `X01_Submitted_Bulk_Import_Registration.email` (body)
- `X01_Submitted_Bulk_Import_Registration.email-meta.xml` (metadata)

---

### 02 Completed Bulk Import Registration

**Template API Name**: `X02_Completed_Bulk_Import_Registration`  
**Email Alert API Name**: `X02_Completed_Bulk_Import_Registration`  
**Object**: Bulk_Import__c  

**Trigger**: When all imports complete successfully (Stage = various completion stages)  
**Sent By**: `Bulk_Import_Stage_Management` flow

**Recipients**:
- Record Owner
- Additional recipients (configured in Workflow Alert settings)

**Content**:
- Confirmation of successful completion
- Bulk Import Name, Event, Organization
- Total Registrations and Number of Sales Orders Created
- Current Stage and Completed Date
- Summary indicating all processing complete and ready for posting
- Link to record ({!Bulk_Import__c.Link})

**Files**:
- `X02_Completed_Bulk_Import_Registration.email` (body)
- `X02_Completed_Bulk_Import_Registration.email-meta.xml` (metadata)

---

### 03 Cancelled: Bulk Import

**Template API Name**: `X03_Cancelled_Bulk_Import`  
**Email Alert API Name**: `X03_Cancelled_Bulk_Import`  
**Object**: Bulk_Import__c  

**Trigger**: When `Cancel_Bulk_Import__c` set to true  
**Sent By**: `Bulk_Import_Stage_Management` flow

**Recipients**:
- Record Owner
- Additional recipients (configured in Workflow Alert settings)

**Content**:
- Notification that bulk import has been cancelled
- Bulk Import Name, Event, Organization
- Total Registrations and Current Stage
- Cancelled Date
- Note that no further processing will occur
- Link to record ({!Bulk_Import__c.Link})

**Files**:
- `X03_Cancelled_Bulk_Import.email` (body)
- `X03_Cancelled_Bulk_Import.email-meta.xml` (metadata)

---

### Workflow Alert Definition

All three email alerts are defined in:

**File**: `force-app/main/default/workflows/Bulk_Import__c.workflow-meta.xml`

**Configuration**:
- **Sender Type**: Current User
- **Recipient Type**: User Lookup (Owner field)
- **Protected**: False (can be modified)

---

## Page Layouts

### Bulk_Import__c - Bulk Import Layout

**API Name**: `Bulk_Import__c-Bulk Import Layout`

#### Excluded Buttons

- ChangeOwnerOne
- ChangeRecordType
- Delete
- RecordShareHierarchy
- Share
- Submit

#### Sections

**1. Information (Two Column)**

Left Column:
- Name (Read-only)
- Organization (Required)
- Successful Imports (Read-only)
- Event Registration Remaining (Read-only)
- Workshop Passes Remaining (Read-only)
- Deadline for Bulk Import (Required)
- Additional Information
- Cancel Bulk Import

Right Column:
- Bulk Import Lines (Read-only count)

**2. Event Information (One Column)**

- Institute Offering (Read-only)
- Event Name (Required)
- Ticket Type (Required)
- Event Start Date (Read-only)

**3. Order Management (One Column)**

- Order Type (Required)
- Pass
- Price Override
- Override Sale Price
- Source Code

**4. Email Alerts (One Column)**

- Do Not Send Attendee Communication
- Do Not Send Receipt

**5. System Information (One Column)**

- Created By (Read-only)
- Last Modified By (Read-only)
- Owner

**6. Custom Links** (Empty)

#### Related Lists

**Bulk Import Lines**

- Excludes: Mass Change Owner, New buttons
- Columns:
  - Name
  - Contact
  - Organization
  - Attendee
  - Sales Order Line
  - Ticket Type
  - Workshop Pass
  - Overall Total
- Sorted by: Name (Descending)

**Sales Orders**

- Excludes: Mass Change Owner, New buttons
- Columns:
  - Name
  - Customer Link
  - Status
  - Date
  - Posted Date
  - Posting Entity
  - Posting Status
  - Closed Date
  - Closed Status
  - Total
- Sorted by: Name (Descending)

**Related Entity History**

- Standard history tracking

#### Platform Actions (Mobile/Quick Actions)

- Edit (Standard button)

#### Compact Layout

Uses compact layout: `X2023_04_17`

---

**Document Version:** 1.0  
**Last Updated:** November 10, 2025
