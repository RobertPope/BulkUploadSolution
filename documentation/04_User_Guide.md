# User Guide: Bulk Import Solution

## Table of Contents

- [Introduction](#introduction)
- [Getting Started](#getting-started)
- [Step-by-Step Instructions](#step-by-step-instructions)
- [Best Practices](#best-practices)
- [Common Mistakes to Avoid](#common-mistakes-to-avoid)
- [FAQ](#faq)
- [Getting Help](#getting-help)

## Introduction

The Bulk Import Solution allows you to register multiple attendees for an event by uploading a CSV file. This guide will walk you through the complete process from start to finish.

### What You'll Need

- A Bulk Import record for your event
- A list of attendees with their information
- Microsoft Excel, Google Sheets, or any spreadsheet application
- Access to the CSV File Upload flow

### Process Overview

1. Create a Bulk Import record
2. Download the CSV template
3. Fill in attendee information
4. Upload the completed CSV
5. Monitor progress
6. Wait for administrator approval and processing

**Estimated Time**: 15-30 minutes depending on the number of attendees

## Getting Started

### Creating a Bulk Import Record

1. **Navigate to Bulk Imports**
   - Click the App Launcher (9 dots in upper left)
   - Search for "Bulk Imports"
   - Click on Bulk Imports

2. **Create New Record**
   - Click **New** button
   - Fill in required fields:
     - **Organization**: Select the organization/account for these registrations
     - **Event Name**: Select the event
     - **Ticket Type**: Choose the type of registration
     - **Order Type**: Select "Invoice" or "Receipt" (ask your administrator)
     - **Deadline for Bulk Import**: Enter the registration deadline
   
3. **Optional Fields**:
   - **Pass**: Select if registering for workshop passes
   - **Price Override**: Enter if using special pricing
   - **Source Code**: Enter if tracking marketing sources
   - **Additional Information**: Add any notes or special instructions

4. **Save the Record**
   - Click **Save**
   - Note the record number (e.g., BI-00000142)

**Important**: Write down or bookmark this record - you'll need it later!

## Step-by-Step Instructions

### Step 1: Download the CSV Template

1. **Open Your Bulk Import Record**
   - Navigate to your newly created Bulk Import record

2. **Click the Template Button**
   - Look in the upper right corner of the page
   - Click the **Template** button
   - A CSV file will automatically download to your computer
   - File name: `olcBulkImportCsvFile.csv`

3. **Locate the Downloaded File**
   - Check your Downloads folder
   - Move the file to a working location if desired

**What You'll See in the Template**:
- The first column (Bulk_Import) is pre-filled with your record ID
- Headers for attendee information
- 10 empty rows ready for data entry

### Step 2: Fill Out the CSV File

1. **Open the CSV File**
   - Double-click the downloaded file
   - Opens in Excel, Google Sheets, or default spreadsheet program

2. **Understand the Columns**

| Column | Required? | Description | Example |
|--------|-----------|-------------|---------|
| Bulk_Import | **Required** | Pre-filled with record ID | a0Q5e00000ABC123 |
| First_Name | Recommended | Attendee's first name | John |
| Last_Name | Recommended | Attendee's last name | Doe |
| Title | Optional | Job title | Senior Manager |
| Email | **Required** | Attendee's email address | john.doe@example.com |
| Industry_Type | Optional | Industry classification | Technology |
| Job_Role | Optional | Job role | Manager |
| Job_Function | Optional | Job function | IT |

3. **Enter Attendee Data**
   - Fill one row per attendee
   - **Do not change the Bulk_Import column** - it must stay the same for all rows
   - Add more rows if needed (beyond the 10 provided)
   - Ensure emails are valid and properly formatted

4. **Example Completed Row**:
   ```
   a0Q5e00000ABC123,John,Doe,Manager,john.doe@example.com,Technology,Manager,IT
   ```

5. **Save the File**
   - Save as CSV format (not Excel .xlsx)
   - Keep the same filename or rename as desired
   - Close the file when done

**Pro Tip**: If you have attendee data in another system, you can:
- Export from that system
- Copy/paste into the template columns
- Just ensure the Bulk_Import column is filled for every row

### Step 3: Upload the CSV File

1. **Navigate to CSV File Upload Flow**
   - Click the App Launcher
   - Search for "CSV File Upload"
   - Click on the CSV File Upload flow

2. **Read the Instructions**
   - The screen reminds you to use the template
   - Ensure you've completed the template

3. **Upload Your File**
   - Click **Upload Files** button or drag and drop
   - Select your completed CSV file
   - Wait for upload to complete (green checkmark appears)

4. **Submit**
   - Click the **Submit** button
   - Processing begins automatically
   - You'll see a confirmation message when complete

**What Happens Behind the Scenes**:
- The system reads your CSV file
- Creates a record for each attendee
- Matches or creates contact records
- Links everything to your Bulk Import

### Step 4: Review Your Import

1. **Return to Your Bulk Import Record**
   - Navigate back to your Bulk Import record
   - Refresh the page

2. **Check the Status**
   - **Stage** field should show "Import Successful"
   - **Bulk Import Lines** count should match your number of attendees
   - **Successful Imports** shows how many processed correctly

3. **Review the Bulk Import Lines**
   - Scroll down to **Bulk Import Lines** related list
   - Each attendee appears as a line item
   - Check that names and emails are correct

4. **Make Corrections if Needed**
   - If you spot errors, you can:
     - Edit individual Bulk Import Line records
     - Delete incorrect lines
     - Upload another CSV with additional attendees

### Step 5: Submit for Approval

When you're satisfied everything is correct:

1. **Click Submit for Approval Button**
   - Located in the upper right of the record
   - Click **Submit for Approval**

2. **Confirmation**
   - Stage updates to "Submitted for Approval"
   - Email notification sent to administrators
   - You'll receive confirmation

3. **What Happens Next**:
   - Administrator reviews your submission
   - They check for:
     - Data accuracy
     - Event capacity
     - Pricing
     - Compliance with policies
   - Approval typically takes 1-3 business days

### Step 6: Monitor Progress

**After submission, you can track progress by checking the Stage field:**

| Stage | Meaning | Your Action |
|-------|---------|-------------|
| Import Successful | CSV uploaded successfully | Submit for approval |
| Submitted for Approval | Awaiting administrator review | Wait |
| Approved | Administrator approved | Wait (automatic) |
| Create Orders | System creating orders | Wait (automatic) |
| Orders Created | Orders generated | Wait |
| Posting Orders | Administrator posting orders | Wait |
| Posted | Orders posted to accounting | Wait (automatic) |
| Completed | Process complete! | None - you're done! |

**You'll Receive Email Notifications For**:
- Submission confirmation
- Completion confirmation
- Any issues requiring your attention

## Best Practices

### Before You Start

1. **Verify Event Capacity**
   - Check with your administrator
   - Ensure event has enough available spots
   - Account for existing registrations

2. **Prepare Your Data**
   - Gather all attendee information first
   - Verify email addresses are correct
   - Check for duplicates in your list

3. **Test with Small Batch First**
   - For large imports (50+ attendees), consider:
   - Uploading 5-10 as a test
   - Verify everything works correctly
   - Then upload the remaining attendees

### Data Quality Tips

1. **Email Addresses**
   - Must be valid format (name@domain.com)
   - One email per attendee
   - System matches existing contacts by email
   - Invalid emails will cause issues later

2. **Names**
   - Use proper capitalization (John, not JOHN)
   - Include full first and last names
   - Avoid nicknames if possible

3. **Picklist Values**
   - Use exact values from dropdowns
   - Check spelling and capitalization
   - If unsure, leave blank rather than guess

4. **The Bulk_Import Column**
   - **Never change this value**
   - Must be the same for all rows
   - This links attendees to your import

### Timing Considerations

1. **Submit Early**
   - Don't wait until deadline day
   - Allow time for approval and corrections
   - Administrators may have questions

2. **Avoid Last-Minute Changes**
   - Once submitted, changes are harder
   - Plan for 3-5 days before event
   - Contact administrator for urgent changes

3. **Business Hours**
   - Administrators typically work business hours
   - Weekend submissions may wait until Monday
   - Plan accordingly

## Common Mistakes to Avoid

### ❌ Mistake: Changing the Bulk_Import ID

**Problem**: Editing the Bulk_Import column breaks the link to your record

**Solution**: Never modify this column - it must match your record ID exactly

---

### ❌ Mistake: Wrong File Format

**Problem**: Uploading Excel (.xlsx) instead of CSV

**Solution**: 
- Save file as "CSV (Comma delimited) (*.csv)"
- In Excel: File → Save As → Choose CSV format
- In Google Sheets: File → Download → Comma-separated values

---

### ❌ Mistake: Missing Required Fields

**Problem**: Blank Email or Bulk_Import columns

**Solution**:
- Email is required for every attendee
- Bulk_Import must be filled for every row
- First_Name and Last_Name highly recommended

---

### ❌ Mistake: Duplicate Attendees

**Problem**: Same person listed multiple times

**Solution**:
- Review your list before uploading
- Remove duplicates in spreadsheet
- System will match by email, may create duplicate orders

---

### ❌ Mistake: Invalid Picklist Values

**Problem**: Entering values that don't exist in system

**Solution**:
- Use exact spelling and capitalization
- Check with administrator for valid values
- Leave blank if unsure

---

### ❌ Mistake: Uploading Before Creating Bulk Import Record

**Problem**: No Bulk_Import ID to put in CSV

**Solution**:
- Always create Bulk Import record FIRST
- Download template SECOND
- Fill and upload THIRD

---

### ❌ Mistake: Not Reviewing Before Submitting

**Problem**: Errors discovered after approval

**Solution**:
- Always review the Bulk Import Lines list
- Check names, emails, counts
- Make corrections before clicking Submit for Approval

## FAQ

### General Questions

**Q: How many attendees can I import at once?**

A: There's no strict limit, but we recommend batches of 100 or fewer for best performance. For larger groups, consider splitting into multiple imports.

---

**Q: Can I upload multiple CSVs to the same Bulk Import?**

A: Yes! You can upload multiple times to add more attendees. Just use the same Bulk Import ID in each CSV.

---

**Q: What if I need to add more attendees after I've submitted for approval?**

A: Contact your administrator. They may need to send the import back for you to add attendees, or create a new Bulk Import for the additional people.

---

**Q: How long does the whole process take?**

A: Typical timeline:
- Creating record and uploading CSV: 15-30 minutes
- Administrator approval: 1-3 business days
- Order generation: Automatic (a few minutes)
- Order posting: 1-2 business days
- **Total: 3-7 business days**

---

**Q: Will attendees receive confirmation emails?**

A: Yes, unless "Do Not Send Attendee Communication" is checked. They'll receive emails after orders are posted.

---

### Technical Questions

**Q: What if someone's email changes after I submit?**

A: Contact your administrator immediately. Email changes after submission require manual updates.

---

**Q: How do I know if someone is already in the system as a contact?**

A: The system automatically matches by email address. If the email exists for that organization, the existing contact is used. If not, a new contact is created.

---

**Q: Can I delete a Bulk Import and start over?**

A: Yes, before submission you can delete and recreate. After submission, contact your administrator.

---

**Q: What if the CSV upload fails?**

A: Common reasons:
- File is still open in Excel (close it first)
- Wrong file format (must be .csv)
- Invalid Bulk_Import ID
- File corruption

Try downloading a fresh template and re-entering data.

---

**Q: Can I edit individual attendee records after upload?**

A: Yes, before submitting for approval:
- Navigate to the Bulk Import Line record
- Click Edit
- Make changes
- Save

After submission, contact your administrator for changes.

---

### Pricing Questions

**Q: How do I use special pricing?**

A: In the Bulk Import record:
- Check "Override Sale Price"
- Enter "Price Override" amount
- This applies to all attendees in this import

---

**Q: Can different attendees have different prices?**

A: Not within a single Bulk Import. For different prices, create separate Bulk Imports for each price point.

---

**Q: What if I don't know the price?**

A: Leave pricing fields blank - the system will use the default ticket price from the event.

---

## Getting Help

### If You Encounter Issues

1. **Review This Guide**
   - Check the Common Mistakes section
   - Review the step-by-step instructions
   - Consult the FAQ

2. **Check Your Data**
   - Verify CSV format is correct
   - Ensure all required fields are filled
   - Look for typos or formatting issues

3. **Contact Your Administrator**
   - Email: [Your Admin Email]
   - Phone: [Your Admin Phone]
   - Include:
     - Bulk Import record number
     - Description of the issue
     - Screenshot if helpful

### Support Resources

- **This User Guide**: Complete reference for the bulk import process
- **Administrator Guide**: Technical reference (for admins)
- **Training Videos**: [Link to videos if available]
- **Help Desk**: [Your org's help desk information]

### Reporting Bugs or Issues

If you discover a problem with the system:

1. Note the error message exactly
2. Document steps that led to the error
3. Include Bulk Import record number
4. Send to your administrator with details

---

## Quick Reference Card

### The Complete Process in 6 Steps

1. **Create** Bulk Import record → Save
2. **Download** Template button → Get CSV
3. **Fill** CSV with attendees → Save as CSV
4. **Upload** CSV File Upload flow → Submit
5. **Review** Bulk Import Lines → Check data
6. **Submit** Submit for Approval button → Done!

### Required Information

- ✅ Organization/Account
- ✅ Event
- ✅ Ticket Type
- ✅ Order Type
- ✅ Deadline
- ✅ Attendee emails
- ✅ Bulk Import ID (in CSV)

### Remember

- Create record BEFORE downloading template
- Never change Bulk_Import column
- Save as CSV, not Excel
- Review before submitting
- Allow 3-7 business days for completion

---

## Appendix: Sample CSV

Here's an example of a properly formatted CSV with 3 attendees:

```csv
Bulk_Import,First_Name,Last_Name,Title,Email,Industry_Type,Job_Role,Job_Function
a0Q5e00000ABC123,John,Doe,Senior Manager,john.doe@example.com,Technology,Manager,IT
a0Q5e00000ABC123,Jane,Smith,Director of Finance,jane.smith@example.com,Finance,Director,Finance
a0Q5e00000ABC123,Bob,Johnson,VP Operations,bob.johnson@example.com,Manufacturing,Executive,Operations
```

**Key Points**:
- All three rows have the same Bulk_Import ID
- Each person has unique email
- CSV format (commas between fields)
- No blank lines between data rows
- Header row is required

---

**Document Version:** 1.0  
**Last Updated:** November 10, 2025  
**Questions?** Contact your Salesforce administrator
