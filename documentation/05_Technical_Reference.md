# Technical Reference

## Table of Contents

- [System Requirements](#system-requirements)
- [Dependencies](#dependencies)
- [API Reference](#api-reference)
- [Data Dictionary](#data-dictionary)
- [Flow Execution Details](#flow-execution-details)
- [Performance Considerations](#performance-considerations)
- [Security Model](#security-model)
- [Error Codes and Messages](#error-codes-and-messages)

## System Requirements

### Salesforce Platform

**Minimum Requirements**:
- Salesforce Edition: Enterprise, Unlimited, or Performance
- API Version: 57.0 or higher
- Lightning Experience: Enabled
- My Domain: Deployed (required for Lightning Web Components)

**Feature Requirements**:
- Flows: Enabled
- Lightning Web Components: Enabled
- Content Delivery: Enabled (for file uploads)
- Email Deliverability: Active

### Browser Compatibility

**Supported Browsers**:
- Google Chrome (latest 2 versions)
- Mozilla Firefox (latest 2 versions)
- Apple Safari (latest 2 versions)
- Microsoft Edge (latest 2 versions)

**LWC Requirements**:
- JavaScript enabled
- Cookies enabled
- Pop-ups allowed for file downloads

## Dependencies

### Required Packages

#### ConvertCSVToRecords

**Package Details**:
```
Name: ConvertCSVToRecords
Version: 1.6
Namespace: namespace0
Publisher: Unofficial
Author: Narender Singh
Package ID: 033te00000lOmqb
Documentation: https://unofficialsf.com/narender-singh-brings-csv-imports-to-flow/
Installation: Setup → Installed Packages → Install a Package
```

**Components Included**:
- `ConvertCSVToRecords` (Apex Class - Invocable)
- `ConvertCSVToRecordsTest` (Test Class)

**License**: Unofficial/Community (Unmanaged Package)

**Support**: Community-supported via UnofficialSF.com, no official Salesforce support

**Known Limitations**:
- Maximum file size: 10MB
- Maximum rows: Limited by Salesforce governor limits
- CSV format only (no Excel direct support)

#### Fonteva OrderApi (or Equivalent)

**Package Details**:
```
Name: Fonteva Framework
Namespace: OrderApi
Publisher: Fonteva (or equivalent event management package)
```

**Required Objects**:
- `OrderApi__Sales_Order__c`
- `OrderApi__Sales_Order_Line__c`
- `OrderApi__Item__c` (Products/Tickets)
- Attendee object (custom name may vary)

**Required Features**:
- Order creation and management
- Order posting capability
- Attendee auto-creation on order posting
- Email notification system

### Standard Salesforce Objects Used

- **Account**: Organization lookup
- **Contact**: Attendee contact records
- **ContentDocument**: File storage for CSV uploads
- **ContentVersion**: File versioning
- **User**: Record ownership and assignments

## API Reference

### Custom Objects

#### Bulk_Import__c

**API Name**: `Bulk_Import__c`  
**Sharing Model**: Controlled by Parent  
**Deployment Status**: Deployed

**Key API Fields**:
```apex
// Lookups
Id Organization__c              // Account
Id Event__c                     // Custom Event Object
Id Pass__c                      // Workshop Pass Product

// Text/Picklist
String Stage__c                 // Picklist
String Order_Type__c            // Picklist
String Ticket_Type__c           // Text/Picklist
String Source_Code__c           // Text(255)

// Date/DateTime
Date Deadline_for_Bulk_Import__c

// Currency
Decimal Price_Override__c

// Checkbox
Boolean Is_Submitted_for_Approval__c
Boolean Is_Approved_for_Order_Generation__c
Boolean Is_Posted__c
Boolean Cancel_Bulk_Import__c
Boolean Do_Not_Send_Receipt__c
Boolean Do_Not_Send_Attendee_Communication__c
Boolean Override_Sale_Price__c

// Roll-up Summary (COUNT)
Decimal Bulk_Import_Lines__c
Decimal Successful_Imports__c
Decimal of_Sales_Order_Lines__c

// Long Text
String Additional_Information__c    // Long Text Area(32768)
```

**SOQL Examples**:
```sql
-- Query active bulk imports
SELECT Id, Name, Organization__c, Stage__c, 
       Bulk_Import_Lines__c, Successful_Imports__c
FROM Bulk_Import__c
WHERE Stage__c NOT IN ('Completed', 'Cancelled')
ORDER BY CreatedDate DESC

-- Query with related lines
SELECT Id, Name, Stage__c,
       (SELECT Id, Email__c, Contact__c, Stage__c 
        FROM Bulk_Import_Lines__r)
FROM Bulk_Import__c
WHERE Id = :recordId
```

#### Bulk_Import_Line__c

**API Name**: `Bulk_Import_Line__c`  
**Sharing Model**: Controlled by Parent (Master-Detail)  
**Deployment Status**: Deployed

**Key API Fields**:
```apex
// Master-Detail
Id Bulk_Import__c               // Required

// Lookups
Id Contact__c
Id Sales_Order_Line__c
Id Attendee__c

// Text
String First_Name__c            // Text(80)
String Last_Name__c             // Text(80)
String Email__c                 // Email
String Title__c                 // Text(128)
String Stage__c                 // Text(255)

// Picklist
String Industry_Type__c
String Job_Function__c
String Job_Role__c

// Currency
Decimal Overall_Total__c

// Checkbox
Boolean Create_Order__c
Boolean Create_Attendee__c
Boolean Order_Generated__c
Boolean Successful_Import__c
```

**SOQL Examples**:
```sql
-- Query lines with contact info
SELECT Id, Name, First_Name__c, Last_Name__c, Email__c,
       Contact__c, Contact__r.Name, 
       Sales_Order_Line__c, Stage__c
FROM Bulk_Import_Line__c
WHERE Bulk_Import__c = :bulkImportId
ORDER BY CreatedDate

-- Find lines without contacts
SELECT Id, Email__c, Bulk_Import__r.Organization__c
FROM Bulk_Import_Line__c
WHERE Contact__c = NULL
AND Bulk_Import__c = :bulkImportId
```

### Apex Classes (from ConvertCSVToRecords Package)

#### ConvertCSVToRecords

**Type**: Invocable Action  
**API Name**: `ConvertCSVToRecords`

**Input Parameters**:
```apex
@InvocableVariable(required=true)
List<Id> contentDocumentIdList;     // List of uploaded file IDs

@InvocableVariable(required=true)
String objectApiName;                // Target object API name

@InvocableVariable
String DSep;                         // Decimal separator (default: ".")

@InvocableVariable
String FSep;                         // Field separator (default: ",")

@InvocableVariable
String TSep;                         // Thousands separator (default: ",")

@InvocableVariable
String vCur;                         // Currency symbol (default: "$")
```

**Output**:
```apex
@InvocableVariable
List<SObject> convertedCSVRows;      // List of converted records
```

**Usage in Flow**:
```
Action Name: ConvertCSVToRecords
Input:
  - contentDocumentIdList: {!Upload_CSV_File.contentDocIds}
  - objectApiName: "Bulk_Import_Line__c"
  - DSep: ","
  - FSep: ","
  - TSep: ","
  - vCur: ","
Output:
  - convertedCSVRows stored automatically
```

**Governor Limits**:
- Subject to Apex heap size limits (6MB synchronous)
- CSV rows converted count toward DML row limits (10,000)
- File size limited by ContentVersion limits

### Lightning Web Components

#### olcBulkImporter

**API Name**: `olcBulkImporter`  
**Target**: `lightning__RecordAction`

**JavaScript API**:
```javascript
export default class OlcBulkImporter extends LightningElement {
    @api recordId;              // Provided by framework
    
    @api invoke() {             // Called by Quick Action
        this.downloadCSVFile();
    }
    
    downloadCSVFile() {
        // Generates and downloads CSV template
    }
}
```

**CSV Generation Logic**:
```javascript
const headers = [
    'Bulk_Import',
    'First_Name', 
    'Last_Name',
    'Title',
    'Email',
    'Industry_Type',
    'Job_Role',
    'Job_Function'
];

// Generates 10 rows with Bulk_Import pre-filled
// Output: UTF-8 encoded CSV with comma delimiters
```

## Data Dictionary

### Field Mappings

#### CSV to Bulk_Import_Line__c

| CSV Column | Object Field | Type | Validation |
|------------|--------------|------|------------|
| Bulk_Import | `Bulk_Import__c` | Master-Detail ID | Must be valid Bulk_Import__c ID |
| First_Name | `First_Name__c` | Text(80) | None |
| Last_Name | `Last_Name__c` | Text(80) | None |
| Title | `Title__c` | Text(128) | None |
| Email | `Email__c` | Email | Must be valid email format |
| Industry_Type | `Industry_Type__c` | Picklist | Must match picklist values |
| Job_Role | `Job_Role__c` | Picklist | Must match picklist values |
| Job_Function | `Job_Function__c` | Picklist | Must match picklist values |

#### Bulk_Import_Line__c to Contact

| Source Field | Target Field | Notes |
|--------------|--------------|-------|
| `First_Name__c` | `FirstName` | Direct mapping |
| `Last_Name__c` | `LastName` | Direct mapping |
| `Email__c` | `Email` | Used for matching |
| `Title__c` | `Title` | Direct mapping |
| `Industry_Type__c` | `FS_Industry_Type__c` | Custom field |
| `Job_Function__c` | `FS_Job_Function__c` | Custom field |
| `Job_Role__c` | `FS_Job_Role__c` | Custom field |
| `Bulk_Import__r.Organization__c` | `AccountId` | Parent relationship |

#### Bulk_Import_Line__c to Sales_Order__c

| Source Field | Target Field | Notes |
|--------------|--------------|-------|
| `Contact__c` | `OrderApi__Contact__c` | Contact lookup |
| `Bulk_Import__r.Id` | `Bulk_Import__c` | Custom lookup |
| `Bulk_Import__r.Order_Type__c` | `OrderApi__Posting_Entity__c` | Posting type |
| `Bulk_Import__r.Do_Not_Send_Receipt__c` | `Disable_System_Email_Alerts__c` | Email flag |
| `Bulk_Import__r.Do_Not_Send_Attendee_Communication__c` | `Disable_Attendee_System_Email_Alerts__c` | Email flag |

## Flow Execution Details

### Execution Order

**On Bulk_Import_Line__c Create**:
```
1. Record Insert (DML)
2. Bulk_Import_Line_Update_with_Contact_Record (After trigger)
   - Lookup Contact
   - Decision: Found?
     - Yes: Update line with Contact ID
     - No: Create Contact → Update line
3. After Update triggers fire (if Contact was created)
4. Bulk_Import_Line_Order_Generations (After trigger)
   - Evaluates Stage (not "Create Order" yet, so exits)
```

**On Bulk_Import__c Update (Stage Change)**:
```
1. Field Update (DML)
2. Bulk_Import_Stage_Management (After trigger)
   - Evaluates conditions in order
   - Updates Stage if needed
   - Sends email alerts
   - May update child lines
3. If child lines updated, their triggers fire
```

**On Bulk_Import_Line__c Update (Create_Order__c = true)**:
```
1. Field Update (DML)
2. Bulk_Import_Line_Order_Generations (After trigger)
   - Stage = "Create Order"
   - Creates Sales Order
   - Creates Sales Order Line
   - Updates line with Sales Order Line ID
   - Sets Order_Generated__c = true
```

### Transaction Boundaries

**Flow Transaction Model**:
- All flows use `Automatic` transaction model
- Each flow runs in context of the triggering transaction
- DML operations within flows count toward transaction limits

**Bulkification**:
- Flows are bulkified by Salesforce
- Multiple records triggering same flow execute together
- Each record evaluated separately within flow logic

### Governor Limit Consumption

**Per Transaction Limits**:
```
DML Statements: 150
DML Rows: 10,000
SOQL Queries: 100
SOQL Rows: 50,000
Heap Size: 6MB (synchronous), 12MB (asynchronous)
CPU Time: 10,000ms (synchronous), 60,000ms (asynchronous)
```

**Estimated Usage Per Import**:
- CSV Upload (100 lines):
  - DML Statements: ~3 (1 for lines, 1-2 for contacts/updates)
  - DML Rows: 100-200 (lines + contacts)
  - SOQL Queries: ~100 (contact lookups)
  - CPU Time: ~2,000-5,000ms

**Scaling Recommendations**:
- Batches under 200 lines: No concerns
- Batches 200-500 lines: Monitor performance
- Batches over 500 lines: Consider splitting

## Performance Considerations

### CSV Upload Performance

**File Size**:
- Under 1MB: < 5 seconds
- 1-5MB: 5-30 seconds
- 5-10MB: 30-60 seconds
- Over 10MB: May timeout

**Row Count**:
- Under 100 rows: Optimal
- 100-500 rows: Good performance
- 500-1000 rows: Slower, but acceptable
- Over 1000 rows: Consider splitting

### Flow Performance

**Contact Lookup/Creation**:
- Existing contacts: ~50ms per lookup
- New contacts: ~100ms per creation
- Bulk: Parallel processing improves performance

**Order Generation**:
- Per order: ~200-500ms
- Includes DML for Sales Order and Sales Order Line
- Sequential processing (one at a time)

**Optimization Tips**:
1. Pre-create contacts when possible
2. Use consistent email addresses
3. Batch imports during off-peak hours
4. Monitor flow run details for bottlenecks

## Security Model

### Object-Level Security (OLS)

**Required Access for End Users**:
```
Bulk_Import__c: Read, Create
Bulk_Import_Line__c: Read, Create (via Master-Detail)
Contact: Read
Account: Read
```

**Required Access for Administrators**:
```
Bulk_Import__c: Full CRUD + Modify All
Bulk_Import_Line__c: Full CRUD
Sales Orders: Read, Edit
```

### Field-Level Security (FLS)

**End User Access**:
- Visible: Organization, Event, Stage, Ticket Type, Order Type, Deadline
- Editable: Organization, Event, Ticket Type, Order Type, Deadline, Additional Information
- Hidden: Internal flags (Is_Posted__c, etc.)

**Administrator Access**:
- All fields visible and editable

### Record Sharing

**Bulk_Import__c**:
- Private (default)
- Owner has full access
- Sharing rules can extend access
- Manual sharing available

**Bulk_Import_Line__c**:
- Inherits sharing from parent (Master-Detail)
- No independent sharing settings

**Contact**:
- Sharing determined by Account sharing
- Contact visibility rules apply

### Flow Security

**Running User Context**:
- Flows run in system context (without sharing)
- Respect FLS for inputs and outputs
- Administrator permissions apply for DML

**Best Practices**:
- Use Permission Sets for access control
- Don't rely on flow-level security alone
- Test with actual user profiles

## Error Codes and Messages

### Common Error Messages

#### CSV Upload Errors

**Error**: "Unable to read file"
```
Cause: File format not supported or file corrupted
Solution: Save as CSV (comma-delimited), re-upload
```

**Error**: "Invalid field value: Bulk_Import__c"
```
Cause: Bulk_Import ID doesn't exist or is invalid
Solution: Verify ID matches your Bulk Import record
```

**Error**: "REQUIRED_FIELD_MISSING: Email__c"
```
Cause: Email column empty for one or more rows
Solution: Fill all email fields in CSV
```

#### Contact Creation Errors

**Error**: "DUPLICATE_VALUE: Email"
```
Cause: Email already exists for different account
Solution: Check contact ownership, may need manual merge
```

**Error**: "INVALID_EMAIL_ADDRESS"
```
Cause: Email format invalid
Solution: Correct email format (name@domain.com)
```

#### Order Generation Errors

**Error**: "FIELD_CUSTOM_VALIDATION_EXCEPTION: Posting Entity"
```
Cause: Order Type value doesn't match valid Posting Entity
Solution: Verify Order Type picklist values
```

**Error**: "UNABLE_TO_LOCK_ROW"
```
Cause: Record being updated by another process
Solution: Wait and retry, or contact administrator
```

### Debug Logging

**Enable Debug Logs**:
1. Setup → Debug Logs
2. New Trace Flag
3. Select User
4. Set levels:
   - Apex Code: DEBUG
   - Flow: FINE
   - Database: INFO

**Key Log Events**:
```
FLOW_START_INTERVIEWS
FLOW_ELEMENT_BEGIN
FLOW_ELEMENT_END
FLOW_ELEMENT_ERROR
DML_BEGIN
DML_END
SOQL_EXECUTE_BEGIN
```

**Performance Metrics in Logs**:
- CPU time
- Heap size
- DML statement count
- SOQL query count

---

## Appendix A: API Versions

### Component API Versions

```
Custom Objects: 65.0
Flows: 57.0
Lightning Web Components: 65.0
Page Layouts: 65.0
Quick Actions: 65.0
```

### Compatibility Matrix

| Component | Min API Version | Tested With | Notes |
|-----------|----------------|-------------|-------|
| ConvertCSVToRecords | 40.0 | 57.0 | Package API v52.1 |
| olcBulkImporter | 45.0 | 65.0 | Uses modern LWC features |
| Flows | 44.0 | 57.0 | Record-triggered flows |
| Quick Actions | Any | 65.0 | LWC Quick Action support |

---

## Appendix B: Code Samples

### SOQL Queries

**Query Bulk Import with Lines**:
```sql
SELECT Id, Name, Stage__c, Organization__r.Name, Event_Name__c,
       Bulk_Import_Lines__c, Successful_Imports__c,
       (SELECT Id, Name, First_Name__c, Last_Name__c, Email__c, 
               Contact__r.Name, Stage__c, Successful_Import__c
        FROM Bulk_Import_Lines__r
        ORDER BY Name)
FROM Bulk_Import__c
WHERE Id = :recordId
```

**Find Failed Imports**:
```sql
SELECT Id, Name, Email__c, Stage__c, 
       Bulk_Import__r.Name, Bulk_Import__r.Stage__c
FROM Bulk_Import_Line__c
WHERE Successful_Import__c = false
AND Bulk_Import__r.Stage__c != 'Cancelled'
AND CreatedDate = LAST_N_DAYS:7
```

### Apex Code Examples

**Query with Bulkification**:
```apex
// Bulkified query for multiple Bulk Imports
Map<Id, Bulk_Import__c> bulkImportMap = new Map<Id, Bulk_Import__c>(
    [SELECT Id, Stage__c, Bulk_Import_Lines__c, 
            (SELECT Id, Successful_Import__c FROM Bulk_Import_Lines__r)
     FROM Bulk_Import__c
     WHERE Id IN :bulkImportIds]
);

// Process results
for (Bulk_Import__c bi : bulkImportMap.values()) {
    Integer successCount = 0;
    for (Bulk_Import_Line__c line : bi.Bulk_Import_Lines__r) {
        if (line.Successful_Import__c) {
            successCount++;
        }
    }
    // Compare with roll-up summary
    System.debug('Success count: ' + successCount);
}
```

---

**Document Version:** 1.0  
**Last Updated:** November 10, 2025  
**API Version:** 65.0
