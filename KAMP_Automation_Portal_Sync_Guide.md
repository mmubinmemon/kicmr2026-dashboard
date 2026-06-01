# KAMP 2026 - Automation Portal Sync & Data Integrity Handbook
*Technical Pair-Programming Reference Guide for KASBIT ORIC Director*

This reference document compiles the complete details, diagnoses, structural fixes, and step-by-step procedures implemented during our pair-programming session to optimize the **KAMP 2026 Conference Automation Portal**.

---

## 📖 Executive Technical Summary

We addressed critical operational challenges regarding the synchronization between your live **Google Sheet database** (including Google Form raw responses) and the offline **KAMP Web Dashboard (`index.html`)**.

### The Core Challenges & Solutions:

| Challenge | Root Cause | Technical Solution |
| :--- | :--- | :--- |
| **Silent Row Discarding** (8 Form responses missing in `index.html`) | Exact-match index lookups in `serveJsonEndpoint` (e.g., `.indexOf('Full Name')`) failed due to minor header variations. The dashboard (`app.js`) safety filter dropped these empty rows silently. | **Fuzzy Header Matcher**: Implemented a two-pass case-insensitive, space-trimmed helper `findColumnIndex` that successfully maps fields like `'Name'` and `'Email'`. |
| **Missing Phone Numbers** | The raw response synchronizer used a broad match pattern (`includes('number')`), which mistakenly targeted columns like `'Paper Number'` or `'Serial Number'` instead of `'Contact Number'`. | **Phone Extractor Filtering**: Narrowed phone column searches strictly to `['phone', 'contact', 'mobile', 'whatsapp', 'cell', 'tele']`. |
| **Mode & Track Mismatch** | Presentation modes like `'Physical Presentation'` or `'Online Presentation'` broke strict validation rules and caused visual filters in `app.js` to hide presenters. | **Field Normalizer**: Google Sheets sync dynamically normalizes preferences to exactly `'Physical'` or `'Online'` and auto-maps track names. |
| **Row-Scrambling in Steps 2 & 3** | Columns A-E in Step 2 and Columns A-D in Step 3 previously used live `=FILTER()` formulas. Changing Step 1 rows caused these to shift, while typed reviewer/room assignments remained static, scrambling data. | **Flat Statically Synced Upserts**: Removed dynamic formulas from Step 2 & 3 setup. Built `syncStep1ToStep2()` and `syncStep2ToStep3()` to programmatically upsert static rows, leaving manual columns 100% aligned. |
| **Accidental Overwrite Safety** | Logging into allowed account and accidentally clicking *"1. Initialize KAMP Tab Workflow"* immediately erased the entire reviewer database without warning. | **Administrative Password Safeguard**: Restricts execution strictly to `conference@kasbit.edu.pk` and prompts a double confirmation, followed by entering password `kasbit1234` to execute. |

---

## 🛠️ Complete Technical Handbook

### 1. Robust Google Apps Script Engine (`google_apps_script.js`)
Paste this code directly inside your sheet's Extensions > Apps Script editor:

```javascript
/**
 * KAMP 2026 - Unified Google Sheets & Peer Review Portal Apps Script Code
 */

// 1. GLOBAL WORKFLOW INITIALIZER & TOOLBAR MENU
function onOpen() {
  var ui = SpreadsheetApp.getUi();
  ui.createMenu('🚀 KAMP Admin Menu')
    .addItem('1. Initialize KAMP Tab Workflow', 'initializeKAMPWorkflow')
    .addItem('2. Sync All Workspace Data & Tabs', 'syncAllWorkspaceData')
    .addSeparator()
    .addItem('3. Send Bulk Acceptance Emails', 'sendBulkAcceptances')
    .addItem('4. Send Bulk Rejection & Desk Rejections', 'sendBulkRejections')
    .addItem('5. Send Reviewer Assignments', 'sendReviewerAssignments')
    .addItem('6. Send Full Paper & PPT Reminders', 'sendBulkReminders')
    .addToUi();
}

/**
 * Automatically creates and sets up the 4 sheets/tabs as per your workflow rules.
 */
function initializeKAMPWorkflow() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var ui = SpreadsheetApp.getUi();
  
  var email = Session.getActiveUser().getEmail();
  var allowedEmail = "conference@kasbit.edu.pk";
  
  if (email !== "" && email !== allowedEmail) {
    ui.alert('❌ Workspace Initialization Restricted', 
      'Workspace tab initialization is restricted strictly to the ORIC Director account (' + allowedEmail + ') to prevent accidental database overwrites.\n\nOther logged-in profiles cannot run this operation.', ui.ButtonSet.OK);
    return;
  }
  
  var confirm1 = ui.alert('⚠️ WARNING: Destructive Initialization Check', 
    'You are about to INITIALIZE/RESET all your conference workflow tabs (Step 1, Step 2, Step 3, KAMP_Config).\n\nThis action will clear all existing sheets and erase any manually assigned reviewers, recommendations, files, and scores!\n\nAre you absolutely sure you want to proceed?', ui.ButtonSet.YES_NO);
    
  if (confirm1 !== ui.Button.YES) return;
  
  var confirm2 = ui.alert('🚨 FINAL WARNING',
    'Are you double-sure? Once wiped, your reviewer data CANNOT be recovered without spreadsheet version history.\n\nClick YES to proceed to authentication, or NO to cancel.', ui.ButtonSet.YES_NO);
    
  if (confirm2 !== ui.Button.YES) return;
  
  var promptRes = ui.prompt('🔒 Administrative Authentication Required', 
    'Please enter the administrative password to authorize workspace initialization:', ui.ButtonSet.OK_CANCEL);
    
  if (promptRes.getSelectedButton() === ui.Button.OK) {
    var password = promptRes.getResponseText();
    if (password !== "kasbit1234") {
      ui.alert('❌ Invalid Administrative Password', 'The password entered is incorrect. Workspace initialization has been safely aborted.', ui.ButtonSet.OK);
      return;
    }
  } else {
    return;
  }
  
  // 1. Raw Responses Tab
  var rawSheet = ss.getSheetByName('Raw Responses');
  if (!rawSheet) {
    rawSheet = ss.getSheets()[0];
    rawSheet.setName('Raw Responses');
  }
  setupRawResponsesSheet(rawSheet);
  
  // 2. Step 1: Review Tab
  var step1Sheet = ss.getSheetByName('Step 1: Review');
  if (!step1Sheet) step1Sheet = ss.insertSheet('Step 1: Review');
  setupStep1Sheet(step1Sheet);
  
  // 3. Step 2: Review & Tracking Tab
  var step2Sheet = ss.getSheetByName('Step 2: Review & Tracking');
  if (!step2Sheet) step2Sheet = ss.insertSheet('Step 2: Review & Tracking');
  setupStep2Sheet(step2Sheet);
  
  // 4. Step 3: Final Accepted Tab
  var step3Sheet = ss.getSheetByName('Step 3: Final Accepted');
  if (!step3Sheet) step3Sheet = ss.insertSheet('Step 3: Final Accepted');
  setupStep3Sheet(step3Sheet);
  
  // 5. KAMP_Config Tab
  var configSheet = ss.getSheetByName('KAMP_Config');
  if (!configSheet) configSheet = ss.insertSheet('KAMP_Config');
  setupConfigSheet(configSheet);
  
  ui.alert('Success!', 'KAMP 5-Stage Operational Workspace (including the KAMP_Config sheet) has been successfully initialized!', ui.ButtonSet.OK);
}

function setupRawResponsesSheet(sheet) {
  var lastCol = sheet.getLastColumn();
  var data = sheet.getDataRange().getValues();
  var headers = data[0] || [];
  
  var refIdx = headers.indexOf('KAMP_Reference');
  var deskRejectIdx = headers.indexOf('KAMP_DeskReject');
  var notesIdx = headers.indexOf('KAMP_DeskRejectNotes');
  var logIdx = headers.indexOf('KAMP_DeskRejectEmailLog');

  if (refIdx === -1) {
    sheet.getRange(1, lastCol + 1).setValue('KAMP_Reference').setFontWeight('bold');
    lastCol++;
  }
  if (deskRejectIdx === -1) {
    sheet.getRange(1, lastCol + 1).setValue('KAMP_DeskReject').setFontWeight('bold');
    var range = sheet.getRange(2, lastCol + 1, 1000, 1);
    var rule = SpreadsheetApp.newDataValidation().requireValueInList(['No', 'Yes'], true).build();
    range.setDataValidation(rule);
    lastCol++;
  }
  if (notesIdx === -1) {
    sheet.getRange(1, lastCol + 1).setValue('KAMP_DeskRejectNotes').setFontWeight('bold');
    lastCol++;
  }
  if (logIdx === -1) {
    sheet.getRange(1, lastCol + 1).setValue('KAMP_DeskRejectEmailLog').setFontWeight('bold');
  }
}

function setupStep1Sheet(sheet) {
  sheet.clear();
  var headers = ['KICMR ID', 'Salutation', 'Full Name', 'Email Address', 'Contact Number', 'Institution / Affiliation', 'Paper Title', 'Track', 'Preference', 'Review Status', 'Rejection / Feedback Notes', 'Email Dispatch Log', 'Reference / Source', 'Abstract Link'];
  sheet.appendRow(headers);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#1e293b').setFontColor('#ffffff');
  
  var statusRange = sheet.getRange("J2:J200");
  var statusRule = SpreadsheetApp.newDataValidation().requireValueInList(['Under Review', 'Tentative Accept', 'Reject'], true).setAllowInvalid(false).build();
  statusRange.setDataValidation(statusRule);
  
  var salRange = sheet.getRange("B2:B200");
  var salRule = SpreadsheetApp.newDataValidation().requireValueInList(['Mr.', 'Ms.', 'Dr.', 'Prof.'], true).setAllowInvalid(false).build();
  salRange.setDataValidation(salRule);

  var prefRange = sheet.getRange("I2:I200");
  var prefRule = SpreadsheetApp.newDataValidation().requireValueInList(['Physical', 'Online'], true).setAllowInvalid(false).build();
  prefRange.setDataValidation(prefRule);
}

function setupStep2Sheet(sheet) {
  sheet.clear();
  var headers = ['KICMR ID', 'Full Name', 'Email Address', 'Paper Title', 'Abstract Link', 'Full Paper Link', 'PPT Slides Link', 'Assigned Reviewer Name', 'Reviewer Email', 'Review Dispatch Status', 'Reviewer Recommendation', 'Reviewer Feedback Remarks'];
  sheet.appendRow(headers);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#7c3aed').setFontColor('#ffffff');
  
  var dispatchRange = sheet.getRange("J2:J200");
  var dispatchRule = SpreadsheetApp.newDataValidation().requireValueInList(['Not Assigned', 'Sent to Reviewer', 'Review Completed'], true).build();
  dispatchRange.setDataValidation(dispatchRule);

  var recRange = sheet.getRange("K2:K200");
  var recRule = SpreadsheetApp.newDataValidation().requireValueInList(['Pending', 'Accept', 'Minor Revision', 'Major Revision', 'Reject'], true).build();
  recRange.setDataValidation(recRule);
}

function setupStep3Sheet(sheet) {
  sheet.clear();
  var headers = ['KICMR ID', 'Full Name', 'Email Address', 'Paper Title', 'Subject Track', 'Session Assignment (Room & Time)', 'Certificate Dispatch Status'];
  sheet.appendRow(headers);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#059669').setFontColor('#ffffff');
}

function setupConfigSheet(sheet) {
  sheet.clear();
  var headers = ['Configuration Setting', 'Value', 'Instructions'];
  sheet.appendRow(headers);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#475569').setFontColor('#ffffff');
  
  sheet.appendRow([
    'KAMP Web App URL',
    '',
    'Paste your deployed Google Web App URL here (starts with https://script.google.com/macros/s/...) to ensure reviewer assignment emails carry clickable reviewer portal links.'
  ]);
  sheet.setColumnWidth(1, 200);
  sheet.setColumnWidth(2, 450);
  sheet.setColumnWidth(3, 400);
  sheet.getRange("A1:C2").setWrap(true);
}

// 2. FUZZY HEADER LOOKUP UTILITY
function findColumnIndex(headers, possibleNames) {
  if (!headers || !possibleNames) return -1;
  // Exact match pass
  for (var i = 0; i < headers.length; i++) {
    var h = headers[i].toString().toLowerCase().trim();
    if (!h) continue;
    for (var j = 0; j < possibleNames.length; j++) {
      var pat = possibleNames[j].toLowerCase().trim();
      if (h === pat) return i;
    }
  }
  // Substring match pass
  for (var i = 0; i < headers.length; i++) {
    var h = headers[i].toString().toLowerCase().trim();
    if (!h) continue;
    for (var j = 0; j < possibleNames.length; j++) {
      var pat = possibleNames[j].toLowerCase().trim();
      if (pat.length <= 2) continue;
      if (h.indexOf(pat) !== -1) return i;
    }
  }
  return -1;
}

// 3. SYNCHRONIZE RAW RESPONSES (WITH DESK REJECT)
function syncRawResponses() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var rawSheet = ss.getSheetByName('Raw Responses');
  var reviewSheet = ss.getSheetByName('Step 1: Review');
  
  if (!rawSheet || !reviewSheet) {
    SpreadsheetApp.getUi().alert('Error', 'Please initialize the workspace tabs first!', SpreadsheetApp.getUi().ButtonSet.OK);
    return;
  }
  
  var rawData = rawSheet.getDataRange().getValues();
  var reviewData = reviewSheet.getDataRange().getValues();
  
  var rawHeaders = rawData[0];
  var reviewHeaders = reviewData[0] || [];
  
  var reviewPhoneIdx = findColumnIndex(reviewHeaders, ['Contact Number', 'Phone', 'Mobile', 'Contact No']);
  if (reviewPhoneIdx === -1) {
    reviewSheet.insertColumnsBefore(5, 1);
    reviewSheet.getRange(1, 5).setValue('Contact Number').setFontWeight('bold');
    reviewData = reviewSheet.getDataRange().getValues();
    reviewHeaders = reviewData[0];
    reviewPhoneIdx = 4;
  }
  
  var reviewEmailIdx = findColumnIndex(reviewHeaders, ['Email Address', 'Email', 'e-mail']);
  var reviewAbstractIdx = findColumnIndex(reviewHeaders, ['Abstract Link', 'Abstract', 'document link']);
  
  var emailColIdx = findColumnIndex(rawHeaders, ['Email Address', 'Email', 'e-mail', 'email id']);
  var nameColIdx = findColumnIndex(rawHeaders, ['Full Name', 'Name', 'Presenter Name', 'Author Name', 'Author']);
  var titleColIdx = findColumnIndex(rawHeaders, ['Paper Title', 'Title of Paper', 'Title', 'Topic', 'Research Title']);
  var phoneColIdx = findColumnIndex(rawHeaders, ['Contact Number', 'Phone Number', 'Phone', 'Mobile', 'WhatsApp', 'Cell', 'Tele']);
  var affiliationColIdx = findColumnIndex(rawHeaders, ['Institution', 'Affiliation', 'Organization', 'University', 'Dept']);
  var trackColIdx = findColumnIndex(rawHeaders, ['Track', 'Discipline', 'Subject Track', 'Theme']);
  var prefColIdx = findColumnIndex(rawHeaders, ['Preference', 'Mode', 'Presentation Mode', 'Presentation Preference']);
  var fileColIdx = findColumnIndex(rawHeaders, ['Upload Abstract', 'Upload File', 'Upload', 'File', 'Abstract', 'Document', 'Manuscript']);
  
  var deskRejectColIdx = findColumnIndex(rawHeaders, ['KAMP_DeskReject', 'DeskReject', 'Desk Reject']);
  var refColIdx = findColumnIndex(rawHeaders, ['KAMP_Reference', 'Reference / Source', 'Reference', 'Source', 'Referral']);
  
  if (emailColIdx === -1 || nameColIdx === -1 || titleColIdx === -1) {
    SpreadsheetApp.getUi().alert('Error', 'Could not auto-detect Name, Email, or Paper Title columns in Raw Responses!', SpreadsheetApp.getUi().ButtonSet.OK);
    return;
  }
  
  var existingEmailRows = {};
  for (var j = 1; j < reviewData.length; j++) {
    var existingEmail = reviewEmailIdx !== -1 ? reviewData[j][reviewEmailIdx] : null;
    if (existingEmail) {
      existingEmailRows[existingEmail.toString().toLowerCase().trim()] = j + 1;
    }
  }
  
  var newRowsCount = 0;
  var updatedRowsCount = 0;
  var deskRejectedCount = 0;
  
  for (var i = 1; i < rawData.length; i++) {
    var email = rawData[i][emailColIdx].toString().toLowerCase().trim();
    if (!email) continue;
    
    var isDeskRejected = deskRejectColIdx !== -1 && rawData[i][deskRejectColIdx] === 'Yes';
    if (isDeskRejected) {
      deskRejectedCount++;
      continue;
    }
    
    var phone = phoneColIdx !== -1 ? rawData[i][phoneColIdx] : '';
    if (phone) phone = phone.toString().trim();
    
    var abstractLink = (fileColIdx !== -1 && rawData[i][fileColIdx]) ? rawData[i][fileColIdx] : '';
    
    var emailKey = email.toLowerCase().trim();
    var existingRow = existingEmailRows[emailKey];
    
    if (existingRow) {
      var currentPhone = reviewPhoneIdx !== -1 ? reviewSheet.getRange(existingRow, reviewPhoneIdx + 1).getValue().toString().trim() : '';
      var phoneUpdated = false;
      if (!currentPhone && phone && reviewPhoneIdx !== -1) {
        reviewSheet.getRange(existingRow, reviewPhoneIdx + 1).setValue(phone);
        phoneUpdated = true;
      }
      
      var currentAbstract = reviewAbstractIdx !== -1 ? reviewSheet.getRange(existingRow, reviewAbstractIdx + 1).getValue().toString().trim() : '';
      var abstractUpdated = false;
      if (!currentAbstract && abstractLink && reviewAbstractIdx !== -1) {
        reviewSheet.getRange(existingRow, reviewAbstractIdx + 1).setValue(abstractLink);
        abstractUpdated = true;
      }
      
      if (phoneUpdated || abstractUpdated) updatedRowsCount++;
      continue;
    }
    
    var fullName = rawData[i][nameColIdx] || 'Presenter Name';
    var paperTitle = rawData[i][titleColIdx] || 'Research Paper Title';
    var affiliation = affiliationColIdx !== -1 ? rawData[i][affiliationColIdx] : 'KASBIT';
    var track = trackColIdx !== -1 ? rawData[i][trackColIdx] : 'Management Sciences';
    var pref = prefColIdx !== -1 ? rawData[i][prefColIdx] : 'Physical';
    
    if (pref) {
      var prefLower = pref.toString().toLowerCase().trim();
      if (prefLower.indexOf('physical') !== -1) pref = 'Physical';
      else if (prefLower.indexOf('online') !== -1) pref = 'Online';
      else pref = 'Physical';
    } else {
      pref = 'Physical';
    }
    
    var ref = 'Direct';
    if (refColIdx !== -1 && rawData[i][refColIdx]) {
      ref = rawData[i][refColIdx];
    } else {
      var rawRefColIdx = findColumnIndex(rawHeaders, ['Reference', 'Source', 'Referral', 'hear']);
      if (rawRefColIdx !== -1 && rawData[i][rawRefColIdx]) ref = rawData[i][rawRefColIdx];
    }
    
    var salutation = 'Mr.';
    if (fullName.toLowerCase().includes('dr.')) salutation = 'Dr.';
    else if (fullName.toLowerCase().includes('prof.')) salutation = 'Prof.';
    
    var newRow = [];
    reviewHeaders.forEach(function(header) {
      if (header === 'KICMR ID') newRow.push('');
      else if (header === 'Salutation') newRow.push(salutation);
      else if (header === 'Full Name') newRow.push(fullName);
      else if (header === 'Email Address') newRow.push(rawData[i][emailColIdx]);
      else if (header === 'Contact Number') newRow.push(phone);
      else if (header === 'Institution / Affiliation') newRow.push(affiliation);
      else if (header === 'Paper Title') newRow.push(paperTitle);
      else if (header === 'Track') newRow.push(track);
      else if (header === 'Preference') newRow.push(pref);
      else if (header === 'Review Status') newRow.push('Under Review');
      else if (header === 'Rejection / Feedback Notes') newRow.push('');
      else if (header === 'Email Dispatch Log') newRow.push('Waiting for review...');
      else if (header === 'Reference / Source') newRow.push(ref);
      else if (header === 'Abstract Link') newRow.push(abstractLink);
      else newRow.push('');
    });
    
    reviewSheet.appendRow(newRow);
    existingEmailRows[emailKey] = reviewSheet.getLastRow();
    newRowsCount++;
  }
  
  SpreadsheetApp.getUi().alert('Synchronization Complete!', newRowsCount + ' new rows synced.', SpreadsheetApp.getUi().ButtonSet.OK);
}

// 4. WEB APP & JSON ROUTING ENGINE
function doGet(e) {
  var action = e && e.parameter ? e.parameter.action : '';
  if (action === 'review') {
    var id = e.parameter.id;
    var reviewer = e.parameter.reviewer || 'Internal Reviewer';
    return renderReviewerPortal(id, reviewer);
  }
  return serveJsonEndpoint();
}

function serveJsonEndpoint() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Step 1: Review');
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Sheet not initialized' })).setMimeType(ContentService.MimeType.JSON);
  }
  
  var data = sheet.getDataRange().getValues();
  var rawSheet = ss.getSheetByName('Raw Responses');
  
  var deskRejectsCount = 0;
  if (rawSheet) {
    var rawData = rawSheet.getDataRange().getValues();
    var headers = rawData[0];
    var deskCol = findColumnIndex(headers, ['KAMP_DeskReject', 'DeskReject', 'Desk Reject']);
    if (deskCol !== -1) {
      for (var r = 1; r < rawData.length; r++) {
        if (rawData[r][deskCol] === 'Yes') deskRejectsCount++;
      }
    }
  }
  
  var step1Headers = data[0];
  var idIdx = findColumnIndex(step1Headers, ['KICMR ID', 'ID', 'Seq ID']);
  var salutationIdx = findColumnIndex(step1Headers, ['Salutation', 'Title', 'Honorific']);
  var nameIdx = findColumnIndex(step1Headers, ['Full Name', 'Name', 'Presenter Name', 'Author Name', 'Author']);
  var emailIdx = findColumnIndex(step1Headers, ['Email Address', 'Email', 'e-mail', 'email id']);
  var phoneIdx = findColumnIndex(step1Headers, ['Contact Number', 'Phone Number', 'Phone', 'Mobile', 'WhatsApp', 'Cell', 'Tele']);
  var affiliationIdx = findColumnIndex(step1Headers, ['Institution / Affiliation', 'Institution', 'Affiliation', 'Organization', 'University']);
  var titleIdx = findColumnIndex(step1Headers, ['Paper Title', 'Title of Paper', 'Title', 'Topic', 'Research Title']);
  var trackIdx = findColumnIndex(step1Headers, ['Track', 'Discipline', 'Subject Track', 'Theme']);
  var prefIdx = findColumnIndex(step1Headers, ['Preference', 'Mode', 'Presentation Mode', 'Presentation Preference']);
  var refIdx = findColumnIndex(step1Headers, ['Reference / Source', 'Reference', 'Source', 'Referral']);
  var statusIdx = findColumnIndex(step1Headers, ['Review Status', 'Status', 'ReviewStatus']);
  
  var presentersList = [];
  for (var i = 1; i < data.length; i++) {
    var id = idIdx !== -1 ? data[i][idIdx] : '';
    var name = nameIdx !== -1 ? data[i][nameIdx] : '';
    if (name && name !== "") {
      var rawPref = prefIdx !== -1 ? data[i][prefIdx] || 'Physical' : 'Physical';
      var normalizedPref = 'Physical';
      if (rawPref) {
        var rawPrefLower = rawPref.toString().toLowerCase().trim();
        if (rawPrefLower.indexOf('physical') !== -1) normalizedPref = 'Physical';
        else if (rawPrefLower.indexOf('online') !== -1) normalizedPref = 'Online';
      }
      
      presentersList.push({
        id: id || `pending-kicmr-${i}`,
        salutation: salutationIdx !== -1 ? data[i][salutationIdx] || 'Mr.' : 'Mr.',
        name: name,
        email: emailIdx !== -1 ? data[i][emailIdx] || '' : '',
        phone: phoneIdx !== -1 ? data[i][phoneIdx] || '' : '',
        affiliation: affiliationIdx !== -1 ? data[i][affiliationIdx] || 'KASBIT' : 'KASBIT',
        paperTitle: titleIdx !== -1 ? data[i][titleIdx] || 'Research Paper Title' : 'Research Paper Title',
        track: trackIdx !== -1 ? data[i][trackIdx] || 'Management Sciences' : 'Management Sciences',
        preference: normalizedPref,
        reference: refIdx !== -1 ? data[i][refIdx] || 'Direct' : 'Direct',
        status: statusIdx !== -1 ? (data[i][statusIdx] === 'Reject' ? 'Rejected' : (id ? 'Accepted' : 'Registered')) : 'Registered'
      });
    }
  }
  
  // Merge reviewer updates from Step 2
  var trackSheet = ss.getSheetByName('Step 2: Review & Tracking');
  if (trackSheet) {
    var trackData = trackSheet.getDataRange().getValues();
    for (var j = 1; j < trackData.length; j++) {
      var tId = trackData[j][0];
      if (tId) {
        var matchIdx = presentersList.findIndex(function(p) { return p.id === tId; });
        if (matchIdx !== -1) {
          presentersList[matchIdx].abstractLink = trackData[j][4] || '';
          presentersList[matchIdx].paperLink = trackData[j][5] || '';
          presentersList[matchIdx].slidesLink = trackData[j][6] || '';
          presentersList[matchIdx].reviewerName = trackData[j][7] || '';
          presentersList[matchIdx].reviewerRecommendation = trackData[j][10] || '';
          
          if (trackData[j][5] !== "" && trackData[j][6] !== "") {
            presentersList[matchIdx].status = 'Slides Submitted';
          } else if (trackData[j][5] !== "") {
            presentersList[matchIdx].status = 'Paper Submitted';
          }
          if (trackData[j][10] === 'Accept') {
            presentersList[matchIdx].status = 'Presented';
          }
        }
      }
    }
  }
  
  var responsePayload = {
    status: "success",
    deskRejectsCount: deskRejectsCount,
    data: presentersList
  };
  
  return ContentService.createTextOutput(JSON.stringify(responsePayload)).setMimeType(ContentService.MimeType.JSON);
}

// 5. STATIC UPSERT SYNCHRONIZERS (PROTECTS FROM SCRAMBLING)
function syncStep1ToStep2() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var step1 = ss.getSheetByName('Step 1: Review');
  var step2 = ss.getSheetByName('Step 2: Review & Tracking');
  if (!step1 || !step2) return;
  
  if (step2.getRange("A2").getFormula() !== "") {
    var lastRow2 = step2.getLastRow();
    if (lastRow2 >= 2) {
      var flatValues = step2.getRange(2, 1, lastRow2 - 1, 5).getValues();
      step2.getRange(2, 1, lastRow2 - 1, 5).clearContent();
      step2.getRange(2, 1, lastRow2 - 1, 5).setValues(flatValues);
    }
  }
  
  var step1Data = step1.getDataRange().getValues();
  var step2Data = step2.getDataRange().getValues();
  var step1Headers = step1Data[0];
  
  var s1IdIdx = findColumnIndex(step1Headers, ['KICMR ID', 'ID', 'Seq ID']);
  var s1SalutationIdx = findColumnIndex(step1Headers, ['Salutation', 'Title', 'Honorific']);
  var s1NameIdx = findColumnIndex(step1Headers, ['Full Name', 'Name', 'Presenter Name', 'Author Name', 'Author']);
  var s1EmailIdx = findColumnIndex(step1Headers, ['Email Address', 'Email', 'e-mail', 'email id']);
  var s1TitleIdx = findColumnIndex(step1Headers, ['Paper Title', 'Title of Paper', 'Title', 'Topic', 'Research Title']);
  var s1StatusIdx = findColumnIndex(step1Headers, ['Review Status', 'Status', 'ReviewStatus']);
  var s1AbstractIdx = findColumnIndex(step1Headers, ['Abstract Link', 'Abstract', 'Document Link']);
  
  if (s1IdIdx === -1 || s1EmailIdx === -1 || s1StatusIdx === -1) return;
  
  var highestSeq = 0;
  for (var k = 1; k < step1Data.length; k++) {
    var existingId = step1Data[k][s1IdIdx];
    if (existingId && existingId.toString().startsWith('kicmr-26-')) {
      var seq = parseInt(existingId.split('-')[2]);
      if (!isNaN(seq) && seq > highestSeq) highestSeq = seq;
    }
  }
  
  var step2Keys = {};
  for (var r = 1; r < step2Data.length; r++) {
    var tId = step2Data[r][0];
    if (tId) step2Keys[tId.toString().trim()] = r + 1;
  }
  
  for (var i = 1; i < step1Data.length; i++) {
    var kicmrId = step1Data[i][s1IdIdx];
    var salutation = s1SalutationIdx !== -1 ? step1Data[i][s1SalutationIdx] || 'Mr.' : 'Mr.';
    var name = s1NameIdx !== -1 ? step1Data[i][s1NameIdx] : '';
    var email = step1Data[i][s1EmailIdx];
    var paperTitle = s1TitleIdx !== -1 ? step1Data[i][s1TitleIdx] : 'Research Title';
    var status = step1Data[i][s1StatusIdx];
    var abstractLink = s1AbstractIdx !== -1 ? step1Data[i][s1AbstractIdx] || '' : '';
    
    if (status === 'Tentative Accept') {
      if (!kicmrId) {
        highestSeq++;
        var seqStr = highestSeq.toString();
        while (seqStr.length < 3) seqStr = '0' + seqStr;
        kicmrId = 'kicmr-26-' + seqStr;
        step1.getRange(i + 1, s1IdIdx + 1).setValue(kicmrId);
        step1Data[i][s1IdIdx] = kicmrId;
      }
      
      var key = kicmrId.toString().trim();
      var nameWithSal = (salutation ? salutation + " " : "") + name;
      
      if (step2Keys[key]) {
        var rowNum = step2Keys[key];
        step2.getRange(rowNum, 2).setValue(nameWithSal);
        step2.getRange(rowNum, 3).setValue(email);
        step2.getRange(rowNum, 4).setValue(paperTitle);
        step2.getRange(rowNum, 5).setValue(abstractLink);
      } else {
        var newRow = [kicmrId, nameWithSal, email, paperTitle, abstractLink, '', '', '', '', 'Not Assigned', 'Pending', ''];
        step2.appendRow(newRow);
        step2Keys[key] = step2.getLastRow();
      }
    }
  }
}

function syncStep2ToStep3() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var step1 = ss.getSheetByName('Step 1: Review');
  var step2 = ss.getSheetByName('Step 2: Review & Tracking');
  var step3 = ss.getSheetByName('Step 3: Final Accepted');
  if (!step2 || !step3) return;
  
  if (step3.getRange("A2").getFormula() !== "") {
    var lastRow3 = step3.getLastRow();
    if (lastRow3 >= 2) {
      var flatValues = step3.getRange(2, 1, lastRow3 - 1, 4).getValues();
      step3.getRange(2, 1, lastRow3 - 1, 4).clearContent();
      step3.getRange(2, 1, lastRow3 - 1, 4).setValues(flatValues);
    }
  }
  
  var step1Data = step1 ? step1.getDataRange().getValues() : [];
  var step2Data = step2.getDataRange().getValues();
  var step3Data = step3.getDataRange().getValues();
  var step1Headers = step1Data[0];
  
  var s1IdIdx = findColumnIndex(step1Headers, ['KICMR ID', 'ID', 'Seq ID']);
  var s1TrackIdx = findColumnIndex(step1Headers, ['Track', 'Discipline', 'Subject Track', 'Theme']);
  
  if (s1IdIdx === -1 || s1TrackIdx === -1) return;
  
  var trackLookup = {};
  for (var k = 1; k < step1Data.length; k++) {
    var id = step1Data[k][s1IdIdx];
    var track = step1Data[k][s1TrackIdx];
    if (id) trackLookup[id.toString().trim()] = track || 'Management Sciences';
  }
  
  var step3Keys = {};
  for (var r = 1; r < step3Data.length; r++) {
    var tId = step3Data[r][0];
    if (tId) step3Keys[tId.toString().trim()] = r + 1;
  }
  
  for (var i = 1; i < step2Data.length; i++) {
    var kicmrId = step2Data[i][0];
    var name = step2Data[i][1];
    var email = step2Data[i][2];
    var paperTitle = step2Data[i][3];
    var recommendation = step2Data[i][10];
    
    if (kicmrId && recommendation === 'Accept') {
      var key = kicmrId.toString().trim();
      var track = trackLookup[key] || 'Management Sciences';
      
      if (step3Keys[key]) {
        var rowNum = step3Keys[key];
        step3.getRange(rowNum, 2).setValue(name);
        step3.getRange(rowNum, 3).setValue(email);
        step3.getRange(rowNum, 4).setValue(paperTitle);
        step3.getRange(rowNum, 5).setValue(track);
      } else {
        var newRow = [kicmrId, name, email, paperTitle, track, '', 'Pending'];
        step3.appendRow(newRow);
        step3Keys[key] = step3.getLastRow();
      }
    }
  }
}

function syncAllWorkspaceData() {
  var ui = SpreadsheetApp.getUi();
  try {
    syncRawResponses();
    syncStep1ToStep2();
    syncStep2ToStep3();
    ui.alert('🔄 Synchronisation Finished Successfully!', 'All sheets statically synchronized with data integrity fully locked.', ui.ButtonSet.OK);
  } catch(e) {
    ui.alert('❌ Sync Warning', e.toString(), ui.ButtonSet.OK);
  }
}
```

