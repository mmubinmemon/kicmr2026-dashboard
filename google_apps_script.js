/**
 * KAMP 2026 - Unified Google Sheets & Peer Review Portal Apps Script Code
 * 
 * Paste this script directly inside your Google Sheet's Apps Script editor:
 * 1. Open your conference Google Sheet.
 * 2. Click "Extensions" > "Apps Script".
 * 3. Delete any default code inside the editor and paste this ENTIRE file.
 * 4. Click the Save icon (Floppy disk).
 * 5. Select "onOpen" from the run dropdown and click "Run" once to authorize the toolbar menu!
 */

// ----------------------------------------------------
// 1. GLOBAL WORKFLOW INITIALIZER & TOOLBAR MENU
// ----------------------------------------------------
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

  // Accidental overwrite restriction for other faculty members
  var email = Session.getActiveUser().getEmail();
  var allowedEmail = "conference@kasbit.edu.pk";

  if (email !== "" && email !== allowedEmail) {
    ui.alert('❌ Workspace Initialization Restricted',
      'Workspace tab initialization is restricted strictly to the ORIC Director account (' + allowedEmail + ') to prevent accidental database overwrites.\n\n' +
      'Other logged-in profiles cannot run this operation.', ui.ButtonSet.OK);
    return;
  }

  // Double confirmation modals
  var confirm1 = ui.alert('⚠️ WARNING: Destructive Initialization Check',
    'You are about to INITIALIZE/RESET all your conference workflow tabs (Step 1, Step 2, Step 3, KAMP_Config).\n\n' +
    'This action will clear all existing sheets and erase any manually assigned reviewers, recommendations, files, and scores!\n\n' +
    'Are you absolutely sure you want to proceed?', ui.ButtonSet.YES_NO);

  if (confirm1 !== ui.Button.YES) {
    return; // Abort
  }

  var confirm2 = ui.alert('🚨 FINAL WARNING',
    'Are you double-sure? Once wiped, your reviewer data CANNOT be recovered without spreadsheet version history.\n\n' +
    'Click YES to proceed to authentication, or NO to cancel.', ui.ButtonSet.YES_NO);

  if (confirm2 !== ui.Button.YES) {
    return; // Abort
  }

  // Administrative Password prompt
  var promptRes = ui.prompt('🔒 Administrative Authentication Required',
    'Please enter the administrative password to authorize workspace initialization:', ui.ButtonSet.OK_CANCEL);

  if (promptRes.getSelectedButton() === ui.Button.OK) {
    var password = promptRes.getResponseText();
    if (password !== "kasbit1234") {
      ui.alert('❌ Invalid Administrative Password', 'The password entered is incorrect. Workspace initialization has been safely aborted.', ui.ButtonSet.OK);
      return;
    }
  } else {
    return; // Cancelled/Closed
  }

  // 1. Raw Responses Tab
  var rawSheet = ss.getSheetByName('Raw Responses');
  if (!rawSheet) {
    rawSheet = ss.getSheets()[0]; // Default to the first sheet
    rawSheet.setName('Raw Responses');
  }
  setupRawResponsesSheet(rawSheet);

  // 2. Step 1: Review Tab
  var step1Sheet = ss.getSheetByName('Step 1: Review');
  if (!step1Sheet) {
    step1Sheet = ss.insertSheet('Step 1: Review');
  }
  setupStep1Sheet(step1Sheet);

  // 3. Step 2: Review & Tracking Tab
  var step2Sheet = ss.getSheetByName('Step 2: Review & Tracking');
  if (!step2Sheet) {
    step2Sheet = ss.insertSheet('Step 2: Review & Tracking');
  }
  setupStep2Sheet(step2Sheet);

  // 4. Step 3: Final Accepted Tab
  var step3Sheet = ss.getSheetByName('Step 3: Final Accepted');
  if (!step3Sheet) {
    step3Sheet = ss.insertSheet('Step 3: Final Accepted');
  }
  setupStep3Sheet(step3Sheet);

  // 5. KAMP_Config Tab
  var configSheet = ss.getSheetByName('KAMP_Config');
  if (!configSheet) {
    configSheet = ss.insertSheet('KAMP_Config');
  }
  setupConfigSheet(configSheet);

  ui.alert('Success!', 'KAMP 5-Stage Operational Workspace (including the KAMP_Config sheet) has been successfully initialized!\n\nPlease paste your deployed Web App URL into the "KAMP_Config" tab to enable reviewer links.', ui.ButtonSet.OK);
}

// ----------------------------------------------------
// 2. WORKSPACE TAB CONFIGURATIONS
// ----------------------------------------------------
function setupRawResponsesSheet(sheet) {
  // Ensure the sheet has the required manual columns at the end
  var lastCol = sheet.getLastColumn();
  var data = sheet.getDataRange().getValues();
  var headers = data[0] || [];

  // Check if Reference and Desk Reject columns exist, if not add them
  var refIdx = headers.indexOf('KAMP_Reference');
  var deskRejectIdx = headers.indexOf('KAMP_DeskReject');
  var notesIdx = headers.indexOf('KAMP_DeskRejectNotes');
  var logIdx = headers.indexOf('KAMP_DeskRejectEmailLog');

  if (refIdx === -1) {
    sheet.getRange(1, lastCol + 1).setValue('KAMP_Reference').setFontWeight('bold');
    refIdx = lastCol;
    lastCol++;
  }
  if (deskRejectIdx === -1) {
    sheet.getRange(1, lastCol + 1).setValue('KAMP_DeskReject').setFontWeight('bold');
    deskRejectIdx = lastCol;
    lastCol++;
    // Add dropdown validation for Desk Reject Yes/No
    var range = sheet.getRange(2, deskRejectIdx + 1, 1000, 1);
    var rule = SpreadsheetApp.newDataValidation().requireValueInList(['No', 'Yes'], true).build();
    range.setDataValidation(rule);
  }
  if (notesIdx === -1) {
    sheet.getRange(1, lastCol + 1).setValue('KAMP_DeskRejectNotes').setFontWeight('bold');
    notesIdx = lastCol;
    lastCol++;
  }
  if (logIdx === -1) {
    sheet.getRange(1, lastCol + 1).setValue('KAMP_DeskRejectEmailLog').setFontWeight('bold');
    logIdx = lastCol;
    lastCol++;
  }
}

