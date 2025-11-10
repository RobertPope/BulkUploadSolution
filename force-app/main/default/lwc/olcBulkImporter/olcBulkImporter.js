import { LightningElement, api, wire } from 'lwc';
import { getRecord } from 'lightning/uiRecordApi';

export default class OlcBulkImporter extends LightningElement {
    @api recordId;

    @wire(getRecord, { recordId: '$recordId', fields: [] })
    wireRecord({ data, error }) {
        if (data) {
            this.recordId = data.id;
        } else if (error) {
            console.error(error);
        }
    }

    downloadCSVFile() {
        let rowEnd = '\n';
        let csvString = '';

        // Add the header row
        const headers = [
            'Bulk_Import',
            'First_Name',
            'Last_Name',
            'Title',
            'Email',
            'Industry_Type',
            'Job_Role',
            'Job_Function',
            ...Array(4).fill(''),
        ];
        csvString += headers.join(',');
        csvString += rowEnd;

        // Add data rows
        for (let i = 0; i < 10; i++) {
            const rowData = [this.recordId, ...Array(9).fill('')];
            csvString += rowData.join(',');
            csvString += rowEnd;
        }

        // Creating anchor element to download
        let downloadElement = document.createElement('a');

        // This encodeURI encodes special characters, except: , / ? : @ & = + $ # (Use encodeURIComponent() to encode these characters).
        downloadElement.href = 'data:text/csv;charset=utf-8,' + encodeURI(csvString);
        downloadElement.target = '_self';
        // CSV File Name
        downloadElement.download = 'olcBulkImportCsvFile.csv';
        // The below statement is required if you are using the Firefox browser
        document.body.appendChild(downloadElement);
        // click() Javascript function to download CSV file
        downloadElement.click();
    }

    @api
    invoke() {
        this.downloadCSVFile();
    }
}