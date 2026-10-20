Google Apps Script: deploy receiver to email PDF

1. Open https://script.google.com and create a new project.
2. Create a file named `send_pdf.gs` and paste the contents of `gas/send_pdf.gs` from this repo.
3. Save the project. From the menu: Deploy → New deployment → select "Web app".
   - Description: Send report PDF
   - Execute as: Me
   - Who has access: Anyone
4. Deploy and copy the Web App URL (it looks like `https://script.google.com/macros/s/xxxxx/exec`).
   Note: This script saves PDFs to your Google Drive and sends emails using your account. When you authorize the script you'll be granting Drive and Gmail access.
5. In your site code, set `GAS_ENDPOINT` to that URL.

Notes & limitations:
- The script uses your Google account to send emails via GmailApp and to create files in Drive — daily quotas and Drive sharing rules apply.

Folder configuration (optional)
1. If you want reports saved into a specific Drive folder, create a folder in Google Drive named as desired (e.g., "NRI-Reports").
2. To get the folder ID: open the folder in Drive and copy the long ID from the URL (the part after `/folders/`).
3. Paste that ID into `calculators.js` at the `GAS_REPORT_FOLDER_ID` constant, or leave it blank to let the script create/use a folder named `NRI-Reports` in your Drive root.
4. Alternatively, send `folderId` in the POST body when calling the web app to target a specific folder per-request.
- Setting access to "Anyone" allows anonymous calls; for private usage choose a more restrictive option and add OAuth flows.
- HTML to PDF conversion is basic; for complex styles you may need to inline CSS or host a styled HTML template.