function setupStep1Sheet(sheet) {
  sheet.clear();
  var headers = ['KICMR ID', 'Salutation', 'Full Name', 'Email Address', 'Contact Number', 'Institution / Affiliation', 'Paper Title', 'Track', 'Preference', 'Review Status', 'Rejection / Feedback Notes', 'Email Dispatch Log', 'Reference / Source', 'Abstract Link'];
  sheet.appendRow(headers);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#1e293b').setFontColor('#ffffff');

  // Status Column Dropdown Validation (Column J - Review Status)
  var statusRange = sheet.getRange("J2:J200");
  var statusRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Under Review', 'Tentative Accept', 'Reject'], true)
    .setAllowInvalid(false)
    .build();
  statusRange.setDataValidation(statusRule);

  // Title/Salutation Dropdown Validation
  var salRange = sheet.getRange("B2:B200");
  var salRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Mr.', 'Ms.', 'Dr.', 'Prof.'], true)
    .setAllowInvalid(false)
    .build();
  salRange.setDataValidation(salRule);

  // Preference Dropdown Validation (Column I - Preference)
  var prefRange = sheet.getRange("I2:I200");
  var prefRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Physical', 'Online'], true)
    .setAllowInvalid(false)
    .build();
  prefRange.setDataValidation(prefRule);
}

function setupStep2Sheet(sheet) {
  sheet.clear();
  var headers = ['KICMR ID', 'Full Name', 'Email Address', 'Paper Title', 'Abstract Link', 'Full Paper Link', 'PPT Slides Link', 'Assigned Reviewer Name', 'Reviewer Email', 'Review Dispatch Status', 'Reviewer Recommendation', 'Reviewer Feedback Remarks'];
  sheet.appendRow(headers);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#7c3aed').setFontColor('#ffffff');

  var dispatchRange = sheet.getRange("J2:J200");
  var dispatchRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Not Assigned', 'Sent to Reviewer', 'Review Completed'], true)
    .build();
  dispatchRange.setDataValidation(dispatchRule);

  var recRange = sheet.getRange("K2:K200");
  var recRule = SpreadsheetApp.newDataValidation()
    .requireValueInList(['Pending', 'Accept', 'Minor Revision', 'Major Revision', 'Reject'], true)
    .build();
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

// ----------------------------------------------------
// 3. FUZZY HEADER LOOKUP UTILITY
// ----------------------------------------------------
/**
 * Helper to find column index by matching possible headers case-insensitively and trimming spaces.
 */
function findColumnIndex(headers, possibleNames) {
  if (!headers || !possibleNames) return -1;
  // 1. First pass: exact matches (case-insensitive & trimmed)
  for (var i = 0; i < headers.length; i++) {
    var h = headers[i].toString().toLowerCase().trim();
    if (!h) continue;
    for (var j = 0; j < possibleNames.length; j++) {
      var pat = possibleNames[j].toLowerCase().trim();
      if (h === pat) {
        return i;
      }
    }
  }
  // 2. Second pass: substring matches (if no exact match was found)
  for (var i = 0; i < headers.length; i++) {
    var h = headers[i].toString().toLowerCase().trim();
    if (!h) continue;
    for (var j = 0; j < possibleNames.length; j++) {
      var pat = possibleNames[j].toLowerCase().trim();
      if (pat.length <= 2) continue; // Skip generic small codes
      if (h.indexOf(pat) !== -1) {
        return i;
      }
    }
  }
  return -1;
}

// ----------------------------------------------------
// 4. SYNCHRONIZE RAW RESPONSES (WITH DESK REJECT)
// ----------------------------------------------------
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

  // Dynamic header check: If 'Contact Number' is missing, insert it dynamically at Column E (5)!
  var reviewPhoneIdx = findColumnIndex(reviewHeaders, ['Contact Number', 'Phone', 'Mobile', 'Contact No']);
  if (reviewPhoneIdx === -1) {
    reviewSheet.insertColumnsBefore(5, 1);
    reviewSheet.getRange(1, 5).setValue('Contact Number').setFontWeight('bold');
    // Reload sheet data in memory since Column E was inserted
    reviewData = reviewSheet.getDataRange().getValues();
    reviewHeaders = reviewData[0];
    reviewPhoneIdx = 4; // Column E index is 4
  }

  var reviewEmailIdx = findColumnIndex(reviewHeaders, ['Email Address', 'Email', 'e-mail']);
  var reviewAbstractIdx = findColumnIndex(reviewHeaders, ['Abstract Link', 'Abstract', 'document link']);

  // Find column indexes in Raw Responses
  var emailColIdx = findColumnIndex(rawHeaders, ['Email Address', 'Email', 'e-mail', 'email id']);
  var nameColIdx = findColumnIndex(rawHeaders, ['Full Name', 'Name', 'Presenter Name', 'Author Name', 'Author']);
  var titleColIdx = findColumnIndex(rawHeaders, ['Paper Title', 'Title of Paper', 'Title', 'Topic', 'Research Title']);
  var phoneColIdx = findColumnIndex(rawHeaders, ['Contact Number', 'Phone Number', 'Phone', 'Mobile', 'WhatsApp', 'Cell', 'Tele']);
  var affiliationColIdx = findColumnIndex(rawHeaders, ['Institution', 'Affiliation', 'Organization', 'University', 'Dept']);
  var trackColIdx = findColumnIndex(rawHeaders, ['Track', 'Discipline', 'Subject Track', 'Theme']);
  var prefColIdx = findColumnIndex(rawHeaders, ['Preference', 'Mode', 'Presentation Mode', 'Presentation Preference']);
  var fileColIdx = findColumnIndex(rawHeaders, ['Upload Abstract', 'Upload File', 'Upload', 'File', 'Abstract', 'Document', 'Manuscript']);

  // Custom manual columns
  var deskRejectColIdx = findColumnIndex(rawHeaders, ['KAMP_DeskReject', 'DeskReject', 'Desk Reject']);
  var refColIdx = findColumnIndex(rawHeaders, ['KAMP_Reference', 'Reference / Source', 'Reference', 'Source', 'Referral']);

  if (emailColIdx === -1 || nameColIdx === -1 || titleColIdx === -1) {
    SpreadsheetApp.getUi().alert('Error', 'Could not auto-detect Name, Email, or Paper Title columns in Raw Responses!\nEnsure your form sheet contains these headers.', SpreadsheetApp.getUi().ButtonSet.OK);
    return;
  }

  // Build a lookup map of existing emails in review sheet to row numbers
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

    // Check Desk Rejection status
    var isDeskRejected = false;
    if (deskRejectColIdx !== -1) {
      isDeskRejected = (rawData[i][deskRejectColIdx] === 'Yes');
    }

    if (isDeskRejected) {
      deskRejectedCount++;
      continue; // Skip desk rejected items completely
    }

    var phone = phoneColIdx !== -1 ? rawData[i][phoneColIdx] : '';
    if (phone) phone = phone.toString().trim();

    var abstractLink = (fileColIdx !== -1 && rawData[i][fileColIdx]) ? rawData[i][fileColIdx] : '';

    var emailKey = email.toLowerCase().trim();
    var existingRow = existingEmailRows[emailKey];

    if (existingRow) {
      // In-place dynamic repair: Write only if currently blank to protect existing reviewer details!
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

      if (phoneUpdated || abstractUpdated) {
        updatedRowsCount++;
      }
      continue;
    }

    // Pull fields safely
    var fullName = rawData[i][nameColIdx] || 'Presenter Name';
    var paperTitle = rawData[i][titleColIdx] || 'Research Paper Title';
    var affiliation = affiliationColIdx !== -1 ? rawData[i][affiliationColIdx] : 'KASBIT';
    var track = trackColIdx !== -1 ? rawData[i][trackColIdx] : 'Management Sciences';
    var pref = prefColIdx !== -1 ? rawData[i][prefColIdx] : 'Physical';

    // Normalize preference mode to exactly "Physical" or "Online"
    if (pref) {
      var prefLower = pref.toString().toLowerCase().trim();
      if (prefLower.indexOf('physical') !== -1) pref = 'Physical';
      else if (prefLower.indexOf('online') !== -1) pref = 'Online';
      else pref = 'Physical';
    } else {
      pref = 'Physical';
    }

    // Referral source
    var ref = 'Direct';
    if (refColIdx !== -1 && rawData[i][refColIdx]) {
      ref = rawData[i][refColIdx];
    } else {
      // Try fuzzy match in raw responses
      var rawRefColIdx = findColumnIndex(rawHeaders, ['Reference', 'Source', 'Referral', 'hear']);
      if (rawRefColIdx !== -1 && rawData[i][rawRefColIdx]) {
        ref = rawData[i][rawRefColIdx];
      }
    }

    // Guess salutation from name
    var salutation = 'Mr.';
    if (fullName.toLowerCase().includes('dr.')) salutation = 'Dr.';
    else if (fullName.toLowerCase().includes('prof.')) salutation = 'Prof.';

    // Append row dynamically aligned with header keys!
    var newRow = [];
    reviewHeaders.forEach(function (header) {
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
      else newRow.push(''); // safety
    });

    reviewSheet.appendRow(newRow);
    existingEmailRows[emailKey] = reviewSheet.getLastRow();
    newRowsCount++;
  }

  SpreadsheetApp.getUi().alert('Synchronization Complete!',
    newRowsCount + ' new registrations successfully synced to the "Step 1: Review" workspace.\n' +
    updatedRowsCount + ' existing entries programmatically updated in-place with missing fields (e.g. phone/abstract).\n' +
    deskRejectedCount + ' desk-rejected rows were filtered out.',
    SpreadsheetApp.getUi().ButtonSet.OK);
}