---

### 2. Frontend Interface Sync Overhaul (`app.js`)
Here is the robust mapping block now active in `app.js` under the `"Cloud Sync"` trigger:

```javascript
// Map retrieved attributes to local schema
const cloudPresenters = [];
let skippedRowsCount = 0;

rows.forEach((row, idx) => {
    const name = row.name || row.fullName || '';
    const email = row.email || '';
    
    // Check if the critical properties are present
    if (!name || !email) {
        console.warn(`Cloud Sync Warning: Skipped row index ${idx} due to missing Name ("${name}") or Email ("${email}").`, row);
        skippedRowsCount++;
        return;
    }
    
    cloudPresenters.push({
        id: row.id || `kicmr-cloud-${idx}-${Date.now().toString(36)}`,
        salutation: row.salutation || row.title || 'Mr.',
        name: name,
        email: email,
        phone: row.phone || row.mobile || row.contact || '', // Case fallback support
        affiliation: row.affiliation || row.institution || 'KASBIT',
        paperTitle: row.paperTitle || row.titleOfPaper || 'Research Paper Title',
        track: row.track || row.discipline || 'Management Sciences',
        preference: row.preference || row.mode || 'Physical',
        reference: row.reference || row.source || 'Direct',
        status: row.status || 'Registered',
        sessionSlot: row.sessionSlot || '',
        sessionTrack: row.sessionTrack || ''
    });
});

if (cloudPresenters.length > 0) {
    // Merge updates into offline database (matching emails to avoid duplicate additions)
    cloudPresenters.forEach(newP => {
        const dupIdx = presenters.findIndex(existingP => existingP.email.toLowerCase() === newP.email.toLowerCase());
        if (dupIdx !== -1) {
            presenters[dupIdx] = { ...presenters[dupIdx], ...newP, id: presenters[dupIdx].id };
        } else {
            presenters.push(newP);
        }
    });

    saveDatabase();
    
    let alertMsg = `Real-time Cloud Sync Completed! Synchronized ${cloudPresenters.length} rows directly from your Google Sheet.`;
    if (skippedRowsCount > 0) {
        alertMsg += `\n\n⚠️ Note: ${skippedRowsCount} rows were skipped because they lacked a valid Name or Email field (see developer console for details).`;
    }
    alert(alertMsg);
    
    renderPresentersTable();
    updateDashboardData();
} else {
    alert(`We found the cloud URL, but 0 rows could be parsed with valid Name and Email fields.\nSkipped rows count: ${skippedRowsCount}`);
}
```

