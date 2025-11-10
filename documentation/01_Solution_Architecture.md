# Solution Architecture

## Table of Contents

- [High-Level Overview](#high-level-overview)
- [Data Model](#data-model)
- [Process Flow](#process-flow)
- [Component Architecture](#component-architecture)
- [Integration Points](#integration-points)

## High-Level Overview

The Bulk Upload Solution provides a streamlined workflow for importing multiple event registrations through a CSV file upload interface. The solution manages the entire lifecycle from initial upload through order creation, approval, posting, and attendee linkage.

### Key Objectives

1. **Simplify Bulk Registration**: Allow organizations to upload multiple event registrations at once
2. **Ensure Data Quality**: Automatically match or create contacts to maintain clean data
3. **Provide Control**: Include approval gates before finalizing orders
4. **Automate Order Generation**: Create sales orders and order lines without manual intervention
5. **Track Progress**: Maintain clear stage indicators and success metrics

## Data Model

### Object Relationships

```
Organization (Account)
    ↓
Bulk_Import__c (Parent)
    ├── Related to: Event__c
    ├── Related to: Organization__c (Account)
    └── Children: Bulk_Import_Line__c (Child Records)
            ├── Related to: Contact__c
            ├── Related to: Attendee__c
            └── Related to: Sales_Order_Line__c
                    └── Parent: Sales_Order__c
                            └── Related to: Bulk_Import__c
```

### Bulk_Import__c (Parent Object)

**Purpose**: Represents a single bulk import request for an event

**Key Fields**:
- `Organization__c` (Lookup to Account) - The organization requesting the bulk import
- `Event__c` (Lookup) - The event for which registrations are being imported
- `Event_Name__c` (Formula/Text) - Display name of the event
- `Ticket_Type__c` (Text/Picklist) - Type of ticket being registered
- `Order_Type__c` (Picklist) - Order type for posting (e.g., Invoice, Receipt)
- `Stage__c` (Picklist) - Current stage in the workflow
- `Deadline_for_Bulk_Import__c` (Date) - Import deadline
- `Pass__c` (Lookup) - Workshop pass if applicable
- `Price_Override__c` (Currency) - Optional price override
- `Source_Code__c` (Text) - Marketing source code
- `Is_Submitted_for_Approval__c` (Checkbox) - Approval submission flag
- `Is_Approved_for_Order_Generation__c` (Checkbox) - Approval granted flag
- `Is_Posted__c` (Checkbox) - All orders posted flag
- `Cancel_Bulk_Import__c` (Checkbox) - Cancellation flag
- `Do_Not_Send_Receipt__c` (Checkbox) - Suppress receipt emails
- `Do_Not_Send_Attendee_Communication__c` (Checkbox) - Suppress attendee emails
- `Bulk_Import_Lines__c` (Roll-up Summary) - Count of child lines
- `Successful_Imports__c` (Roll-up Summary) - Count of successful imports

**Stages**:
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

### Bulk_Import_Line__c (Child Object)

**Purpose**: Represents an individual registration within a bulk import

**Key Fields**:
- `Bulk_Import__c` (Master-Detail) - Parent bulk import record
- `First_Name__c` (Text) - Attendee first name
- `Last_Name__c` (Text) - Attendee last name
- `Email__c` (Email) - Attendee email (used for contact matching)
- `Title__c` (Text) - Job title
- `Industry_Type__c` (Picklist) - Industry classification
- `Job_Function__c` (Picklist) - Job function
- `Job_Role__c` (Picklist) - Job role
- `Contact__c` (Lookup to Contact) - Linked contact record
- `Organization__c` (Formula) - Inherited from parent
- `Ticket_Type__c` (Formula) - Inherited from parent
- `Workshop_Pass__c` (Formula) - Inherited from parent
- `Stage__c` (Text) - Processing stage
- `Sales_Order_Line__c` (Lookup) - Created order line
- `Attendee__c` (Lookup) - Created/linked attendee record
- `Create_Order__c` (Checkbox) - Trigger for order creation
- `Create_Attendee__c` (Checkbox) - Trigger for attendee creation
- `Order_Generated__c` (Checkbox) - Order creation complete flag
- `Successful_Import__c` (Checkbox) - Overall success flag
- `Overall_Total__c` (Currency) - Line item total

## Process Flow

### Stage 1: CSV Template Generation

**Trigger**: User clicks "Template" button on Bulk_Import__c record

**Components**:
- Quick Action: `Bulk_Import__c.Template`
- LWC: `olcBulkImporter`

**Process**:
1. User clicks Template button in upper right of Bulk Import record
2. LWC generates CSV with pre-populated Bulk_Import__c ID
3. CSV contains headers: Bulk_Import, First_Name, Last_Name, Title, Email, Industry_Type, Job_Role, Job_Function
4. File downloads with 10 empty rows for data entry
5. User fills out attendee information in CSV

### Stage 2: CSV File Upload

**Trigger**: User navigates to CSV File Upload screen flow

**Components**:
- Screen Flow: `CSV_File_Upload`
- Apex Action: `ConvertCSVToRecords` (from ConvertCSVToRecords package)

**Process**:
1. User launches CSV File Upload flow
2. Screen displays with file upload component
3. User uploads completed CSV file
4. Flow calls ConvertCSVToRecords Apex action with parameters:
   - `contentDocumentIdList`: Uploaded file ID
   - `objectApiName`: Bulk_Import_Line__c
   - `DSep`, `FSep`, `TSep`, `vCur`: Separator configurations (all commas)
5. Apex converts CSV rows to Bulk_Import_Line__c records
6. Flow creates all records in bulk
7. Records are created with Stage = "Upload Successful"

### Stage 3: Contact Creation/Matching

**Trigger**: Bulk_Import_Line__c record created (Record-Triggered Flow)

**Components**:
- Flow: `Bulk_Import_Line_Update_with_Contact_Record`

**Process**:
1. Flow triggers on Bulk_Import_Line__c creation
2. Looks up existing Contact by Email__c
3. **Decision: Contact Found?**
   - **YES**: Links existing Contact to Bulk_Import_Line__c
   - **NO**: Creates new Contact with:
     - AccountId = Parent Bulk_Import Organization
     - Email from Bulk_Import_Line__c
     - Name, Title, Industry, Job Function, Job Role from Bulk_Import_Line__c
4. Retrieves newly created Contact ID
5. Updates Bulk_Import_Line__c with Contact__c lookup

### Stage 4: Parent Stage Management

**Trigger**: Bulk_Import__c record updated (Record-Triggered Flow)

**Components**:
- Flow: `Bulk_Import_Stage_Management`
- Email Templates:
  - `Bulk_Import_Notifications/X01_Submitted_Bulk_Import_Registration`
  - `Bulk_Import_Notifications/X02_Completed_Bulk_Import_Registration`
  - `Bulk_Import_Notifications/X03_Cancelled_Bulk_Import`
- Email Alerts (Workflow Alerts on Bulk_Import__c):
  - `X01_Submitted_Bulk_Import_Registration`
  - `X02_Completed_Bulk_Import_Registration`
  - `X03_Cancelled_Bulk_Import`

**Process**:
1. Flow monitors Bulk_Import__c changes
2. **Decision Logic**:
   - **Cancel Requested** (`Cancel_Bulk_Import__c` = true):
     - Updates Stage to "Cancelled"
     - Sends cancellation email alert
   - **Lines Added** (`Bulk_Import_Lines__c` > 0, changed):
     - Updates Stage to "Import Successful"
   - **Submitted for Approval** (`Is_Submitted_for_Approval__c` = true):
     - Updates Stage to "Submitted for Approval"
     - Sends submission email alert
   - **Approved** (`Is_Approved_for_Order_Generation__c` = true):
     - Updates Stage to "Approved"
   - **Ready for Order Creation** (Stage = "Approved"):
     - Updates Stage to "Create Orders"
     - Sets `Create_Order__c` = true on all child lines
   - **Orders Posted** (Stage = "Posting Orders" AND `Is_Posted__c` = true):
     - Updates all related Sales Orders to Posted status
     - Updates Stage to "Posted"
   - **All Complete** (All lines successful):
     - Updates Stage to "Completed"
     - Sends completion email alert

### Stage 5: Order Generation

**Trigger**: Bulk_Import_Line__c.Stage__c = "Create Order" (Record-Triggered Flow)

**Components**:
- Flow: `Bulk_Import_Line_Order_Generations`

**Process**:
1. Flow triggers when Stage = "Create Order"
2. **Creates Sales Order** (`OrderApi__Sales_Order__c`):
   - Links to parent Bulk_Import__c
   - Links to Contact__c from line
   - Sets Posting Entity from parent Order_Type__c
   - Applies email suppression flags from parent
3. **Creates Sales Order Line** (`OrderApi__Sales_Order_Line__c`):
   - Links to Sales Order
   - Links to Item (Ticket Type or Workshop Pass)
   - Applies Price Override if specified
   - Sets quantity and sales order line details
4. Retrieves newly created Sales Order Line ID
5. Updates Bulk_Import_Line__c:
   - `Sales_Order_Line__c` = new line ID
   - `Order_Generated__c` = true
   - `Stage__c` = "Order Created"

### Stage 6: Attendee Linkage

**Trigger**: Bulk_Import_Line__c.Stage__c = "Order Posted" (Record-Triggered Flow)

**Components**:
- Flow: `Bulk_Import_Line_Order_Generations` (continued execution)

**Process**:
1. Flow triggers when Stage = "Order Posted"
2. Queries for Attendee record matching:
   - Contact = Line's Contact__c
   - Event = Parent's Event__c
3. **Decision: Attendee Found?**
   - **YES**: Updates Bulk_Import_Line__c.Attendee__c with Attendee ID
   - **NO**: (Attendee should be auto-created by order posting)
4. Updates `Successful_Import__c` = true
5. Updates Stage to "Completed"

## Component Architecture

### User Interface Layer

**Lightning Web Component**:
- `olcBulkImporter`: Headless component invoked by Quick Action to generate CSV template

**Screen Flows**:
- `CSV_File_Upload`: User interface for uploading completed CSV files

**Page Layouts**:
- `Bulk_Import__c-Bulk Import Layout`: Record detail page with sections for Event Information, Order Management, Email Alerts

### Automation Layer

**Record-Triggered Flows**:
1. `Bulk_Import_Line_Update_with_Contact_Record`
   - Object: Bulk_Import_Line__c
   - Trigger: After Create
   - Purpose: Contact matching/creation

2. `Bulk_Import_Line_Order_Generations`
   - Object: Bulk_Import_Line__c
   - Trigger: After Create, After Update
   - Purpose: Order and attendee management

3. `Bulk_Import_Stage_Management`
   - Object: Bulk_Import__c
   - Trigger: After Update
   - Purpose: Workflow stage progression

**Invocable Actions**:
- `ConvertCSVToRecords`: Third-party Apex action for CSV parsing (from ConvertCSVToRecords package)

### Data Layer

**Custom Objects**:
- `Bulk_Import__c`: Parent records
- `Bulk_Import_Line__c`: Child line items

**Standard Objects**:
- `Contact`: Linked attendees
- `Account`: Organizations
- `OrderApi__Sales_Order__c`: Generated orders (Fonteva package)
- `OrderApi__Sales_Order_Line__c`: Order line items (Fonteva package)

## Integration Points

### Third-Party Package: ConvertCSVToRecords

**Source**: UnofficialSF.com - Community-developed Salesforce solutions  
**Author**: Narender Singh  
**Documentation**: https://unofficialsf.com/narender-singh-brings-csv-imports-to-flow/

**Package Details**:
- Namespace: `namespace0` (unmanaged package)
- Version: 1.6
- Publisher: Unofficial
- Package ID: `033te00000lOmqb`

**Components Used**:
- `ConvertCSVToRecords` Apex Class (Invocable Action)
- `ConvertCSVToRecordsTest` Test Class

**Functionality**:
- Accepts ContentDocument IDs (uploaded files)
- Parses CSV content
- Maps CSV columns to Salesforce object fields
- Returns list of SObject records
- Supports custom separators for decimals, fields, thousands, and currency

**Configuration**:
- Field mapping based on CSV header row matching API names
- Automatic type conversion
- Bulk processing support

### Fonteva OrderApi Package

**Objects Used**:
- `OrderApi__Sales_Order__c`: Sales orders with posting capabilities
- `OrderApi__Sales_Order_Line__c`: Line items with item, price, and quantity

**Fields Used**:
- `OrderApi__Contact__c`: Order contact
- `OrderApi__Posting_Entity__c`: Posting configuration
- `OrderApi__Status__c`: Order status
- `OrderApi__Posted_Date__c`: Date posted
- `Disable_System_Email_Alerts__c`: Email suppression
- `Disable_Attendee_System_Email_Alerts__c`: Attendee email suppression

## Security Model

### Object Permissions Required

**For End Users**:
- Read, Create on Bulk_Import__c
- Read, Create on Bulk_Import_Line__c
- Read, Edit on Contact
- Access to CSV File Upload flow

**For Administrators**:
- Full access (CRUDLS) on all custom objects
- Modify All on Bulk_Import__c (for approval process)
- Access to all flows and configurations

### Record-Level Security

- Bulk_Import_Line__c uses Master-Detail relationship (inherits sharing from parent)
- Bulk_Import__c sharing model: Controlled by Organization (private/public read/write)
- Contact visibility based on Account sharing rules

## Error Handling

### CSV Upload Errors
- Invalid CSV format: User sees error from ConvertCSVToRecords action
- Missing required fields: Records fail creation, error logged
- Duplicate detection: Handled by Contact matching logic

### Flow Errors
- Contact lookup failure: Proceeds to create new contact
- Order creation failure: Line stage remains at "Create Order" for retry
- Email alert failure: Process continues (non-blocking)

### Data Validation
- Required fields enforced at object level
- Lookup relationships validated by Salesforce
- Email format validation on Contact

---

**Document Version:** 1.0  
**Last Updated:** November 10, 2025