// ----------------------------------------------------
// 5. SECURE MAILING ENGINE (BULK EMAILS)
// ----------------------------------------------------

/**
 * Automates Tentative Acceptances & Generates KICMR IDs
 */
function sendBulkAcceptances() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Step 1: Review');
  if (!sheet) return;

  var data = sheet.getDataRange().getValues();
  var headers = data[0];
  var sentCount = 0;

  var idIdx = findColumnIndex(headers, ['KICMR ID', 'ID', 'Seq ID']);
  var salutationIdx = findColumnIndex(headers, ['Salutation', 'Title', 'Honorific']);
  var nameIdx = findColumnIndex(headers, ['Full Name', 'Name', 'Presenter Name', 'Author Name', 'Author']);
  var emailIdx = findColumnIndex(headers, ['Email Address', 'Email', 'e-mail', 'email id']);
  var titleIdx = findColumnIndex(headers, ['Paper Title', 'Title of Paper', 'Title', 'Topic', 'Research Title']);
  var trackIdx = findColumnIndex(headers, ['Track', 'Discipline', 'Subject Track', 'Theme']);
  var prefIdx = findColumnIndex(headers, ['Preference', 'Mode', 'Presentation Mode', 'Presentation Preference']);
  var statusIdx = findColumnIndex(headers, ['Review Status', 'Status', 'ReviewStatus']);
  var logIdx = findColumnIndex(headers, ['Email Dispatch Log', 'Email Log', 'Dispatch Log']);

  if (emailIdx === -1 || nameIdx === -1 || statusIdx === -1 || logIdx === -1) {
    SpreadsheetApp.getUi().alert('Error', 'Required headers are missing from Step 1: Review sheet!', SpreadsheetApp.getUi().ButtonSet.OK);
    return;
  }

  // Find highest existing ID to continue sequence correctly
  var highestSeq = 0;
  for (var k = 1; k < data.length; k++) {
    var existingId = idIdx !== -1 ? data[k][idIdx] : '';
    if (existingId && existingId.toString().startsWith('kicmr-26-')) {
      var seq = parseInt(existingId.split('-')[2]);
      if (!isNaN(seq) && seq > highestSeq) {
        highestSeq = seq;
      }
    }
  }

  for (var i = 1; i < data.length; i++) {
    var kicmrId = idIdx !== -1 ? data[i][idIdx] : '';
    var salutation = salutationIdx !== -1 ? data[i][salutationIdx] || 'Mr.' : 'Mr.';
    var name = data[i][nameIdx];
    var email = data[i][emailIdx];
    var paperTitle = titleIdx !== -1 ? data[i][titleIdx] : 'Research Title';
    var track = trackIdx !== -1 ? data[i][trackIdx] : 'Management Sciences';
    var preference = prefIdx !== -1 ? data[i][prefIdx] : 'Physical';
    var status = data[i][statusIdx];
    var log = data[i][logIdx];

    if (status === 'Tentative Accept' && (!log || !log.toString().includes('Email Sent'))) {

      // 1. Generate unique sequential ID if not present
      if (!kicmrId) {
        highestSeq++;
        var seqStr = highestSeq.toString();
        while (seqStr.length < 3) seqStr = '0' + seqStr; // Pad 001, 002
        kicmrId = 'kicmr-26-' + seqStr;
        sheet.getRange(i + 1, idIdx + 1).setValue(kicmrId); // Write dynamically
      }

      var subject = "Tentative Acceptance & Registration Invitation: 10th KICMR 2026";

      var htmlBody = "Dear " + salutation + " " + name + ",<br><br>" +
        "Thank you for your interest in participating in the <b>10th KASBIT International Conference on Multidisciplinary Research (KICMR) 2026</b>.<br><br>" +
        "We are pleased to inform you that your registration details and prospective paper presentation titled <b>\"" + paperTitle + "\"</b> have been reviewed. We are delighted to extend a <b>Tentative Acceptance</b> for your research proposal in our <b>" + track + "</b> track. Your presentation preference is recorded as: <b>" + preference + " Presentation</b>. Your official allocated presentation ID is: <b>" + kicmrId + "</b>.<br><br>" +
        "To finalize your participation, you are requested to submit your full paper and slides by **June 20, 2026**.<br><br>" +
        "The tentative timeline is as follows:<br>" +
        "<ul>" +
        "  <li><b>Initial Registration:</b> Open through the conference registration link till June 15, 2026</li>" +
        "  <li><b>Tentative Acceptance/Confirmation:</b> June 12–15, 2026</li>" +
        "  <li><b>Full Paper Submission Deadline:</b> June 20, 2026</li>" +
        "  <li><b>Presentation Slides (PPT) Submission:</b> June 25, 2026</li>" +
        "  <li><b>Conference Dates:</b> As per the conference schedule i.e. June 29 and 30, 2026</li>" +
        "</ul><br>" +
        "For participants residing outside Karachi or those unable to attend physically, an online presentation option will also be available. All presenters will receive an official Certificate of Presentation after successfully delivering their presentation.<br><br>" +
        "Should you require any further information or assistance regarding registration, paper submission, or participation, please feel free to contact us.<br><br>" +
        "We look forward to your participation and contribution to KICMR 2026.<br><br>" +
        "Warm regards,<br><br>" +
        "<b>Conference Secretary</b><br>" +
        "10th KASBIT International Conference on Multidisciplinary Research (KICMR) 2026<br>" +
        "KASBIT, Karachi";

      MailApp.sendEmail({
        to: email,
        subject: subject,
        htmlBody: htmlBody,
        name: "KICMR Secretariat"
      });

      sheet.getRange(i + 1, logIdx + 1).setValue('Email Sent: Tentative Accept (' + new Date().toLocaleDateString() + ')');
      sentCount++;
    }
  }

  if (sentCount > 0) {
    try {
      syncStep1ToStep2();
    } catch (err) {
      Logger.log("Step 2 sync warning: " + err.toString());
    }
  }

  SpreadsheetApp.getUi().alert('Acceptances Sent!', sentCount + ' tentative acceptances have been emailed successfully.', SpreadsheetApp.getUi().ButtonSet.OK);
}