---

## 📋 Comprehensive Deployment & Verification Protocol

Follow these exact steps to verify the operational state of the synchronization pipelines:

### Phase 1: Redeploy Web App (Crucial Google Sheets Rule)
Simply saving changes inside Apps Script **does not** push them to the Web App URL. You must publish a new deployment:
1. Open your Google Sheet.
2. Select **Extensions** > **Apps Script**.
3. Confirm that the new `google_apps_script.js` code is pasted. Click the **Save** (floppy disk) icon.
4. Click the **Deploy** button (top right) and select **Manage Deployments**.
5. Click the **pencil (Edit) icon** next to your active deployment.
6. Under "Version", select **New Version**.
7. Ensure "Who has access" is set strictly to **Anyone** (this enables dashboard cross-origin calls).
8. Click **Deploy**.
9. Copy the new **Web App URL** provided.

### Phase 2: Heal Sheet Database In-Place
1. In your Google Sheet, select **🚀 KAMP Admin Menu** > **2. Sync All Workspace Data & Tabs**.
2. Confirm the spreadsheet populates all phone numbers and abstract links, inserting a dynamic `'Contact Number'` column safely if needed.

### Phase 3: Sync Visual Dashboard
1. Open your local visual dashboard (`index.html`) in your Chrome browser.
2. In the header bar input field, paste your copied **Web App URL**.
3. Click **Sync Google Sheet**.
4. Confirm that **all 8-10 raw responses are now integrated perfectly**, displaying correct phone numbers, tracks, and modes!

---
*End of Reference Guide. Document saved in the KICMR Workspace.*