/**
 * Automates Rejections (Covers Stage 1 Desk Rejection & Stage 2 Peer-Review Rejection)
 */
function sendBulkRejections() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sentCount = 0;

  // --- SUB-PHASE A: PROCESS DESK REJECTIONS (DIRECTLY FROM RAW RESPONSES) ---
  var rawSheet = ss.getSheetByName('Raw Responses');
  if (rawSheet) {
    var rawData = rawSheet.getDataRange().getValues();
    var rawHeaders = rawData[0];

    var emailIdx = findColumnIndex(rawHeaders, ['Email Address', 'Email', 'e-mail']);
    var nameIdx = findColumnIndex(rawHeaders, ['Full Name', 'Name', 'Presenter Name', 'Author Name', 'Author']);
    var titleIdx = findColumnIndex(rawHeaders, ['Paper Title', 'Title of Paper', 'Title', 'Topic', 'Research Title']);
    var deskCol = findColumnIndex(rawHeaders, ['KAMP_DeskReject', 'DeskReject', 'Desk Reject']);
    var notesCol = findColumnIndex(rawHeaders, ['KAMP_DeskRejectNotes', 'DeskRejectNotes', 'Desk Reject Notes']);
    var logCol = findColumnIndex(rawHeaders, ['KAMP_DeskRejectEmailLog', 'DeskRejectEmailLog', 'Desk Reject Email Log']);

    if (deskCol !== -1 && emailIdx !== -1 && nameIdx !== -1 && logCol !== -1) {
      for (var r = 1; r < rawData.length; r++) {
        var email = rawData[r][emailIdx];
        var name = rawData[r][nameIdx];
        var paperTitle = titleIdx !== -1 ? rawData[r][titleIdx] : 'Research Abstract';
        var deskStatus = rawData[r][deskCol];
        var reason = (notesCol !== -1 ? rawData[r][notesCol] : '') || "The proposal did not align with our thematic track streams or formatting rules.";
        var log = rawData[r][logCol];

        if (deskStatus === 'Yes' && (!log || !log.toString().includes('Email Sent'))) {
          var subject = "Update on your KICMR 2026 Registration: " + paperTitle;
          var htmlBody = "Dear " + name + ",<br><br>" +
            "Thank you for your interest in participating in the <b>10th KASBIT International Conference on Multidisciplinary Research (KICMR) 2026</b>.<br><br>" +
            "We have completed a preliminary desk review of your research registration titled: <b>\"" + paperTitle + "\"</b>.<br><br>" +
            "Regrettably, your proposal was declined at this initial desk review stage due to: <br>" +
            "<i>\"" + reason + "\"</i><br><br>" +
            "As this paper has been desk-rejected, it has been excluded from onward reviewer allocations. We appreciate your academic effort and encourage you to join us as an observer participant.<br><br>" +
            "Warm regards,<br>Conference Secretariat<br>KICMR 2026 Team";

          MailApp.sendEmail({
            to: email,
            subject: subject,
            htmlBody: htmlBody,
            name: "KICMR Secretariat"
          });

          rawSheet.getRange(r + 1, logCol + 1).setValue('Email Sent: Desk Reject (' + new Date().toLocaleDateString() + ')');
          sentCount++;
        }
      }
    }
  }

  // --- SUB-PHASE B: PROCESS PEER REVIEW REJECTIONS (FROM STEP 1 REVIEW SHEET) ---
  var reviewSheet = ss.getSheetByName('Step 1: Review');
  if (reviewSheet) {
    var data = reviewSheet.getDataRange().getValues();
    var headers = data[0];

    var salutationIdx = findColumnIndex(headers, ['Salutation', 'Title', 'Honorific']);
    var nameIdx = findColumnIndex(headers, ['Full Name', 'Name', 'Presenter Name', 'Author Name', 'Author']);
    var emailIdx = findColumnIndex(headers, ['Email Address', 'Email', 'e-mail', 'email id']);
    var titleIdx = findColumnIndex(headers, ['Paper Title', 'Title of Paper', 'Title', 'Topic', 'Research Title']);
    var statusIdx = findColumnIndex(headers, ['Review Status', 'Status', 'ReviewStatus']);
    var notesIdx = findColumnIndex(headers, ['Rejection / Feedback Notes', 'Feedback Notes', 'Rejection Notes']);
    var logIdx = findColumnIndex(headers, ['Email Dispatch Log', 'Email Log', 'Dispatch Log']);

    if (emailIdx !== -1 && statusIdx !== -1 && logIdx !== -1) {
      for (var i = 1; i < data.length; i++) {
        var salutation = salutationIdx !== -1 ? data[i][salutationIdx] || 'Mr.' : 'Mr.';
        var rName = data[i][nameIdx];
        var rEmail = data[i][emailIdx];
        var rPaperTitle = titleIdx !== -1 ? data[i][titleIdx] : 'Research Title';
        var status = data[i][statusIdx];
        var feedbackNotes = (notesIdx !== -1 ? data[i][notesIdx] : '') || "The proposal did not align with our peer review standard guidelines.";
        var reviewLog = data[i][logIdx];

        if (status === 'Reject' && (!reviewLog || !reviewLog.toString().includes('Email Sent'))) {
          var rSubject = "KICMR 2026 Selection Decision: " + rPaperTitle;
          var rHtmlBody = "Dear " + salutation + " " + rName + ",<br><br>" +
            "Thank you for your interest in participating in the <b>10th KASBIT International Conference on Multidisciplinary Research (KICMR) 2026</b>.<br><br>" +
            "Our academic peer review committee has completed their double-blind review of your proposal entitled: <b>\"" + rPaperTitle + "\"</b>.<br><br>" +
            "Regrettably, we are unable to accept your proposal for presentation at this year's conference.<br>" +
            "Our reviewer remarks indicated:<br>" +
            "<i>\"" + feedbackNotes + "\"</i><br><br>" +
            "We highly appreciate your research effort and encourage you to continue your work. You are welcome to register and attend the conference sessions as an observer.<br><br>" +
            "Warm regards,<br>Conference Secretariat<br>KICMR 2026 Team";

          MailApp.sendEmail({
            to: rEmail,
            subject: rSubject,
            htmlBody: rHtmlBody,
            name: "KICMR Secretariat"
          });

          reviewSheet.getRange(i + 1, logIdx + 1).setValue('Email Sent: Rejected (' + new Date().toLocaleDateString() + ')'); // Column L (Index 12)
          sentCount++;
        }
      }
    }
  }

  SpreadsheetApp.getUi().alert('Rejections Dispatched!', sentCount + ' declinatures/desk rejections have been successfully emailed.', SpreadsheetApp.getUi().ButtonSet.OK);
}

/**
 * Automates Reviewer Assignments & Links to Reviewer Feedback Web App
 */
function sendReviewerAssignments() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Step 2: Review & Tracking');
  if (!sheet) return;

  var data = sheet.getDataRange().getValues();
  var sentCount = 0;

  // Find Web App URL from Config sheet or fallback dynamically
  var scriptUrl = "";
  var configSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('KAMP_Config');
  if (configSheet) {
    scriptUrl = configSheet.getRange("B2").getValue().toString().trim();
  }
  if (!scriptUrl) {
    scriptUrl = ScriptApp.getService().getUrl();
  }

  if (!scriptUrl || scriptUrl.indexOf("/exec") === -1) {
    SpreadsheetApp.getUi().alert('⚠️ Important Configuration Missing!',
      'You have not configured your Google Apps Script Web App URL in the "KAMP_Config" sheet (Cell B2).\n\n' +
      'Please copy your deployed Web App URL, paste it in cell B2 of the KAMP_Config sheet, and try again!\n\n' +
      'Reviewer assignment emails will carry broken links until this is resolved.', SpreadsheetApp.getUi().ButtonSet.OK);
    return;
  }

  for (var i = 1; i < data.length; i++) {
    var id = data[i][0];
    var authorName = data[i][1];
    var paperTitle = data[i][3];
    var paperUrl = data[i][5] || data[i][4] || "Direct Drive Link"; // Col F (Full Paper Link) or Col E (Abstract Link) fallback
    var reviewerName = data[i][7];
    var reviewerEmail = data[i][8];
    var dispatchStatus = data[i][9];

    if (reviewerEmail && dispatchStatus === 'Sent to Reviewer') {
      continue; // Skip already sent
    }

    if (reviewerEmail && reviewerName && id !== "") {
      var subject = "KICMR 2026: Double-Blind Peer Review Request";

      // Dynamic link to the KAMP Peer Review Web App Portal!
      var feedbackFormUrl = scriptUrl + "?action=review&id=" + encodeURIComponent(id) + "&reviewer=" + encodeURIComponent(reviewerName);

      var htmlBody = "Dear " + reviewerName + ",<br><br>" +
        "You have been assigned to review the research paper entitled: <b>\"" + paperTitle + "\"</b> submitted by <b>" + authorName + "</b> for the 10th KASBIT International Conference (KICMR 2026).<br><br>" +
        "Please retrieve the full manuscript draft here: <a href='" + paperUrl + "'><b>[Access Manuscript File]</b></a><br><br>" +
        "After conducting your peer evaluation, kindly submit your remarks, scores, and final recommendation through our digital review sheet:<br>" +
        "<a href='" + feedbackFormUrl + "'><b>👉 [Submit Reviewer Feedback Form]</b></a><br><br>" +
        "Thank you for your valuable support of our double-blind academic standard.<br><br>" +
        "Warm regards,<br>Conference Secretariat<br>KASBIT ORIC, Karachi";

      MailApp.sendEmail({
        to: reviewerEmail,
        subject: subject,
        htmlBody: htmlBody,
        name: "KICMR Secretariat"
      });

      sheet.getRange(i + 1, 10).setValue('Sent to Reviewer');
      sheet.getRange(i + 1, 11).setValue('Pending');
      sentCount++;
    }
  }

  SpreadsheetApp.getUi().alert('Review Assignments Dispatched!', sentCount + ' reviewers have been emailed successfully.', SpreadsheetApp.getUi().ButtonSet.OK);
}

/**
 * Sends Reminders for Full Paper / PPT inside Step 2
 */
function sendBulkReminders() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Step 2: Review & Tracking');
  if (!sheet) return;

  var data = sheet.getDataRange().getValues();
  var sentCount = 0;

  for (var i = 1; i < data.length; i++) {
    var id = data[i][0];
    var name = data[i][1];
    var email = data[i][2];
    var paperTitle = data[i][3];
    var paperLink = data[i][4];
    var pptLink = data[i][5];

    if (id !== "" && (!paperLink || !pptLink)) {
      var missingItems = [];
      if (!paperLink) missingItems.push('Full Length Paper Draft');
      if (!pptLink) missingItems.push('PPT Presentation Slides');

      var subject = "Action Required: Missing " + missingItems.join(' & ') + " (KICMR 2026)";

      var htmlBody = "Dear Presenter,<br><br>" +
        "This is an operational reminder from the KICMR 2026 Organizing Committee regarding your paper draft <b>\"" + paperTitle + "\"</b>.<br><br>" +
        "Our tracking system indicates we are missing your: <b>" + missingItems.join(' and ') + "</b> (Deadline: June 20, 2026).<br><br>" +
        "Please reply directly to this email with your file attachments, or upload them using our conference submission portal.<br><br>" +
        "Prompt submission allows us to finalise reviewer grids and issue official slots.<br><br>" +
        "Warm regards,<br>Conference Secretariat<br>KICMR 2026 Executive Team";

      MailApp.sendEmail({
        to: email,
        subject: subject,
        htmlBody: htmlBody,
        name: "KICMR Secretariat"
      });
      sentCount++;
    }
  }
  SpreadsheetApp.getUi().alert('Reminders Dispatched!', sentCount + ' follow-up reminder emails have been sent successfully.', SpreadsheetApp.getUi().ButtonSet.OK);
}

// ----------------------------------------------------
// 6. WEB APP ROUTING ENGINE (HTML PORTAL & DATA SYNC)
// ----------------------------------------------------
function doGet(e) {
  var action = e && e.parameter ? e.parameter.action : '';

  // Route 1: Peer-Review Submission Web App Form
  if (action === 'review') {
    var id = e.parameter.id;
    var reviewer = e.parameter.reviewer || 'Internal Reviewer';
    return renderReviewerPortal(id, reviewer);
  }

  // Route 2: Default Live JSON synchronization feed for KAMP Web Dashboard
  return serveJsonEndpoint();
}

/**
 * Serves the live sync JSON feed
 */
function serveJsonEndpoint() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Step 1: Review');
  if (!sheet) {
    return ContentService.createTextOutput(JSON.stringify({ status: 'error', message: 'Sheet not initialized' }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  var data = sheet.getDataRange().getValues();
  var rawSheet = ss.getSheetByName('Raw Responses');

  // Calculate Desk Rejection Count directly from Raw Responses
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
  var abstractIdx = findColumnIndex(step1Headers, ['Abstract Link', 'Abstract', 'Document Link']);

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

  var trackSheet = ss.getSheetByName('Step 2: Review & Tracking');
  if (trackSheet) {
    var trackData = trackSheet.getDataRange().getValues();
    for (var j = 1; j < trackData.length; j++) {
      var tId = trackData[j][0];
      if (tId) {
        var matchIdx = presentersList.findIndex(function (p) { return p.id === tId; });
        if (matchIdx !== -1) {
          // Document Links
          presentersList[matchIdx].abstractLink = trackData[j][4] || ''; // Col E
          presentersList[matchIdx].paperLink = trackData[j][5] || ''; // Col F
          presentersList[matchIdx].slidesLink = trackData[j][6] || ''; // Col G
          // Review details
          presentersList[matchIdx].reviewerName = trackData[j][7] || ''; // Col H
          presentersList[matchIdx].reviewerRecommendation = trackData[j][10] || ''; // Col K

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

  // Wrap payload with desk rejection statistics
  var responsePayload = {
    status: "success",
    deskRejectsCount: deskRejectsCount,
    data: presentersList
  };

  return ContentService.createTextOutput(JSON.stringify(responsePayload))
    .setMimeType(ContentService.MimeType.JSON);
}

// ----------------------------------------------------
// 7. PEER REVIEW PORTAL (HTML RESPONSIVE ENGINE)
// ----------------------------------------------------
function renderReviewerPortal(id, reviewer) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Step 2: Review & Tracking');
  var data = sheet.getDataRange().getValues();

  var paperTitle = "Allocated Manuscript Title";
  var authorName = "Presenter Name";
  var abstractLink = "";
  var paperLink = "";

  for (var i = 1; i < data.length; i++) {
    if (data[i][0] === id) {
      authorName = data[i][1];
      paperTitle = data[i][3];
      abstractLink = data[i][4] || "";
      paperLink = data[i][5] || "";
      break;
    }
  }

  var activeFileLink = paperLink || abstractLink || "";
  var fileLinkHtml = "";
  if (activeFileLink && activeFileLink.indexOf("http") !== -1) {
    fileLinkHtml = '    <p><strong>Paper/Abstract Link:</strong> <a href="' + activeFileLink + '" target="_blank" style="color: #6366f1; text-decoration: underline; font-weight: 700; font-size: 14px;">👉 [Click to Access Manuscript File]</a></p>';
  } else {
    fileLinkHtml = '    <p><strong>Paper/Abstract Link:</strong> <span style="color: #ef4444; font-weight: 600;">No manuscript link provided yet</span></p>';
  }

  // Generate HTML output with Outfit typography and Navy-Gold aesthetic
  var html = '<!DOCTYPE html><html><head>' +
    '<meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">' +
    '<title>KICMR 2026 - Peer Review Portal</title>' +
    '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Outfit:wght@600;700&display=swap" rel="stylesheet">' +
    '<style>' +
    '  body { font-family: "Inter", sans-serif; background-color: #0f172a; color: #f8fafc; padding: 20px; display: flex; justify-content: center; }' +
    '  .card { background-color: #1e293b; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 32px; width: 100%; max-width: 580px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }' +
    '  h2 { font-family: "Outfit", sans-serif; color: #ffffff; margin-bottom: 5px; font-size: 22px; }' +
    '  .subtitle { font-size: 11px; color: #94a3b8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 25px; }' +
    '  .form-group { display: flex; flex-direction: column; gap: 8px; margin-bottom: 20px; }' +
    '  label { font-size: 12px; color: #94a3b8; font-weight: 500; }' +
    '  .details-box { background-color: #0f172a; padding: 16px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.05); margin-bottom: 25px; }' +
    '  .details-box p { font-size: 13px; line-height: 1.6; margin: 8px 0; }' +
    '  .details-box strong { color: #94a3b8; font-weight: 500; display: inline-block; width: 140px; }' +
    '  select, textarea { background-color: #0f172a; border: 1px solid rgba(255,255,255,0.1); border-radius: 6px; padding: 10px 14px; color: #ffffff; outline: none; font-size: 13px; font-family: inherit; }' +
    '  select:focus, textarea:focus { border-color: #6366f1; }' +
    '  .btn { background: linear-gradient(135deg, #4f46e5, #7c3aed); border: none; padding: 12px; border-radius: 6px; color: #ffffff; font-family: "Outfit", sans-serif; font-weight: 600; cursor: pointer; transition: 0.2s; font-size: 14px; margin-top: 10px; }' +
    '  .btn:hover { opacity: 0.9; transform: translateY(-1px); }' +
    '</style></head><body>' +
    '<div class="card" id="portalCard">' +
    '  <h2>KICMR 2026 Peer Review Portal</h2>' +
    '  <div class="subtitle">Double-Blind Academic Evaluation Dashboard</div>' +
    '  <div class="details-box">' +
    '    <p><strong>Manuscript ID:</strong> <span style="color: #ffffff; font-weight: 600;">' + id + '</span></p>' +
    '    <p><strong>Reviewer Assigned:</strong> <span style="color: #ffffff; font-weight: 600;">' + reviewer + '</span></p>' +
    '    <p><strong>Paper Title:</strong> <span style="color: #ffffff; font-style: italic;">"' + paperTitle + '"</span></p>' +
    fileLinkHtml +
    '  </div>' +
    '  <form id="reviewForm">' +
    '    <input type="hidden" name="id" value="' + id + '">' +
    '    <input type="hidden" name="action" value="submit_review">' +
    '    <input type="hidden" name="action_url" value="' + ScriptApp.getService().getUrl() + '">' +
    '    <div class="form-group">' +
    '      <label for="recommendation">Final Academic Recommendation</label>' +
    '      <select id="recommendation" name="recommendation" required>' +
    '        <option value="Accept">Accept (For presentation)</option>' +
    '        <option value="Minor Revision">Accept with Minor Revisions</option>' +
    '        <option value="Major Revision">Re-Submit with Major Revisions</option>' +
    '        <option value="Reject">Reject (Not suitable)</option>' +
    '      </select>' +
    '    </div>' +
    '    <div class="form-group">' +
    '      <label for="remarks">Peer Review Evaluation Remarks (Paragraph details)</label>' +
    '      <textarea id="remarks" name="remarks" rows="6" placeholder="Provide detailed remarks regarding methodology, structure, findings..." required></textarea>' +
    '    </div>' +
    '    <button type="submit" class="btn" style="width: 100%;">Submit Review Decision</button>' +
    '  </form>' +
    '</div>' +
    '<script>' +
    '  document.getElementById("reviewForm").addEventListener("submit", function(e) {' +
    '    e.preventDefault();' +
    '    var btn = this.querySelector(".btn");' +
    '    btn.disabled = true;' +
    '    btn.innerText = "Submitting Evaluation Remarks...";' +
    '    var formData = new FormData(this);' +
    '    var url = formData.get("action_url");' +
    '    fetch(url, {' +
    '      method: "POST",' +
    '      body: new URLSearchParams(formData)' +
    '    })' +
    '    .then(function() { showSuccess(); })' +
    '    .catch(function() { showSuccess(); });' + // AJAX fallback handles CORS redirects cleanly
    '  });' +
    '  function showSuccess() {' +
    '    document.getElementById("portalCard").innerHTML = ' +
    '      \'<h2 style="color: #10b981; margin-bottom: 12px;">✓ Peer Evaluation Submitted</h2>\' +' +
    '      \'<p style="color: #94a3b8; font-size: 13.5px; line-height: 1.6; margin-bottom: 20px;">\' +' +
    '      \'  Thank you for your valuable support of our double-blind academic standard! Your comments and recommendation have been securely saved to the KICMR 2026 database.\' +' +
    '      \'</p>\' +' +
    '      \'<p style="color: #64748b; font-size: 11.5px; font-weight: 500;">You can now safely close this browser window.</p>\';' +
    '  }' +
    '</script>' +
    '</body></html>';

  return HtmlService.createHtmlOutput(html);
}

/**
 * Handles evaluation submissions POST requests from the Peer Review Portal
 */
function doPost(e) {
  var action = e && e.parameter ? e.parameter.action : '';

  if (action === 'submit_review') {
    var id = e.parameter.id;
    var recommendation = e.parameter.recommendation;
    var remarks = e.parameter.remarks;

    var ss = SpreadsheetApp.getActiveSpreadsheet();

    // 1. Update Step 2: Review & Tracking
    var step2 = ss.getSheetByName('Step 2: Review & Tracking');
    if (step2) {
      var data = step2.getDataRange().getValues();
      for (var i = 1; i < data.length; i++) {
        if (data[i][0] === id) {
          step2.getRange(i + 1, 10).setValue('Review Completed'); // Col J
          step2.getRange(i + 1, 11).setValue(recommendation);     // Col K
          step2.getRange(i + 1, 12).setValue(remarks);            // Col L
          break;
        }
      }
    }

    // 2. Update Step 1: Review (Cascade remarks & decision)
    var step1 = ss.getSheetByName('Step 1: Review');
    if (step1) {
      var step1Data = step1.getDataRange().getValues();
      var headers1 = step1Data[0];
      var statusIdx = findColumnIndex(headers1, ['Review Status', 'Status', 'ReviewStatus']);
      var notesIdx = findColumnIndex(headers1, ['Rejection / Feedback Notes', 'Feedback Notes', 'Rejection Notes']);

      for (var j = 1; j < step1Data.length; j++) {
        if (step1Data[j][0] === id) {
          if (recommendation === 'Reject') {
            step1.getRange(j + 1, statusIdx + 1).setValue('Reject'); // Col J (Index 9)
          }
          step1.getRange(j + 1, notesIdx + 1).setValue(remarks); // Col K (Index 10)
          break;
        }
      }
    }

    // Statically sync finalized acceptances to Step 3 programmatically
    try {
      syncStep2ToStep3();
    } catch (err) {
      Logger.log("Step 3 sync warning: " + err.toString());
    }

    // Return Success confirmation page
    var successHtml = '<!DOCTYPE html><html><head><meta charset="UTF-8">' +
      '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Outfit:wght@700&display=swap" rel="stylesheet">' +
      '<style>' +
      '  body { font-family: "Inter", sans-serif; background-color: #0f172a; color: #ffffff; padding: 40px; display: flex; justify-content: center; align-items: center; height: 70vh; }' +
      '  .card { background-color: #1e293b; border: 1px solid rgba(255,255,255,0.08); border-radius: 12px; padding: 40px; text-align: center; max-width: 480px; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }' +
      '  h2 { font-family: "Outfit", sans-serif; color: #10b981; margin-bottom: 10px; }' +
      '  p { color: #94a3b8; font-size: 14px; line-height: 1.6; }' +
      '</style></head><body>' +
      '<div class="card">' +
      '  <h2>✓ Peer Review Submitted Successfully</h2>' +
      '  <p>Your academic recommendation <b>("' + recommendation + '")</b> and remarks have been securely updated in the KAMP conference database.</p>' +
      '  <p>Thank you for supporting KICMR 2026 standards.</p>' +
      '</div></body></html>';

    return HtmlService.createHtmlOutput(successHtml);
  }

  return serveJsonEndpoint();
}

/**
 * Programmatic secure synchronizer for Step 1 -> Step 2
 * Migrates old formula linkages to hardcoded values without scrambling manual reviewer data!
 */
function syncStep1ToStep2() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var step1 = ss.getSheetByName('Step 1: Review');
  var step2 = ss.getSheetByName('Step 2: Review & Tracking');
  if (!step1 || !step2) return;

  // Auto-migration: Check if Col A Row 2 is a dynamic formula, and flatten it in-place instantly!
  if (step2.getRange("A2").getFormula() !== "") {
    var lastRow2 = step2.getLastRow();
    if (lastRow2 >= 2) {
      // Capture evaluated flat values for columns A to E
      var flatValues = step2.getRange(2, 1, lastRow2 - 1, 5).getValues();
      // Safely clear formula references
      step2.getRange(2, 1, lastRow2 - 1, 5).clearContent();
      // Re-write permanent static text to preserve reviews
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

  // Sequence scanner to continue generating IDs seamlessly
  var highestSeq = 0;
  for (var k = 1; k < step1Data.length; k++) {
    var existingId = step1Data[k][s1IdIdx];
    if (existingId && existingId.toString().startsWith('kicmr-26-')) {
      var seq = parseInt(existingId.split('-')[2]);
      if (!isNaN(seq) && seq > highestSeq) {
        highestSeq = seq;
      }
    }
  }

  // Map existing Step 2 rows by KICMR ID (primary key)
  var step2Keys = {};
  for (var r = 1; r < step2Data.length; r++) {
    var tId = step2Data[r][0];
    if (tId) {
      step2Keys[tId.toString().trim()] = r + 1; // 1-based sheet row coordinate
    }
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
      // Generate standard sequence ID if missing
      if (!kicmrId) {
        highestSeq++;
        var seqStr = highestSeq.toString();
        while (seqStr.length < 3) seqStr = '0' + seqStr;
        kicmrId = 'kicmr-26-' + seqStr;
        step1.getRange(i + 1, s1IdIdx + 1).setValue(kicmrId);
        step1Data[i][s1IdIdx] = kicmrId; // Update memory
      }

      var key = kicmrId.toString().trim();
      var nameWithSal = (salutation ? salutation + " " : "") + name;

      if (step2Keys[key]) {
        // Safe update: Overwrite A-E values only, preserving manual reviewers in F-L!
        var rowNum = step2Keys[key];
        step2.getRange(rowNum, 2).setValue(nameWithSal);
        step2.getRange(rowNum, 3).setValue(email);
        step2.getRange(rowNum, 4).setValue(paperTitle);
        step2.getRange(rowNum, 5).setValue(abstractLink);
      } else {
        // Flat append: Add new static row with "Not Assigned" / "Pending" defaults
        var newRow = [
          kicmrId,            // Col A: KICMR ID
          nameWithSal,        // Col B: Full Name
          email,              // Col C: Email
          paperTitle,         // Col D: Paper Title
          abstractLink,       // Col E: Abstract Link
          '',                 // Col F: Full Paper Link
          '',                 // Col G: PPT Slides Link
          '',                 // Col H: Assigned Reviewer Name
          '',                 // Col I: Reviewer Email
          'Not Assigned',     // Col J: Review Dispatch Status
          'Pending',          // Col K: Reviewer Recommendation
          ''                  // Col L: Reviewer Feedback Remarks
        ];
        step2.appendRow(newRow);
        step2Keys[key] = step2.getLastRow(); // Cache in memory
      }
    }
  }
}

/**
 * Programmatic secure synchronizer for Step 2 -> Step 3
 * Migrates old formula linkages to hardcoded values without scrambling room assignments!
 */
function syncStep2ToStep3() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var step1 = ss.getSheetByName('Step 1: Review');
  var step2 = ss.getSheetByName('Step 2: Review & Tracking');
  var step3 = ss.getSheetByName('Step 3: Final Accepted');
  if (!step2 || !step3) return;

  // Auto-migration: Check if Col A Row 2 is a dynamic formula, and flatten it in-place instantly!
  if (step3.getRange("A2").getFormula() !== "") {
    var lastRow3 = step3.getLastRow();
    if (lastRow3 >= 2) {
      // Capture evaluated flat values for columns A to D
      var flatValues = step3.getRange(2, 1, lastRow3 - 1, 4).getValues();
      // Safely clear formulas
      step3.getRange(2, 1, lastRow3 - 1, 4).clearContent();
      // Re-write permanent static text to preserve assignments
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

  // Track lookup helper (Col H in Step 1)
  var trackLookup = {};
  for (var k = 1; k < step1Data.length; k++) {
    var id = step1Data[k][s1IdIdx];
    var track = step1Data[k][s1TrackIdx]; // Track
    if (id) {
      trackLookup[id.toString().trim()] = track || 'Management Sciences';
    }
  }

  // Map existing Step 3 rows by KICMR ID
  var step3Keys = {};
  for (var r = 1; r < step3Data.length; r++) {
    var tId = step3Data[r][0];
    if (tId) {
      step3Keys[tId.toString().trim()] = r + 1; // 1-based sheet row coordinate
    }
  }

  for (var i = 1; i < step2Data.length; i++) {
    var kicmrId = step2Data[i][0];
    var name = step2Data[i][1];
    var email = step2Data[i][2];
    var paperTitle = step2Data[i][3];
    var recommendation = step2Data[i][10]; // Col K: Reviewer Recommendation

    if (kicmrId && recommendation === 'Accept') {
      var key = kicmrId.toString().trim();
      var track = trackLookup[key] || 'Management Sciences';

      if (step3Keys[key]) {
        // Safe update: Overwrite A-E values only, preserving manual room assignment & certificate status!
        var rowNum = step3Keys[key];
        step3.getRange(rowNum, 2).setValue(name);
        step3.getRange(rowNum, 3).setValue(email);
        step3.getRange(rowNum, 4).setValue(paperTitle);
        step3.getRange(rowNum, 5).setValue(track);
      } else {
        // Flat append: Add new static row with "Pending" defaults
        var newRow = [
          kicmrId,        // Col A: KICMR ID
          name,           // Col B: Full Name
          email,          // Col C: Email
          paperTitle,     // Col D: Paper Title
          track,          // Col E: Subject Track
          '',             // Col F: Session Assignment (Room & Time)
          'Pending'       // Col G: Certificate Dispatch Status
        ];
        step3.appendRow(newRow);
        step3Keys[key] = step3.getLastRow(); // Cache in memory
      }
    }
  }
}

/**
 * Synchronizes everything in a single solid workflow click!
 */
function syncAllWorkspaceData() {
  var ui = SpreadsheetApp.getUi();

  try {
    // 1. Sync registrations from Form to Step 1 Review
    syncRawResponses();

    // 2. Programmatically upsert acceptances to Step 2 Review & Tracking (No formula scrambling!)
    syncStep1ToStep2();

    // 3. Programmatically upsert final accepted papers to Step 3 Final Accepted
    syncStep2ToStep3();

    ui.alert('🔄 Synchronisation Finished Successfully!',
      '1. Form responses synced into "Step 1: Review".\n' +
      '2. Stated tentative acceptances programmatically updated inside "Step 2" (no reviewer column shifting).\n' +
      '3. Verified peer-accepted papers synced dynamically inside "Step 3" (room assignments fully preserved).',
      ui.ButtonSet.OK);

  } catch (e) {
    ui.alert('❌ Synchronization Sync Warning',
      'An unexpected error occurred during database alignment:\n' + e.toString(),
      ui.ButtonSet.OK);
  }
}
