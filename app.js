// KAMP 2026 - Conference Automation Core Script

document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------
    // INITIALIZATION & STATE MANAGEMENT
    // ----------------------------------------------------
    
    // Default Mock Data matching the user's initial 11 registrations (pre-populated)
    const defaultPresenters = [
        {
            id: "kicmr-001",
            salutation: "Ms.",
            name: "Farwa Nawaz",
            email: "farwa.nawaz@example.com",
            phone: "+92 333 1234567",
            affiliation: "KASBIT, Karachi",
            paperTitle: "Impact of Micro-credentials on Graduate Employability in Karachi Higher Education Sector",
            track: "Management Sciences",
            preference: "Physical",
            status: "Registered",
            sessionSlot: "",
            sessionTrack: ""
        },
        {
            id: "kicmr-002",
            salutation: "Dr.",
            name: "Zeeshan Ali",
            email: "z.ali@uok.edu.pk",
            phone: "+92 300 9876543",
            affiliation: "University of Karachi",
            paperTitle: "A Machine Learning Framework for Predicting Financial Distress in Emerging Markets",
            track: "Computer Science",
            preference: "Physical",
            status: "Accepted",
            sessionSlot: "",
            sessionTrack: ""
        },
        {
            id: "kicmr-003",
            salutation: "Mr.",
            name: "Syed Bilal Shah",
            email: "bilal.shah@iqra.edu.pk",
            phone: "+92 321 4567890",
            affiliation: "Iqra University, Karachi",
            paperTitle: "Green Supply Chain Management Practices and Firm Performance in Pakistan's Pharmaceutical Sector",
            track: "Management Sciences",
            preference: "Online",
            status: "Paper Submitted",
            sessionSlot: "",
            sessionTrack: ""
        },
        {
            id: "kicmr-004",
            salutation: "Ms.",
            name: "Ayesha Jahangir",
            email: "ayesha.j@szabist.edu.pk",
            phone: "+92 345 5678901",
            affiliation: "SZABIST, Karachi",
            paperTitle: "Socio-Cultural Barriers in Women Entrepreneurship: A Qualitative Study of Rural Sindh",
            track: "Social Sciences",
            preference: "Online",
            status: "Slides Submitted",
            sessionSlot: "",
            sessionTrack: ""
        },
        {
            id: "kicmr-005",
            salutation: "Prof.",
            name: "Abdul Waheed",
            email: "a.waheed@neduet.edu.pk",
            phone: "+92 312 3456789",
            affiliation: "NED University of Engineering and Technology",
            paperTitle: "Performance Evaluation of Lightweight Block Cipher Implementations for Resource-Constrained IoT Nodes",
            track: "Computer Science",
            preference: "Physical",
            status: "Presented",
            sessionSlot: "",
            sessionTrack: ""
        },
        {
            id: "kicmr-006",
            salutation: "Dr.",
            name: "Maria Qamar",
            email: "maria.qamar@bahria.edu.pk",
            phone: "+92 334 7654321",
            affiliation: "Bahria University, Karachi",
            paperTitle: "Workplace Inclusivity, Emotional Intelligence and Employee Retention in Private Healthcare Providers",
            track: "Social Sciences",
            preference: "Physical",
            status: "Registered",
            sessionSlot: "",
            sessionTrack: ""
        },
        {
            id: "kicmr-007",
            salutation: "Mr.",
            name: "Imran Khan Niazi",
            email: "imran.niazi@kasbit.edu.pk",
            phone: "+92 301 8887776",
            affiliation: "KASBIT, Karachi",
            paperTitle: "An Analytical Study of ESG Investing Awareness Among Asset Managers in Pakistan",
            track: "Management Sciences",
            preference: "Physical",
            status: "Accepted",
            sessionSlot: "",
            sessionTrack: ""
        },
        {
            id: "kicmr-008",
            salutation: "Dr.",
            name: "Sabeen Fatima",
            email: "s.fatima@lums.edu.pk",
            phone: "+92 322 1112223",
            affiliation: "LUMS, Lahore",
            paperTitle: "Exploring Digital Divides and Online Learning Adaptability in Higher Education During Disasters",
            track: "Social Sciences",
            preference: "Online",
            status: "Paper Submitted",
            sessionSlot: "",
            sessionTrack: ""
        },
        {
            id: "kicmr-009",
            salutation: "Ms.",
            name: "Sadia Parveen",
            email: "sadia.parveen@iba.edu.pk",
            phone: "+92 332 5554443",
            affiliation: "IBA, Karachi",
            paperTitle: "Consumer Ethnocentrism, Brand Love and Local Brand Purchase Intentions in FMCG Markets",
            track: "Management Sciences",
            preference: "Physical",
            status: "Slides Submitted",
            sessionSlot: "",
            sessionTrack: ""
        },
        {
            id: "kicmr-010",
            salutation: "Mr.",
            name: "Daniyal Siddiqui",
            email: "d.siddiqui@nust.edu.pk",
            phone: "+92 341 9990001",
            affiliation: "NUST, Islamabad",
            paperTitle: "Developing a Deep Learning Framework for Real-time Traffic Violations Detection in Karachi Lanes",
            track: "Computer Science",
            preference: "Online",
            status: "Registered",
            sessionSlot: "",
            sessionTrack: ""
        },
        {
            id: "kicmr-011",
            salutation: "Dr.",
            name: "Khurram Shahzad",
            email: "k.shahzad@pu.edu.pk",
            phone: "+92 302 4443332",
            affiliation: "Punjab University, Lahore",
            paperTitle: "The Interplay of Green HR Practices, Audits and Employee Green Behavior in Manufacturing Sectors",
            track: "Management Sciences",
            preference: "Online",
            status: "Rejected",
            sessionSlot: "",
            sessionTrack: ""
        }
    ];

    // Local Storage Data Retrieval
    let presenters = JSON.parse(localStorage.getItem('kamp2026_database'));
    if (!presenters || presenters.length === 0) {
        presenters = defaultPresenters;
        localStorage.setItem('kamp2026_database', JSON.stringify(presenters));
    }
    
    let deskRejectsCount = parseInt(localStorage.getItem('kamp2026_desk_rejects_count')) || 0;

    // Default Email Templates (styled premium KICMR dispatches)
    const defaultTemplates = {
        acceptance: {
            subject: "Tentative Acceptance & Registration Invitation: 10th KICMR 2026",
            body: `Dear {{Salutation}} {{Name}},<br><br>

Thank you for your interest in participating in the <b>10th KASBIT International Conference on Multidisciplinary Research (KICMR) 2026</b>.<br><br>

We are pleased to inform you that your registration details and prospective paper presentation titled <b>"{{PaperTitle}}"</b> have been reviewed. We are delighted to extend a <b>Tentative Acceptance</b> for your research proposal in our <b>{{Track}}</b> track. Your presentation preference is recorded as: <b>{{Preference}} Presentation</b>.<br><br>

Upon submission of the registration form, your application will be reviewed, and a tentative acceptance/confirmation will be communicated between June 12–15, 2026. Authors receiving confirmation will then be requested to submit their full paper by June 20, 2026.<br><br>

The tentative timeline is as follows:
<ul>
    <li><b>Initial Registration:</b> Open through the conference registration link till June 15, 2026</li>
    <li><b>Tentative Acceptance/Confirmation:</b> June 12–15, 2026</li>
    <li><b>Full Paper Submission Deadline:</b> June 20, 2026</li>
    <li><b>Presentation Slides (PPT) Submission:</b> June 25, 2026</li>
    <li><b>Conference Dates:</b> As per the conference schedule i.e. June 29 and 30, 2026</li>
</ul><br>

For participants residing outside Karachi or those unable to attend physically, an online presentation option will also be available. All presenters, whether presenting physically or online, will receive an official Certificate of Presentation after successfully delivering their presentation.<br><br>

Should you require any further information or assistance regarding registration, paper submission, or participation, please feel free to contact us.<br><br>

We look forward to your participation and contribution to KICMR 2026.<br><br>

Warm regards,<br><br>

<b>Conference Secretary</b><br>
10th KASBIT International Conference on Multidisciplinary Research (KICMR) 2026<br>
KASBIT, Karachi`
        },
        rejection: {
            subject: "Update on your KICMR 2026 Registration: {{PaperTitle}}",
            body: `Dear {{Salutation}} {{Name}},<br><br>

Thank you for your interest in participating in the <b>10th KASBIT International Conference on Multidisciplinary Research (KICMR) 2026</b> and for submitting your prospective paper proposal titled <b>"{{PaperTitle}}"</b>.<br><br>

Our academic peer review committee has carefully evaluated all submissions based on academic rigor, methodology, scope, and thematic alignment with this year's conference tracks.<br><br>

Regrettably, we are unable to accept your proposal for presentation at this year's conference. Due to a highly competitive selection process and limited presentation schedule slots, we had to make many difficult decisions.<br><br>

We highly appreciate your research effort and encourage you to continue your work. You are welcome to register and attend the conference sessions as an observer / academic participant.<br><br>

Should you require a certificate of attendance or registration invoice for an observer slot, please feel free to reply to this email.<br><br>

Warm regards,<br><br>

<b>Conference Secretariat</b><br>
10th KASBIT International Conference on Multidisciplinary Research (KICMR) 2026<br>
KASBIT, Karachi`
        },
        paper_reminder: {
            subject: "URGENT REMINDER: Full Paper Submission Deadline (KICMR 2026)",
            body: `Dear {{Salutation}} {{Name}},<br><br>

This is a reminder regarding your tentative acceptance for the <b>10th KASBIT International Conference on Multidisciplinary Research (KICMR) 2026</b>.<br><br>

Your paper title: <b>"{{PaperTitle}}"</b> is tentatively scheduled for presentation. To finalize your slot, the submission of your full-length paper is required on or before <b>June 20, 2026</b>. This deadline is critical to allow our review committee to complete academic reviews and compile the final conference proceedings.<br><br>

Please ensure your manuscript adheres to the KICMR Author Guidelines and is uploaded through the submission portal. If you require templates or guidelines, please reply directly to this email.<br><br>

We highly appreciate your prompt cooperation and look forward to receiving your draft paper.<br><br>

Warm regards,<br><br>

<b>Conference Committee Team</b><br>
10th KASBIT International Conference on Multidisciplinary Research (KICMR) 2026<br>
KASBIT, Karachi`
        },
        ppt_reminder: {
            subject: "Action Required: Presentation Slides (PPT) Submission (KICMR 2026)",
            body: `Dear {{Salutation}} {{Name}},<br><br>

Thank you for submitting your full paper for the <b>10th KASBIT International Conference on Multidisciplinary Research (KICMR) 2026</b>.<br><br>

With the conference dates approaching rapidly (June 29-30), we request all accepted speakers to submit their official **Presentation Slides (PPT/PPTX/PDF)** by **June 25, 2026**.<br><br>

<b>Slide Presentation Instructions:</b>
<ul>
    <li>Total time allocated: 15 minutes (12 mins presentation + 3 mins Q&A).</li>
    <li>Use standard 16:9 widescreen format.</li>
    <li>Ensure the slide structure covers: Abstract, Introduction, Methodology, Results, Discussion, and Key References.</li>
</ul><br>

Please reply to this email directly with your slide attachment, or upload them via the participant dashboard. Pre-loading slide files allows our technical support team in Karachi to ensure seamless transitions during session streams.<br><br>

Thank you for your valuable contribution.<br><br>

Warm regards,<br><br>

<b>Organizing Secretariat</b><br>
KICMR 2026 Conference Management Team`
        },
        scheduler: {
            subject: "Your Official Presentation Slot & Access Link: KICMR 2026",
            body: `Dear {{Salutation}} {{Name}},<br><br>

We are pleased to provide you with the official presentation details for your paper: <b>"{{PaperTitle}}"</b> at the <b>10th KICMR 2026</b>.<br><br>

Your presentation has been scheduled as follows:
<ul>
    <li><b>Presentation Track:</b> {{Track}}</li>
    <li><b>Presentation Mode:</b> {{Preference}}</li>
    <li><b>Session Slot Room:</b> {{Room}}</li>
    <li><b>Scheduled Time:</b> {{Time}}</li>
</ul><br>

<b>Important Instructions for Speakers:</b><br>
* <b>Physical Presenters (Karachi Venue):</b> Please arrive at your allocated Session Hall 15 minutes prior to the slot. Pre-loaded slides will be ready on the podium computers.<br>
* <b>Online Presenters (Zoom Venue):</b> Join using the following Zoom details at least 10 minutes before your slot. Co-hosts will guide you to test audio/video sharing: <b>https://zoom.us/j/kicmr2026meeting</b> (Meeting ID: 948 2026 KICMR).<br><br>

We look forward to an engaging session and your active participation in our discussions.<br><br>

Warm regards,<br><br>

<b>Session Management Chair</b><br>
KICMR 2026 Executive Committee`
        },
        certificate: {
            subject: "Thank You for Presenting at KICMR 2026 & Digital Certificate",
            body: `Dear {{Salutation}} {{Name}},<br><br>

On behalf of the Organizing Committee, we would like to express our sincere gratitude for your active participation and outstanding presentation at the <b>10th KASBIT International Conference on Multidisciplinary Research (KICMR) 2026</b> held on June 29 & 30, 2026.<br><br>

Your presentation of the research work entitled <b>"{{PaperTitle}}"</b> in the <b>{{Track}}</b> track contributed significantly to the academic discussions and standard of our conference.<br><br>

We are pleased to attach your official <b>Digital Certificate of Presentation</b> (high-resolution PDF) with this email. You may also download backups from your participant workspace.<br><br>

Thank you once again for your contribution, and we hope to collaborate with you again in future KASBIT research events.<br><br>

Warm regards,<br><br>

<b>Conference Secretary</b><br>
10th KASBIT International Conference on Multidisciplinary Research (KICMR) 2026<br>
KASBIT, Karachi`
        }
    };

    let templates = JSON.parse(localStorage.getItem('kamp2026_templates'));
    if (!templates) {
        templates = defaultTemplates;
        localStorage.setItem('kamp2026_templates', JSON.stringify(templates));
    }

    // Active Tab tracking
    let activeTab = 'dashboard';
    
    // Checkbox selections in the table
    let selectedPresenterIds = [];
    
    // File upload parsing mapping states
    let csvParsedHeaders = [];
    let csvParsedRows = [];

    // ----------------------------------------------------
    // TAB NAVIGATION CONTROLLER
    // ----------------------------------------------------
    const menuItems = document.querySelectorAll('.menu-item');
    const tabPanes = document.querySelectorAll('.tab-pane');

    menuItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const targetTab = item.getAttribute('data-tab');
            
            // Toggle active classes
            menuItems.forEach(mi => mi.classList.remove('active'));
            tabPanes.forEach(tp => tp.classList.remove('active'));
            
            item.classList.add('active');
            const targetPane = document.getElementById(`tab-${targetTab}`);
            if (targetPane) targetPane.classList.add('active');
            
            activeTab = targetTab;
            
            // Tab change hook callbacks
            if (activeTab === 'dashboard') {
                updateDashboardData();
            } else if (activeTab === 'database') {
                renderPresentersTable();
            } else if (activeTab === 'email-studio') {
                initEmailStudio();
            } else if (activeTab === 'certificate-hub') {
                initCertificateHub();
            } else if (activeTab === 'scheduler') {
                initScheduler();
            }
        });
    });

    // ----------------------------------------------------
    // METRICS & DASHBOARD CONTROLS
    // ----------------------------------------------------
    function updateDashboardData() {
        const total = presenters.length;
        const accepted = presenters.filter(p => ['Accepted', 'Paper Submitted', 'Slides Submitted', 'Presented'].includes(p.status)).length;
        const papers = presenters.filter(p => ['Paper Submitted', 'Slides Submitted', 'Presented'].includes(p.status)).length;
        const slides = presenters.filter(p => ['Slides Submitted', 'Presented'].includes(p.status)).length;
        const presented = presenters.filter(p => p.status === 'Presented').length;

        // Populate metrics counter cards with animations
        animateCounter('metric-registered', total);
        animateCounter('metric-desk-rejected', deskRejectsCount);
        animateCounter('metric-papers', papers);
        animateCounter('metric-slides', slides);
        animateCounter('metric-presented', presented);

        // Update helper status percentages
        document.getElementById('metric-papers-pct').innerText = `${accepted > 0 ? Math.round((papers/accepted)*100) : 0}% of accepted papers`;
        document.getElementById('metric-slides-pct').innerText = `${papers > 0 ? Math.round((slides/papers)*100) : 0}% of paper authors`;
        
        // Update sidebar counts
        document.getElementById('badge-total-count').innerText = total;

        // Auto timeline progress tracking based on statuses
        updateTimelineProgress(total, accepted, papers, slides, presented);
    }

    function animateCounter(id, targetValue) {
        const el = document.getElementById(id);
        if (!el) return;
        const startValue = parseInt(el.innerText) || 0;
        if (startValue === targetValue) {
            el.innerText = targetValue;
            return;
        }
        let duration = 800; // ms
        let startTime = null;

        function animationStep(currentTime) {
            if (!startTime) startTime = currentTime;
            const progress = Math.min((currentTime - startTime) / duration, 1);
            el.innerText = Math.floor(progress * (targetValue - startValue) + startValue);
            if (progress < 1) {
                requestAnimationFrame(animationStep);
            } else {
                el.innerText = targetValue;
            }
        }
        requestAnimationFrame(animationStep);
    }

    function updateTimelineProgress(total, accepted, papers, slides, presented) {
        // Complete checklist circles based on database state
        const importCheck = document.getElementById('task-import-check');
        const reviewCheck = document.getElementById('task-review-check');
        const acceptanceEmails = document.getElementById('task-acceptance-emails');
        const fullPaperCheck = document.getElementById('task-full-paper-check');
        const slidesCheck = document.getElementById('task-slides-check');
        const scheduleCheck = document.getElementById('task-schedule-dispatch');
        const certCheck = document.getElementById('task-certificates');

        // Check 1: Import Synced
        if (total > 0) {
            importCheck.classList.add('completed');
            importCheck.querySelector('.task-checkbox').innerHTML = '<i class="fa-solid fa-circle-check"></i>';
        } else {
            importCheck.classList.remove('completed');
            importCheck.querySelector('.task-checkbox').innerHTML = '<i class="fa-regular fa-circle"></i>';
        }

        // Check 2: Review Accepted
        if (accepted > 0) {
            reviewCheck.classList.add('completed');
            reviewCheck.querySelector('.task-checkbox').innerHTML = '<i class="fa-solid fa-circle-check"></i>';
        } else {
            reviewCheck.classList.remove('completed');
            reviewCheck.querySelector('.task-checkbox').innerHTML = '<i class="fa-regular fa-circle"></i>';
        }

        // Check 3: Acceptances Sent (We check if they moved past registered)
        if (accepted > 0 && presenters.some(p => p.status !== 'Registered' && p.status !== 'Rejected')) {
            acceptanceEmails.classList.add('completed');
            acceptanceEmails.querySelector('.task-checkbox').innerHTML = '<i class="fa-solid fa-circle-check"></i>';
        } else {
            acceptanceEmails.classList.remove('completed');
            acceptanceEmails.querySelector('.task-checkbox').innerHTML = '<i class="fa-regular fa-circle"></i>';
        }

        // Check 4: Papers collected
        if (papers > 0) {
            fullPaperCheck.classList.add('completed');
            fullPaperCheck.querySelector('.task-checkbox').innerHTML = '<i class="fa-solid fa-circle-check"></i>';
        } else {
            fullPaperCheck.classList.remove('completed');
            fullPaperCheck.querySelector('.task-checkbox').innerHTML = '<i class="fa-regular fa-circle"></i>';
        }

        // Check 5: Slides collected
        if (slides > 0) {
            slidesCheck.classList.add('completed');
            slidesCheck.querySelector('.task-checkbox').innerHTML = '<i class="fa-solid fa-circle-check"></i>';
        } else {
            slidesCheck.classList.remove('completed');
            slidesCheck.querySelector('.task-checkbox').innerHTML = '<i class="fa-regular fa-circle"></i>';
        }

        // Check 6: Scheduled (if any presenter has a slot assigned)
        if (presenters.some(p => p.sessionSlot && p.sessionSlot !== "")) {
            scheduleCheck.classList.add('completed');
            scheduleCheck.querySelector('.task-checkbox').innerHTML = '<i class="fa-solid fa-circle-check"></i>';
        } else {
            scheduleCheck.classList.remove('completed');
            scheduleCheck.querySelector('.task-checkbox').innerHTML = '<i class="fa-regular fa-circle"></i>';
        }

        // Check 7: Certificates generated
        if (presented > 0) {
            certCheck.classList.add('completed');
            certCheck.querySelector('.task-checkbox').innerHTML = '<i class="fa-solid fa-circle-check"></i>';
        } else {
            certCheck.classList.remove('completed');
            certCheck.querySelector('.task-checkbox').innerHTML = '<i class="fa-regular fa-circle"></i>';
        }
    }

    // ----------------------------------------------------
    // PRESENTER TABLE RENDERING & FILTERING
    // ----------------------------------------------------
    const dbSearchInput = document.getElementById('db-search');
    const globalSearchInput = document.getElementById('global-search');
    const filterStatus = document.getElementById('filter-status');
    const filterPreference = document.getElementById('filter-preference');
    const presentersBody = document.getElementById('presenters-list-body');
    const selectAllCheckbox = document.getElementById('check-select-all');
    const batchActionsPanel = document.getElementById('batch-actions-panel');
    const batchSelectedCount = document.getElementById('batch-selected-count');

    // Live search event listeners
    if (dbSearchInput) dbSearchInput.addEventListener('input', renderPresentersTable);
    if (filterStatus) filterStatus.addEventListener('change', renderPresentersTable);
    if (filterPreference) filterPreference.addEventListener('change', renderPresentersTable);
    
    if (globalSearchInput) {
        globalSearchInput.addEventListener('input', () => {
            if (activeTab !== 'database') {
                // Route to database tab and trigger search
                document.querySelector('.menu-item[data-tab="database"]').click();
            }
            dbSearchInput.value = globalSearchInput.value;
            renderPresentersTable();
        });
    }

    if (selectAllCheckbox) {
        selectAllCheckbox.addEventListener('change', (e) => {
            const visibleRowCheckboxes = document.querySelectorAll('.row-select-checkbox');
            selectedPresenterIds = [];
            visibleRowCheckboxes.forEach(cb => {
                cb.checked = e.target.checked;
                const row = cb.closest('tr');
                const id = cb.getAttribute('data-id');
                if (e.target.checked) {
                    selectedPresenterIds.push(id);
                    row.classList.add('selected');
                } else {
                    row.classList.remove('selected');
                }
            });
            updateBatchPanelState();
        });
    }

    function renderPresentersTable() {
        const query = dbSearchInput.value.toLowerCase();
        const statusFilter = filterStatus.value;
        const preferenceFilter = filterPreference.value;

        // Filter database
        const filtered = presenters.filter(p => {
            const matchesSearch = 
                p.name.toLowerCase().includes(query) ||
                p.email.toLowerCase().includes(query) ||
                p.affiliation.toLowerCase().includes(query) ||
                p.paperTitle.toLowerCase().includes(query) ||
                p.track.toLowerCase().includes(query);
            
            const matchesStatus = statusFilter === 'all' || p.status === statusFilter;
            const matchesPreference = preferenceFilter === 'all' || p.preference === preferenceFilter;

            return matchesSearch && matchesStatus && matchesPreference;
        });

        // Clear selection states
        selectAllCheckbox.checked = false;
        selectedPresenterIds = [];
        updateBatchPanelState();

        // Render rows
        if (filtered.length === 0) {
            presentersBody.innerHTML = `
                <tr class="empty-state-row">
                    <td colspan="7">
                        <div class="empty-state">
                            <i class="fa-solid fa-folder-open"></i>
                            <h3>No presenters found</h3>
                            <p>Try clearing your active filters or double check your search keywords.</p>
                        </div>
                    </td>
                </tr>
            `;
            document.getElementById('table-entries-count').innerText = `Showing 0 of ${presenters.length} entries`;
            return;
        }

        presentersBody.innerHTML = '';
        filtered.forEach(p => {
            const tr = document.createElement('tr');
            tr.setAttribute('data-id', p.id);
            if (selectedPresenterIds.includes(p.id)) {
                tr.classList.add('selected');
            }

            // Create initial status badges CSS classes
            const statusClass = p.status.toLowerCase().replace(/ /g, '-');
            const preferenceClass = p.preference.toLowerCase();
            const initials = p.name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase();

            tr.innerHTML = `
                <td><input type="checkbox" class="row-select-checkbox" data-id="${p.id}" ${selectedPresenterIds.includes(p.id) ? 'checked' : ''}></td>
                <td>
                    <div class="user-profile-cell">
                        <div class="user-avatar">${initials}</div>
                        <div class="user-info">
                            <h4>${p.salutation} ${p.name}</h4>
                            <span>${p.email} | ${p.phone || 'No phone'}</span>
                        </div>
                    </div>
                </td>
                <td>
                    <div class="affiliation-cell">
                        <strong>${p.affiliation}</strong>
                        <span>Track: ${p.track}</span>
                    </div>
                </td>
                <td>
                    <div class="paper-title-cell" title="${p.paperTitle}">${p.paperTitle}</div>
                </td>
                <td>
                    <span class="mode-pill ${preferenceClass}">
                        <i class="fa-solid ${p.preference === 'Physical' ? 'fa-building-columns' : 'fa-video'}"></i>
                        ${p.preference}
                    </span>
                </td>
                <td>
                    <span style="font-weight: 500; color: var(--text-secondary);">${p.reference || 'Direct'}</span>
                </td>
                <td>
                    <span class="status-pill ${statusClass}">${p.status}</span>
                </td>
                <td>
                    <div class="actions-cell">
                        <button class="btn-icon btn-edit-presenter" data-id="${p.id}" title="Edit details">
                            <i class="fa-solid fa-pencil"></i>
                        </button>
                        <button class="btn-icon delete btn-delete-presenter" data-id="${p.id}" title="Remove record">
                            <i class="fa-solid fa-trash-can"></i>
                        </button>
                    </div>
                </td>
            `;

            // Bind checkbox events inside row
            const checkbox = tr.querySelector('.row-select-checkbox');
            checkbox.addEventListener('change', (e) => {
                if (e.target.checked) {
                    selectedPresenterIds.push(p.id);
                    tr.classList.add('selected');
                } else {
                    selectedPresenterIds = selectedPresenterIds.filter(id => id !== p.id);
                    tr.classList.remove('selected');
                }
                updateBatchPanelState();
            });

            // Bind individual edit/delete triggers
            tr.querySelector('.btn-edit-presenter').addEventListener('click', (e) => {
                e.stopPropagation();
                openPresenterEditModal(p);
            });

            tr.querySelector('.btn-delete-presenter').addEventListener('click', (e) => {
                e.stopPropagation();
                if (confirm(`Are you sure you want to remove ${p.salutation} ${p.name} from the database?`)) {
                    presenters = presenters.filter(x => x.id !== p.id);
                    saveDatabase();
                    renderPresentersTable();
                    updateDashboardData();
                }
            });

            presentersBody.appendChild(tr);
        });

        document.getElementById('table-entries-count').innerText = `Showing ${filtered.length} of ${presenters.length} entries`;
    }

    function updateBatchPanelState() {
        if (selectedPresenterIds.length > 0) {
            batchActionsPanel.style.display = 'flex';
            batchSelectedCount.innerText = `${selectedPresenterIds.length} presenter(s) selected`;
        } else {
            batchActionsPanel.style.display = 'none';
        }
    }

    // ----------------------------------------------------
    // CSV PARSER ENGINE & GOOGLE SHEETS IMPORT (OPTION A)
    // ----------------------------------------------------
    const fileInputMain = document.getElementById('csv-file-input');
    const fileInputEmpty = document.getElementById('csv-file-input-empty');
    const modalCsvMapper = document.getElementById('modal-csv-mapper');
    const fieldsContainer = document.getElementById('mapper-fields-container');
    const btnCancelMapping = document.getElementById('btn-cancel-mapping');
    const btnCloseMapper = document.getElementById('btn-close-mapper');
    const btnCompleteMapping = document.getElementById('btn-complete-mapping');

    if (fileInputMain) fileInputMain.addEventListener('change', handleCsvFileSelect);
    if (fileInputEmpty) fileInputEmpty.addEventListener('change', handleCsvFileSelect);

    function handleCsvFileSelect(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = function(evt) {
            const csvText = evt.target.result;
            parseCSV(csvText);
        };
        reader.readAsText(file);
        
        // Reset file inputs so same file can be loaded again
        e.target.value = '';
    }

    function parseCSV(text) {
        // Clean robust CSV line-splitting that respects quoted strings
        const lines = [];
        let row = [""];
        let inQuotes = false;

        for (let i = 0; i < text.length; i++) {
            let char = text[i];
            let nextChar = text[i+1];

            if (char === '"') {
                if (inQuotes && nextChar === '"') {
                    row[row.length - 1] += '"'; // Escaped double quote
                    i++;
                } else {
                    inQuotes = !inQuotes; // Toggle quotes block
                }
            } else if (char === ',' && !inQuotes) {
                row.push(''); // Start new field
            } else if ((char === '\r' || char === '\n') && !inQuotes) {
                if (char === '\r' && nextChar === '\n') {
                    i++;
                }
                lines.push(row);
                row = [''];
            } else {
                row[row.length - 1] += char;
            }
        }
        if (row.length > 1 || row[0] !== '') {
            lines.push(row);
        }

        if (lines.length < 2) {
            alert("The uploaded file does not contain enough records to parse columns!");
            return;
        }

        // Get headers and rows
        csvParsedHeaders = lines[0].map(h => h.trim());
        csvParsedRows = lines.slice(1).filter(r => r.length === csvParsedHeaders.length || r.some(c => c.trim() !== ''));

        openCsvMapperModal();
    }

    const fieldMapTargets = [
        { key: 'salutation', label: 'Salutation / Title (e.g. Mr, Ms, Dr)', defaultPatterns: ['title', 'salutation', 'honorific', 'designation'] },
        { key: 'name', label: 'Full Name', defaultPatterns: ['name', 'full name', 'presenter name', 'author'] },
        { key: 'email', label: 'Email Address', defaultPatterns: ['email', 'e-mail', 'mail'] },
        { key: 'phone', label: 'Contact Phone Number', defaultPatterns: ['phone', 'contact', 'mobile', 'whatsapp'] },
        { key: 'affiliation', label: 'Institution / Organization', defaultPatterns: ['institution', 'affiliation', 'organization', 'university', 'dept'] },
        { key: 'paperTitle', label: 'Research Paper Title', defaultPatterns: ['paper title', 'title of paper', 'topic', 'research title', 'abstract title'] },
        { key: 'track', label: 'Subject Track / Discipline', defaultPatterns: ['track', 'discipline', 'subject', 'department', 'theme'] },
        { key: 'preference', label: 'Presentation Mode Preference', defaultPatterns: ['preference', 'mode', 'presentation mode', 'attendance', 'type'] },
        { key: 'reference', label: 'Referral Reference / Source', defaultPatterns: ['reference', 'source', 'referrer', 'identifier', 'how did you hear'] },
        { key: 'status', label: 'Default Status', defaultPatterns: ['status', 'stage'] }
    ];

    function openCsvMapperModal() {
        fieldsContainer.innerHTML = '';
        
        fieldMapTargets.forEach(target => {
            const rowDiv = document.createElement('div');
            rowDiv.className = 'mapper-row';
            
            // Try to auto-detect matching column index
            let selectedIdx = -1;
            for (let i = 0; i < csvParsedHeaders.length; i++) {
                const header = csvParsedHeaders[i].toLowerCase();
                const matchesPattern = target.defaultPatterns.some(pat => header.includes(pat));
                if (matchesPattern) {
                    selectedIdx = i;
                    break;
                }
            }

            // Create dropdown options
            let optionsHTML = `<option value="-1">-- Skip / Ignore Field --</option>`;
            if (target.key === 'salutation') {
                optionsHTML += `<option value="fixed:Mr.">Use fixed "Mr."</option>`;
                optionsHTML += `<option value="fixed:Ms.">Use fixed "Ms."</option>`;
                optionsHTML += `<option value="fixed:Dr.">Use fixed "Dr."</option>`;
            }
            if (target.key === 'preference') {
                optionsHTML += `<option value="fixed:Physical">Use fixed "Physical"</option>`;
                optionsHTML += `<option value="fixed:Online">Use fixed "Online"</option>`;
            }
            if (target.key === 'status') {
                optionsHTML += `<option value="fixed:Registered" selected>Use fixed "Registered (Reviewing)"</option>`;
            }

            csvParsedHeaders.forEach((header, index) => {
                const isSelected = index === selectedIdx ? 'selected' : '';
                optionsHTML += `<option value="${index}" ${isSelected}>Column: ${header}</option>`;
            });

            rowDiv.innerHTML = `
                <div class="mapper-label">${target.label}</div>
                <div class="mapper-select-wrapper">
                    <select class="mapper-field-selector" data-target-key="${target.key}">
                        ${optionsHTML}
                    </select>
                </div>
            `;
            fieldsContainer.appendChild(rowDiv);
        });

        modalCsvMapper.style.display = 'flex';
    }

    function closeCsvMapperModal() {
        modalCsvMapper.style.display = 'none';
    }

    if (btnCancelMapping) btnCancelMapping.addEventListener('click', closeCsvMapperModal);
    if (btnCloseMapper) btnCloseMapper.addEventListener('click', closeCsvMapperModal);
    
    if (btnCompleteMapping) {
        btnCompleteMapping.addEventListener('click', () => {
            const selectors = document.querySelectorAll('.mapper-field-selector');
            const mappingConfig = {};
            
            selectors.forEach(sel => {
                const key = sel.getAttribute('data-target-key');
                mappingConfig[key] = sel.value;
            });

            let newRegistrationsCount = 0;
            const tempDatabase = [];

            csvParsedRows.forEach((row, rowIdx) => {
                const presenterObj = {
                    id: `kicmr-${Date.now().toString(36)}-${rowIdx}`,
                    salutation: "Mr.",
                    name: "",
                    email: "",
                    phone: "",
                    affiliation: "KASBIT",
                    paperTitle: "Research Paper Title",
                    track: "Management Sciences",
                    preference: "Physical",
                    reference: "Direct",
                    status: "Registered",
                    sessionSlot: "",
                    sessionTrack: ""
                };

                let hasValidData = false;

                fieldMapTargets.forEach(target => {
                    const mappedVal = mappingConfig[target.key];
                    if (mappedVal.startsWith('fixed:')) {
                        presenterObj[target.key] = mappedVal.split(':')[1];
                    } else {
                        const colIdx = parseInt(mappedVal);
                        if (colIdx >= 0 && colIdx < row.length) {
                            const rawCell = row[colIdx].trim();
                            if (rawCell) {
                                presenterObj[target.key] = rawCell;
                                hasValidData = true;
                            }
                        }
                    }
                });

                // Validation filter: ensure name and email are present to add to database
                if (presenterObj.name && presenterObj.email) {
                    tempDatabase.push(presenterObj);
                    newRegistrationsCount++;
                }
            });

            if (tempDatabase.length > 0) {
                // Merge with existing or overwrite? Let's append but check for duplicate emails
                tempDatabase.forEach(newP => {
                    const dupIndex = presenters.findIndex(existingP => existingP.email.toLowerCase() === newP.email.toLowerCase());
                    if (dupIndex !== -1) {
                        // Update existing co-details
                        presenters[dupIndex] = { ...presenters[dupIndex], ...newP, id: presenters[dupIndex].id };
                    } else {
                        presenters.push(newP);
                    }
                });

                saveDatabase();
                closeCsvMapperModal();
                // Reset deskRejectsCount to 0 as it's a manual offline sync
                deskRejectsCount = 0;
                localStorage.setItem('kamp2026_desk_rejects_count', 0);
                alert(`Successfully processed KICMR CSV: imported/synchronized ${newRegistrationsCount} presenters into local storage!`);
                renderPresentersTable();
                updateDashboardData();
            } else {
                alert("We couldn't parse any valid presenter records. Please verify that Name and Email columns are mapped correctly.");
            }
        });
    }

    // Export Database as offline backup JSON
    const btnExportDb = document.getElementById('btn-export-db');
    if (btnExportDb) {
        btnExportDb.addEventListener('click', () => {
            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(presenters, null, 2));
            const downloadAnchor = document.createElement('a');
            downloadAnchor.setAttribute("href", dataStr);
            downloadAnchor.setAttribute("download", `KICMR_2026_Database_Backup_${new Date().toISOString().split('T')[0]}.json`);
            document.body.appendChild(downloadAnchor);
            downloadAnchor.click();
            downloadAnchor.remove();
        });
    }

    // Save state back to browser cache
    function saveDatabase() {
        localStorage.setItem('kamp2026_database', JSON.stringify(presenters));
    }

    // ----------------------------------------------------
    // INDIVIDUAL PRESENTER FORM (MODAL)
    // ----------------------------------------------------
    const modalPresenterForm = document.getElementById('modal-presenter-form');
    const presenterForm = document.getElementById('presenter-edit-form');
    const btnAddPresenter = document.getElementById('btn-add-presenter');
    const btnClosePresenterForm = document.getElementById('btn-close-presenter-form');
    const btnCancelPresenterForm = document.getElementById('btn-cancel-presenter-form');
    const btnSavePresenterForm = document.getElementById('btn-save-presenter-form');

    if (btnAddPresenter) {
        btnAddPresenter.addEventListener('click', () => {
            document.getElementById('presenter-modal-title').innerHTML = '<i class="fa-solid fa-user-plus"></i> Add New Presenter';
            presenterForm.reset();
            document.getElementById('edit-id').value = '';
            modalPresenterForm.style.display = 'flex';
        });
    }

    function openPresenterEditModal(p) {
        document.getElementById('presenter-modal-title').innerHTML = '<i class="fa-solid fa-user-edit"></i> Edit Presenter Details';
        document.getElementById('edit-id').value = p.id;
        document.getElementById('edit-salutation').value = p.salutation;
        document.getElementById('edit-name').value = p.name;
        document.getElementById('edit-email').value = p.email;
        document.getElementById('edit-phone').value = p.phone || '';
        document.getElementById('edit-affiliation').value = p.affiliation;
        document.getElementById('edit-paper-title').value = p.paperTitle;
        document.getElementById('edit-track').value = p.track || '';
        document.getElementById('edit-preference').value = p.preference;
        document.getElementById('edit-reference').value = p.reference || '';
        document.getElementById('edit-status').value = p.status;
        
        modalPresenterForm.style.display = 'flex';
    }

    function closePresenterFormModal() {
        modalPresenterForm.style.display = 'none';
    }

    if (btnClosePresenterForm) btnClosePresenterForm.addEventListener('click', closePresenterFormModal);
    if (btnCancelPresenterForm) btnCancelPresenterForm.addEventListener('click', closePresenterFormModal);
    
    if (btnSavePresenterForm) {
        btnSavePresenterForm.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Basic HTML5 validation trigger
            if (!presenterForm.checkValidity()) {
                presenterForm.reportValidity();
                return;
            }

            const id = document.getElementById('edit-id').value;
            const updatedPresenter = {
                salutation: document.getElementById('edit-salutation').value,
                name: document.getElementById('edit-name').value,
                email: document.getElementById('edit-email').value,
                phone: document.getElementById('edit-phone').value,
                affiliation: document.getElementById('edit-affiliation').value,
                paperTitle: document.getElementById('edit-paper-title').value,
                track: document.getElementById('edit-track').value || 'Multidisciplinary',
                preference: document.getElementById('edit-preference').value,
                reference: document.getElementById('edit-reference').value || 'Direct',
                status: document.getElementById('edit-status').value
            };

            if (id) {
                // Editing existing presenter record
                const idx = presenters.findIndex(x => x.id === id);
                if (idx !== -1) {
                    presenters[idx] = { ...presenters[idx], ...updatedPresenter };
                }
            } else {
                // Creating a new presenter record manually
                updatedPresenter.id = `kicmr-${Date.now().toString(36)}`;
                updatedPresenter.sessionSlot = "";
                updatedPresenter.sessionTrack = "";
                presenters.push(updatedPresenter);
            }

            saveDatabase();
            closePresenterFormModal();
            renderPresentersTable();
            updateDashboardData();
        });
    }

    // ----------------------------------------------------
    // BATCH UPDATE STATUS (MODAL)
    // ----------------------------------------------------
    const modalBatchStatus = document.getElementById('modal-batch-status');
    const btnBatchStatus = document.getElementById('btn-batch-status');
    const btnCloseBatchStatus = document.getElementById('btn-close-batch-status');
    const btnCancelBatchStatus = document.getElementById('btn-cancel-batch-status');
    const btnApplyBatchStatus = document.getElementById('btn-apply-batch-status');

    if (btnBatchStatus) {
        btnBatchStatus.addEventListener('click', () => {
            document.getElementById('batch-status-target-count').innerText = selectedPresenterIds.length;
            modalBatchStatus.style.display = 'flex';
        });
    }

    function closeBatchStatusModal() {
        modalBatchStatus.style.display = 'none';
    }

    if (btnCloseBatchStatus) btnCloseBatchStatus.addEventListener('click', closeBatchStatusModal);
    if (btnCancelBatchStatus) btnCancelBatchStatus.addEventListener('click', closeBatchStatusModal);

    if (btnApplyBatchStatus) {
        btnApplyBatchStatus.addEventListener('click', () => {
            const newStatus = document.getElementById('batch-status-select').value;
            
            selectedPresenterIds.forEach(id => {
                const idx = presenters.findIndex(x => x.id === id);
                if (idx !== -1) {
                    presenters[idx].status = newStatus;
                }
            });

            saveDatabase();
            closeBatchStatusModal();
            selectedPresenterIds = [];
            selectAllCheckbox.checked = false;
            updateBatchPanelState();
            renderPresentersTable();
            updateDashboardData();
            alert(`Updated status of select records to: ${newStatus}`);
        });
    }

    // ----------------------------------------------------
    // EMAIL STUDIO (COMPILATION & COMMUNICATIONS)
    // ----------------------------------------------------
    const emailSelector = document.getElementById('email-template-selector');
    const emailSubjectInput = document.getElementById('email-subject-input');
    const emailBodyInput = document.getElementById('email-body-input');
    const previewRecipientSelector = document.getElementById('preview-recipient');
    const previewToEmail = document.getElementById('preview-to-email');
    const previewSubjectLine = document.getElementById('preview-subject-line');
    const previewBodyContent = document.getElementById('preview-body-content');
    const btnTriggerMailto = document.getElementById('btn-trigger-mailto');
    const btnCopyClipboard = document.getElementById('btn-copy-clipboard');
    const btnExportPythonQueue = document.getElementById('btn-export-python-queue');
    const btnResetTemplate = document.getElementById('btn-reset-template');
    const btnSaveTemplate = document.getElementById('btn-save-template');

    // Routing into Studio Tab
    if (emailSelector) emailSelector.addEventListener('change', loadSelectedEmailTemplate);
    if (previewRecipientSelector) previewRecipientSelector.addEventListener('change', compileEmailPreview);
    
    if (emailSubjectInput) emailSubjectInput.addEventListener('input', compileEmailPreview);
    if (emailBodyInput) emailBodyInput.addEventListener('input', compileEmailPreview);

    function initEmailStudio() {
        // Populating the dynamic preview recipients dropdown
        if (!previewRecipientSelector) return;
        previewRecipientSelector.innerHTML = '';
        
        if (presenters.length === 0) {
            previewRecipientSelector.innerHTML = '<option value="">No presenters loaded</option>';
            return;
        }

        presenters.forEach(p => {
            const option = document.createElement('option');
            option.value = p.id;
            option.innerText = `${p.salutation} ${p.name} (${p.status})`;
            previewRecipientSelector.appendChild(option);
        });

        // Trigger loading the initial selected template
        loadSelectedEmailTemplate();
    }

    function loadSelectedEmailTemplate() {
        const key = emailSelector.value;
        const tmpl = templates[key] || defaultTemplates[key];
        
        emailSubjectInput.value = tmpl.subject;
        emailBodyInput.value = tmpl.body;
        
        compileEmailPreview();
    }

    function compileEmailPreview() {
        const pId = previewRecipientSelector.value;
        if (!pId) {
            previewToEmail.innerText = 'recipient@kasbit.edu.pk';
            previewSubjectLine.innerText = 'Email Subject Preview';
            previewBodyContent.innerHTML = '<p style="color: grey; font-style: italic;">To preview your email templates, sync Google Sheet data or manually add participants in the Database tab.</p>';
            return;
        }

        const presenter = presenters.find(x => x.id === pId);
        if (!presenter) return;

        previewToEmail.innerText = `${presenter.name} <${presenter.email}>`;
        
        // Subject line interpolation
        let subject = emailSubjectInput.value;
        subject = interpolateText(subject, presenter);
        previewSubjectLine.innerText = subject;

        // Body content HTML interpolation
        let body = emailBodyInput.value;
        body = interpolateText(body, presenter);
        previewBodyContent.innerHTML = body;

        // Bind dynamic client-side desktop Mailto action
        // Encodes body and replaces <br> with proper CRLF to display perfectly in Outlook/Thunderbird
        const plainBodyText = body
            .replace(/<br\s*\/?>/gi, '\r\n')
            .replace(/<\/p>/gi, '\r\n\r\n')
            .replace(/<li>/gi, '* ')
            .replace(/<\/li>/gi, '\r\n')
            .replace(/<[^>]+>/g, ''); // Strip remaining bold/list HTML tag decorations

        const mailtoHref = `mailto:${presenter.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(plainBodyText)}`;
        btnTriggerMailto.setAttribute('href', mailtoHref);
    }

    function interpolateText(txt, p) {
        // Map track slot information details
        const sessionRoom = p.sessionSlot ? p.sessionSlot.split('|')[0].trim() : "Main Auditorium Hall A";
        const sessionTime = p.sessionSlot ? p.sessionSlot.split('|')[1].trim() : "June 29, 2026 - 11:30 AM (Slot 2)";

        return txt
            .replace(/{{Salutation}}/g, p.salutation || 'Mr./Ms.')
            .replace(/{{Name}}/g, p.name || 'Author Name')
            .replace(/{{PaperTitle}}/g, p.paperTitle || 'Research Title')
            .replace(/{{Track}}/g, p.track || 'Multidisciplinary Research')
            .replace(/{{Preference}}/g, p.preference || 'Physical')
            .replace(/{{Room}}/g, sessionRoom)
            .replace(/{{Time}}/g, sessionTime);
    }

    // Save Template Edits locally
    if (btnSaveTemplate) {
        btnSaveTemplate.addEventListener('click', () => {
            const key = emailSelector.value;
            templates[key] = {
                subject: emailSubjectInput.value,
                body: emailBodyInput.value
            };
            localStorage.setItem('kamp2026_templates', JSON.stringify(templates));
            alert("Email template changes successfully saved to your system cache!");
        });
    }

    // Reset default styling
    if (btnResetTemplate) {
        btnResetTemplate.addEventListener('click', () => {
            if (confirm("Reset current template design back to KAMP default standard rules?")) {
                const key = emailSelector.value;
                templates[key] = { ...defaultTemplates[key] };
                localStorage.setItem('kamp2026_templates', JSON.stringify(templates));
                loadSelectedEmailTemplate();
            }
        });
    }

    // Copy formatted template markup to clipboard
    if (btnCopyClipboard) {
        btnCopyClipboard.addEventListener('click', () => {
            const markup = previewBodyContent.innerHTML;
            navigator.clipboard.writeText(markup).then(() => {
                alert("HTML content successfully copied to clipboard! You can paste this directly into Gmail / HTML compose box.");
            });
        });
    }

    // Export entire mailing dispatch queue JSON bundle for our Python smtp core script
    if (btnExportPythonQueue) {
        btnExportPythonQueue.addEventListener('click', () => {
            const key = emailSelector.value;
            const subjectTemplate = emailSubjectInput.value;
            const bodyTemplate = emailBodyInput.value;
            
            // Build queue payloads
            const queueItems = presenters.map(p => {
                return {
                    id: p.id,
                    salutation: p.salutation,
                    name: p.name,
                    email: p.email,
                    subject: interpolateText(subjectTemplate, p),
                    body: interpolateText(bodyTemplate, p)
                };
            });

            const queueData = {
                templateKey: key,
                createdAt: new Date().toISOString(),
                queue: queueItems
            };

            const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(queueData, null, 2));
            const downloadAnchor = document.createElement('a');
            downloadAnchor.setAttribute("href", dataStr);
            downloadAnchor.setAttribute("download", `kicmr_mail_queue_${key}_${Date.now()}.json`);
            document.body.appendChild(downloadAnchor);
            downloadAnchor.click();
            downloadAnchor.remove();
            
            alert("Downloaded python dispatch queue bundle. Pipe this JSON into 'email_dispatcher.py' to run secure bulk delivery.");
        });
    }

    // ----------------------------------------------------
    // CERTIFICATE HUB ENGINE (HTML5 HIGH-RES CANVAS CANVAS)
    // ----------------------------------------------------
    const certCanvas = document.getElementById('certificate-canvas');
    const certThemeSelect = document.getElementById('cert-theme');
    const certSignatoryInput = document.getElementById('cert-signatory');
    const certSignatoryTitleInput = document.getElementById('cert-signatory-title');
    const certDateInput = document.getElementById('cert-date');
    const btnDownloadPdf = document.getElementById('btn-download-single-pdf');
    const btnSwapPreview = document.getElementById('btn-preview-cert-recipient');
    const btnBatchCerts = document.getElementById('btn-batch-generate-certs');
    
    let currentCertPresenterIdx = 0;

    if (certThemeSelect) certThemeSelect.addEventListener('change', drawCertificateTemplate);
    if (certSignatoryInput) certSignatoryInput.addEventListener('input', drawCertificateTemplate);
    if (certSignatoryTitleInput) certSignatoryTitleInput.addEventListener('input', drawCertificateTemplate);
    if (certDateInput) certDateInput.addEventListener('input', drawCertificateTemplate);
    
    if (btnSwapPreview) {
        btnSwapPreview.addEventListener('click', () => {
            const eligible = getEligibleCertPresenters();
            if (eligible.length === 0) return;
            
            currentCertPresenterIdx = (currentCertPresenterIdx + 1) % eligible.length;
            drawCertificateTemplate();
        });
    }

    function initCertificateHub() {
        const eligible = getEligibleCertPresenters();
        const presentedCount = presenters.filter(p => p.status === 'Presented').length;
        const issuedCount = presenters.filter(p => p.status === 'Certificate Sent').length;

        document.getElementById('eligible-cert-count').innerText = presentedCount;
        document.getElementById('issued-cert-count').innerText = issuedCount;

        drawCertificateTemplate();
    }

    function getEligibleCertPresenters() {
        // Return presenters whose status is Presented or Certificate Sent
        const list = presenters.filter(p => ['Presented', 'Certificate Sent', 'Slides Submitted'].includes(p.status));
        return list.length > 0 ? list : presenters.slice(0, 5); // Fallback to list subset for previews if none presented yet
    }

    function drawCertificateTemplate() {
        if (!certCanvas) return;
        const ctx = certCanvas.getContext('2d');
        const W = certCanvas.width;
        const H = certCanvas.height;

        const eligible = getEligibleCertPresenters();
        if (eligible.length === 0) {
            ctx.fillStyle = "#1e293b";
            ctx.fillRect(0,0,W,H);
            ctx.fillStyle = "#ffffff";
            ctx.font = "20px Outfit";
            ctx.textAlign = "center";
            ctx.fillText("No presenter records available to draw certificate.", W/2, H/2);
            return;
        }

        const p = eligible[currentCertPresenterIdx] || eligible[0];

        // Clear Canvas
        ctx.clearRect(0,0,W,H);

        // Styling Configurations based on theme dropdown
        const theme = certThemeSelect.value;
        let primaryColor, secondaryColor, accentColor, fontTitle, fontAccent;

        if (theme === 'navy-gold') {
            primaryColor = '#0f172a'; // Deep Navy slate
            secondaryColor = '#c5a880'; // Royal Muted Gold
            accentColor = '#6366f1'; // Indigo touch
            fontTitle = 'Georgia';
            fontAccent = 'Outfit';
        } else if (theme === 'classic-ivory') {
            primaryColor = '#7f1d1d'; // Burgundy maroon
            secondaryColor = '#b45309'; // Warm amber
            accentColor = '#f59e0b';
            fontTitle = 'Times New Roman';
            fontAccent = 'Inter';
        } else {
            primaryColor = '#065f46'; // Emerald teal
            secondaryColor = '#059669'; // Bright emerald
            accentColor = '#10b981';
            fontTitle = 'Outfit';
            fontAccent = 'Inter';
        }

        // -------------------------------------------------------------------------
        // 📋 FUTURE DESIGN CUSTOMIZATION GUIDE (FOR PRE-PRINTED CARDS & LOGOS):
        // 
        // 1. FOR PRE-PRINTED STATIONERY CARDS:
        //    If printing directly onto pre-printed certificates (which already have
        //    borders, gold seals, and university headers!), you can comment out 
        //    the background, border outlines, and emblem ribbons (lines 1360-1390 below).
        //    This leaves ONLY the dynamic text fields (Name, Title, Date) printing 
        //    perfectly aligned on top of your physical pre-printed cards!
        // 
        // 2. TO INCLUDE UNIVERSITY LOGOS DYNAMICALLY:
        //    To render your university logo at the top of the canvas, load it like so:
        ctx.fillStyle = '#f8fafc'; // Ivory slate light
        ctx.fillRect(0, 0, W, H);

        // -------------------------------------------------------------------------
        // FUTURE-PROOF CERTIFICATE DESIGN SETTINGS & ALIGNMENT COORDINATES
        // (Tweak these numeric coordinates below to shift text positions instantly!)
        // -------------------------------------------------------------------------
        var textOffsets = {
            headerTitleY: 135,
            subHeaderTitleY: 155,
            awardTitleY: 215,
            awardStatementY: 260,
            recipientNameY: 310,
            affiliationY: 340,
            descriptionY: 385,
            paperTitleY: 425,
            trackY: 500,
            dateY: 620,
            dateLineY: 600,
            signatureY: 620,
            signatureLineY: 600,
            signatureInkY: 585
        };

        // -------------------------------------------------------------------------
        // DEVELOPER HANDLE: DYNAMIC UNIVERSITY LOGO & TEMPLATE IMAGE OVERLAYS
        // -------------------------------------------------------------------------
        /*
        // 1. To use a complete pre-designed custom certificate background template image:
        // Set the background source below, then comment out the standard double frame borders and ornaments!
        var bgImage = new Image();
        bgImage.src = "assets/kasbit_certificate_template.png"; // Or a secure web link
        ctx.drawImage(bgImage, 0, 0, W, H);
        
        // 2. To overlay a separate high-resolution University Logo dynamically in the header:
        var logoImage = new Image();
        logoImage.src = "assets/kasbit_logo.png";
        ctx.drawImage(logoImage, W/2 - 50, 45, 100, 100); // Centers logo
        */

        // Draw Elegant Double Border Frame Outline (Comment out if using custom image background!)
        ctx.strokeStyle = primaryColor;
        ctx.lineWidth = 14;
        ctx.strokeRect(15, 15, W - 30, H - 30);

        ctx.strokeStyle = secondaryColor;
        ctx.lineWidth = 3;
        ctx.strokeRect(28, 28, W - 56, H - 56);

        // Draw Corner Geometric Gold Corner Ornaments
        drawCornerOrnament(ctx, 35, 35, 40, primaryColor, secondaryColor);
        drawCornerOrnament(ctx, W - 35, 35, 40, primaryColor, secondaryColor, true, false);
        drawCornerOrnament(ctx, 35, H - 35, 40, primaryColor, secondaryColor, false, true);
        drawCornerOrnament(ctx, W - 35, H - 35, 40, primaryColor, secondaryColor, true, true);

        // Render Ribbon Seal Emblem Top center (Comment out if using logo template instead!)
        ctx.fillStyle = primaryColor;
        ctx.beginPath();
        ctx.moveTo(W/2 - 25, 30);
        ctx.lineTo(W/2 + 25, 30);
        ctx.lineTo(W/2 + 35, 80);
        ctx.lineTo(W/2, 100);
        ctx.lineTo(W/2 - 35, 80);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = secondaryColor;
        ctx.beginPath();
        ctx.arc(W/2, 50, 20, 0, Math.PI * 2);
        ctx.fill();

        // ----------------------------------------------------
        // TEXT RENDERING
        // ----------------------------------------------------
        
        // Header Institutional Title
        ctx.fillStyle = primaryColor;
        ctx.font = '800 13px Outfit';
        ctx.textAlign = 'center';
        ctx.letterSpacing = '1px';
        ctx.fillText('10th KASBIT INTERNATIONAL CONFERENCE ON MULTIDISCIPLINARY RESEARCH', W/2, textOffsets.headerTitleY);

        ctx.fillStyle = secondaryColor;
        ctx.font = '700 11px Outfit';
        ctx.letterSpacing = '2px';
        ctx.fillText('KICMR 2026 - ORIC EXCELLENCE SCHEME', W/2, textOffsets.subHeaderTitleY);

        // Main Title
        ctx.fillStyle = primaryColor;
        ctx.font = `italic 36px ${fontTitle}`;
        ctx.fillText('Certificate of Presentation', W/2, textOffsets.awardTitleY);

        // Certificate Statement
        ctx.fillStyle = '#475569'; // Slate-600
        ctx.font = `500 14px ${fontAccent}`;
        ctx.fillText('This is officially awarded to', W/2, textOffsets.awardStatementY);

        // Presenter Full Name (Large bold decorative font)
        ctx.fillStyle = primaryColor;
        ctx.font = `700 32px ${fontAccent}`;
        ctx.fillText(`${p.salutation} ${p.name}`, W/2, textOffsets.recipientNameY);

        // Affiliation
        ctx.fillStyle = '#64748b'; // Slate-500
        ctx.font = `italic 14px ${fontAccent}`;
        ctx.fillText(`from ${p.affiliation}`, W/2, textOffsets.affiliationY);

        // Performance description
        ctx.fillStyle = '#475569';
        ctx.font = `500 14px ${fontAccent}`;
        ctx.fillText('for successfully delivering a presentation on the research paper entitled:', W/2, textOffsets.descriptionY);

        // Dynamic paper title wrapper (Handles multi-line wrap cleanly)
        ctx.fillStyle = primaryColor;
        ctx.font = `700 italic 16.5px ${fontTitle}`;
        const maxTitleWidth = 720;
        const words = p.paperTitle.split(' ');
        let line = '';
        const lines = [];

        for (let n = 0; n < words.length; n++) {
            let testLine = line + words[n] + ' ';
            let metrics = ctx.measureText(testLine);
            if (metrics.width > maxTitleWidth && n > 0) {
                lines.push(line.trim());
                line = words[n] + ' ';
            } else {
                line = testLine;
            }
        }
        lines.push(line.trim());

        let titleY = textOffsets.paperTitleY;
        lines.slice(0, 2).forEach((l, idx) => {
            ctx.fillText(`"${l}"`, W/2, titleY + (idx * 24));
        });

        // Presentation details footer track
        ctx.fillStyle = '#475569';
        ctx.font = `500 13px ${fontAccent}`;
        ctx.fillText(`in the Track Session: "${p.track}" (${p.preference} Stream)`, W/2, textOffsets.trackY);

        // ----------------------------------------------------
        // SIGNATURE BLOCK & DATES
        // ----------------------------------------------------
        
        // Date Block (Left)
        ctx.fillStyle = '#0f172a';
        ctx.font = `600 12px ${fontAccent}`;
        ctx.fillText(certDateInput.value, W/4, textOffsets.dateY);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(W/4 - 70, textOffsets.dateLineY);
        ctx.lineTo(W/4 + 70, textOffsets.dateLineY);
        ctx.stroke();
        ctx.fillStyle = '#64748b';
        ctx.font = `500 10.5px ${fontAccent}`;
        ctx.fillText('Date of Presentation', W/4, textOffsets.dateY + 20);

        // Signatory 1 (Right)
        ctx.fillStyle = '#0f172a';
        
        // Draw elegant mockup signature path over the line
        ctx.strokeStyle = 'rgba(79, 70, 229, 0.65)'; // Indigo ink
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(W*0.75 - 50, textOffsets.signatureInkY);
        ctx.bezierCurveTo(W*0.75 - 30, textOffsets.signatureInkY - 25, W*0.75 - 10, textOffsets.signatureInkY + 10, W*0.75 + 10, textOffsets.signatureInkY - 5);
        ctx.bezierCurveTo(W*0.75 + 30, textOffsets.signatureInkY - 15, W*0.75 + 20, textOffsets.signatureInkY + 5, W*0.75 + 50, textOffsets.signatureInkY - 10);
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.font = `600 12px ${fontAccent}`;
        ctx.fillText(certSignatoryInput.value, W*0.75, textOffsets.signatureY);
        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(W*0.75 - 70, textOffsets.signatureLineY);
        ctx.lineTo(W*0.75 + 70, textOffsets.signatureLineY);
        ctx.stroke();
        ctx.fillStyle = '#64748b';
        ctx.font = `500 10.5px ${fontAccent}`;
        ctx.fillText(certSignatoryTitleInput.value, W*0.75, textOffsets.signatureY + 20);
    }

    function drawCornerOrnament(ctx, x, y, size, prim, sec, flipX = false, flipY = false) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);

        ctx.strokeStyle = sec;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, size);
        ctx.lineTo(0, 0);
        ctx.lineTo(size, 0);
        ctx.stroke();

        ctx.strokeStyle = prim;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(0, size - 15);
        ctx.lineTo(0, 0);
        ctx.lineTo(size - 15, 0);
        ctx.stroke();

        ctx.restore();
    }

    // Direct single certificate JPG/PNG downloader
    if (btnDownloadPdf) {
        btnDownloadPdf.addEventListener('click', () => {
            const eligible = getEligibleCertPresenters();
            if (eligible.length === 0) return;
            const p = eligible[currentCertPresenterIdx] || eligible[0];

            const imageURI = certCanvas.toDataURL("image/png");
            const downloadAnchor = document.createElement('a');
            downloadAnchor.setAttribute("href", imageURI);
            downloadAnchor.setAttribute("download", `KICMR_Certificate_2026_${p.name.replace(/ /g, '_')}.png`);
            document.body.appendChild(downloadAnchor);
            downloadAnchor.click();
            downloadAnchor.remove();
        });
    }

    // Batch sequential certificates exporter
    if (btnBatchCerts) {
        btnBatchCerts.addEventListener('click', () => {
            const eligible = presenters.filter(p => ['Presented', 'Slides Submitted'].includes(p.status));
            if (eligible.length === 0) {
                alert("There are no presenters marked as 'Presented' yet. Go to your Presenter Database, mark your attendees as 'Presented', and try again!");
                return;
            }

            if (confirm(`Begin batch rendering and downloading of ${eligible.length} presenter certificates? Your browser will trigger downloads sequentially.`)) {
                let delay = 0;
                eligible.forEach((p, index) => {
                    setTimeout(() => {
                        // Swap index and draw canvas
                        const origIdx = currentCertPresenterIdx;
                        const matchIdx = getEligibleCertPresenters().findIndex(x => x.id === p.id);
                        if (matchIdx !== -1) {
                            currentCertPresenterIdx = matchIdx;
                            drawCertificateTemplate();
                            
                            // Download image
                            const imageURI = certCanvas.toDataURL("image/png");
                            const link = document.createElement('a');
                            link.href = imageURI;
                            link.download = `KICMR_Certificate_2026_${p.name.replace(/ /g, '_')}.png`;
                            link.click();
                        }
                    }, delay);
                    delay += 400; // Small delay to prevent browser crash / pop-up blocking
                });
            }
        });
    }

    // ----------------------------------------------------
    // SESSION SCHEDULER & COORDINATOR
    // ----------------------------------------------------
    const unscheduledList = document.getElementById('unscheduled-presenters-list');
    const scheduleMatrix = document.getElementById('schedule-matrix-container');

    const defaultSlots = [
        { id: "slot-1", name: "Day 1: Opening & Keynote Slot", time: "June 29, 2026 | 09:30 AM - 11:00 AM" },
        { id: "slot-2", name: "Day 1: Technical Session 1", time: "June 29, 2026 | 11:30 AM - 01:00 PM" },
        { id: "slot-3", name: "Day 1: Technical Session 2", time: "June 29, 2026 | 02:00 PM - 03:30 PM" },
        { id: "slot-4", name: "Day 2: Technical Session 3", time: "June 30, 2026 | 10:00 AM - 11:30 AM" },
        { id: "slot-5", name: "Day 2: Closing & Award Plenary", time: "June 30, 2026 | 12:00 PM - 01:30 PM" }
    ];

    let activeSlotId = 'slot-2'; // Default to technical session 1

    function initScheduler() {
        renderUnscheduledPresenters();
        renderSchedulerMatrix();
        bindSchedulerSubtabs();
    }

    function bindSchedulerSubtabs() {
        const subtabsBar = document.getElementById('scheduler-subtabs-bar');
        if (!subtabsBar) return;
        subtabsBar.innerHTML = '';

        defaultSlots.forEach(slot => {
            const btn = document.createElement('button');
            btn.className = `btn btn-secondary btn-small ${slot.id === activeSlotId ? 'active' : ''}`;
            // Extract session title neatly
            var slotTitle = slot.name.split(':')[1] || slot.name;
            btn.innerHTML = `<i class="fa-solid fa-calendar-day"></i> ${slotTitle.trim()}`;
            btn.style.fontWeight = slot.id === activeSlotId ? '600' : '500';
            if (slot.id === activeSlotId) {
                btn.style.background = 'var(--color-indigo)';
                btn.style.borderColor = 'var(--color-indigo)';
                btn.style.color = '#fff';
            }

            btn.onclick = () => {
                activeSlotId = slot.id;
                bindSchedulerSubtabs(); // re-render buttons
                renderSchedulerMatrix(); // re-render grid
            };

            subtabsBar.appendChild(btn);
        });
    }

    function renderUnscheduledPresenters() {
        if (!unscheduledList) return;
        unscheduledList.innerHTML = '';
        
        // Accepted & paper submitted presenters who have no slot assigned
        const unscheduled = presenters.filter(p => 
            ['Accepted', 'Paper Submitted', 'Slides Submitted'].includes(p.status) && 
            (!p.sessionSlot || p.sessionSlot === "")
        );

        document.getElementById('unscheduled-count').innerText = `${unscheduled.length} Remaining`;

        if (unscheduled.length === 0) {
            unscheduledList.innerHTML = `
                <div class="empty-scheduler-state">
                    <p><i class="fa-solid fa-square-check" style="color: var(--color-emerald); font-size: 24px; display: block; margin-bottom: 8px;"></i>
                    All accepted presenters have been successfully slotted into session tracks!</p>
                </div>
            `;
            return;
        }

        unscheduled.forEach(p => {
            const card = document.createElement('div');
            card.className = 'unscheduled-card';
            card.setAttribute('draggable', 'true');
            card.innerHTML = `
                <h4>${p.salutation} ${p.name}</h4>
                <p title="${p.paperTitle}">Paper: ${p.paperTitle}</p>
                <div class="flex justify-between items-center" style="margin-top: 4px; display: flex; justify-content: space-between;">
                    <span class="track-tag">${p.track}</span>
                    <span style="font-size: 9px; font-weight: 600; color: var(--text-muted);">${p.preference}</span>
                </div>
            `;

            // HTML5 Drag Event Triggers
            card.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', p.id);
            });

            unscheduledList.appendChild(card);
        });
    }

    function renderSchedulerMatrix() {
        if (!scheduleMatrix) return;
        scheduleMatrix.innerHTML = '';

        const slot = defaultSlots.find(s => s.id === activeSlotId);
        if (slot) {
            const card = document.createElement('div');
            card.className = 'session-slot-card';
            
            card.innerHTML = `
                <div class="session-slot-header">
                    <h4>${slot.name}</h4>
                    <span><i class="fa-solid fa-clock"></i> ${slot.time}</span>
                </div>
                <div class="session-tracks-grid">
                    <div class="track-lane" data-slot-id="${slot.id}" data-lane-track="Accounting & Finance">
                        <div class="track-lane-title">Accounting & Finance</div>
                        <!-- Insert scheduled cards -->
                    </div>
                    <div class="track-lane" data-slot-id="${slot.id}" data-lane-track="HR Management">
                        <div class="track-lane-title">HR Management</div>
                        <!-- Insert scheduled cards -->
                    </div>
                    <div class="track-lane" data-slot-id="${slot.id}" data-lane-track="Marketing & Supply Chain">
                        <div class="track-lane-title">Marketing & Supply Chain</div>
                        <!-- Insert scheduled cards -->
                    </div>
                    <div class="track-lane" data-slot-id="${slot.id}" data-lane-track="Social Sciences">
                        <div class="track-lane-title">Social Sciences</div>
                        <!-- Insert scheduled cards -->
                    </div>
                    <div class="track-lane" data-slot-id="${slot.id}" data-lane-track="Computer Science & IT">
                        <div class="track-lane-title">Computer Science & IT</div>
                        <!-- Insert scheduled cards -->
                    </div>
                </div>
            `;

            // Bind Drag Over and Drop listeners to lanes
            const lanes = card.querySelectorAll('.track-lane');
            lanes.forEach(lane => {
                lane.addEventListener('dragover', (e) => {
                    e.preventDefault();
                    lane.style.backgroundColor = 'var(--bg-card-hover)';
                    lane.style.borderStyle = 'solid';
                });

                lane.addEventListener('dragleave', () => {
                    lane.style.backgroundColor = 'var(--bg-main)';
                    lane.style.borderStyle = 'dashed';
                });

                lane.addEventListener('drop', (e) => {
                    e.preventDefault();
                    lane.style.backgroundColor = 'var(--bg-main)';
                    lane.style.borderStyle = 'dashed';
                    
                    const pId = e.dataTransfer.getData('text/plain');
                    if (pId) {
                        const pIdx = presenters.findIndex(x => x.id === pId);
                        if (pIdx !== -1) {
                            const targetSlotName = slot.name;
                            const targetLaneTrack = lane.getAttribute('data-lane-track');
                            
                            // Save slot information details mapping in presenter schema
                            presenters[pIdx].sessionSlot = `${targetSlotName} | ${slot.time}`;
                            presenters[pIdx].sessionTrack = targetLaneTrack;
                            
                            saveDatabase();
                            renderUnscheduledPresenters();
                            renderSchedulerMatrix();
                            updateDashboardData();
                        }
                    }
                });
            });

            // Populate currently scheduled items into this slot's tracks
            const scheduledInSlot = presenters.filter(p => p.sessionSlot && p.sessionSlot.startsWith(slot.name));
            
            scheduledInSlot.forEach(p => {
                let targetLane;
                if (p.sessionTrack === "Accounting & Finance") {
                    targetLane = lanes[0];
                } else if (p.sessionTrack === "HR Management") {
                    targetLane = lanes[1];
                } else if (p.sessionTrack === "Marketing & Supply Chain") {
                    targetLane = lanes[2];
                } else if (p.sessionTrack === "Social Sciences") {
                    targetLane = lanes[3];
                } else {
                    targetLane = lanes[4];
                }

                if (targetLane) {
                    const block = document.createElement('div');
                    block.className = 'slotted-presentation';
                    block.innerHTML = `
                        <h5>${p.salutation} ${p.name}</h5>
                        <p title="${p.paperTitle}">${p.paperTitle}</p>
                        <button class="btn-unslot" title="Remove from slot"><i class="fa-solid fa-xmark"></i></button>
                    `;

                    // Unslot click action
                    block.querySelector('.btn-unslot').addEventListener('click', (e) => {
                        e.stopPropagation();
                        const pIdx = presenters.findIndex(x => x.id === p.id);
                        if (pIdx !== -1) {
                            presenters[pIdx].sessionSlot = "";
                            presenters[pIdx].sessionTrack = "";
                            saveDatabase();
                            renderUnscheduledPresenters();
                            renderSchedulerMatrix();
                            updateDashboardData();
                        }
                    });

                    targetLane.appendChild(block);
                }
            });

            scheduleMatrix.appendChild(card);
        }
    }

    // ----------------------------------------------------
    // INITIALIZATION RUN
    // ----------------------------------------------------
    // ----------------------------------------------------
    // GOOGLE CLOUD SYNC & EXCEL DOWNLOADER BINDINGS
    // ----------------------------------------------------
    const cloudSyncUrlInput = document.getElementById('cloud-sync-url');
    const btnSyncTrigger = document.getElementById('btn-sync-trigger-btn');
    const btnDownloadCsv = document.getElementById('btn-download-csv');

    // Load cached Google Sheets Web App URL on startup
    if (cloudSyncUrlInput) {
        const cachedUrl = localStorage.getItem('kamp2026_cloud_url') || '';
        cloudSyncUrlInput.value = cachedUrl;
        
        // Cache updates on change
        cloudSyncUrlInput.addEventListener('input', () => {
            localStorage.setItem('kamp2026_cloud_url', cloudSyncUrlInput.value.trim());
        });
    }

    if (btnSyncTrigger) {
        btnSyncTrigger.addEventListener('click', () => {
            const url = cloudSyncUrlInput ? cloudSyncUrlInput.value.trim() : '';
            
            if (url === '') {
                // FALLBACK: Trigger manual local CSV Synchronizer mapping
                const fileInput = document.getElementById('csv-file-input');
                if (fileInput) fileInput.click();
            } else {
                // CLOUD WORKFLOW: Fetch real-time spreadsheet JSON feed
                btnSyncTrigger.disabled = true;
                btnSyncTrigger.innerHTML = '<i class="fa-solid fa-arrows-rotate fa-spin"></i> Syncing Cloud...';
                
                fetch(url)
                    .then(response => {
                        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
                        return response.json();
                    })
                    .then(result => {
                        // Capture deskRejectsCount if provided
                        if (result.deskRejectsCount !== undefined) {
                            deskRejectsCount = parseInt(result.deskRejectsCount) || 0;
                            localStorage.setItem('kamp2026_desk_rejects_count', deskRejectsCount);
                        }

                        // Support standard raw array format or wrapped data object format
                        const rows = Array.isArray(result) ? result : (result.data || result.queue || []);
                        
                        if (rows.length === 0) {
                            alert("Sync completed! However, we found 0 presenter records at your Google Cloud Web App URL.");
                            return;
                        }

                        // Map retrieved attributes to local schema
                        const cloudPresenters = [];
                        let skippedRowsCount = 0;
                        
                        rows.forEach((row, idx) => {
                            const name = row.name || row.fullName || '';
                            const email = row.email || '';
                            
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
                                phone: row.phone || row.mobile || row.contact || '',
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
                    })
                    .catch(error => {
                        console.error("Cloud Sync Error:", error);
                        alert(`Cloud Sync Failed!\nVerify your Google Web App URL has been deployed as 'Anyone' and allows cross-origin requests.\n\nError details: ${error.message}`);
                    })
                    .finally(() => {
                        btnSyncTrigger.disabled = false;
                        btnSyncTrigger.innerHTML = '<i class="fa-solid fa-arrows-rotate"></i> Sync Google Sheet';
                    });
            }
        });
    }

    if (btnDownloadCsv) {
        btnDownloadCsv.addEventListener('click', () => {
            if (presenters.length === 0) {
                alert("There are no database records to export!");
                return;
            }

            // CSV Header configuration
            const headers = ['Presenter ID', 'Salutation', 'Full Name', 'Email Address', 'Phone Number', 'Institution / Affiliation', 'Paper Title', 'Subject Track', 'Presentation Mode', 'Referral Source', 'Milestone Status', 'Session Room & Time'];
            
            // Generate rows with correct Excel CSV double-quotes escaping
            const csvRows = [headers.join(',')];
            
            presenters.forEach(p => {
                const values = [
                    p.id,
                    p.salutation || '',
                    p.name || '',
                    p.email || '',
                    p.phone || '',
                    p.affiliation || '',
                    p.paperTitle || '',
                    p.track || '',
                    p.preference || '',
                    p.reference || 'Direct',
                    p.status || 'Registered',
                    p.sessionSlot || 'Unscheduled'
                ];

                // Escape double quotes and commas
                const escapedValues = values.map(val => {
                    let cell = val.toString().replace(/"/g, '""'); // Escape inner quotes
                    if (cell.includes(',') || cell.includes('\n') || cell.includes('\r') || cell.includes('"')) {
                        cell = `"${cell}"`; // Wrap cell in quotes
                    }
                    return cell;
                });
                
                csvRows.push(escapedValues.join(','));
            });

            // Trigger file download
            const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + encodeURIComponent(csvRows.join('\n'));
            const downloadAnchor = document.createElement('a');
            downloadAnchor.setAttribute("href", csvContent);
            downloadAnchor.setAttribute("download", `KICMR_2026_Presenter_Database_${new Date().toISOString().split('T')[0]}.csv`);
            document.body.appendChild(downloadAnchor);
            downloadAnchor.click();
            downloadAnchor.remove();
        });
    }

    // ----------------------------------------------------
    // EMAIL DRAFT VIEWER MODAL BINDINGS
    // ----------------------------------------------------
    const btnViewDraft = document.getElementById('btn-view-draft');
    const modalDraftViewer = document.getElementById('modal-draft-viewer');
    const btnCloseDraftViewer = document.getElementById('btn-close-draft-viewer');
    const btnCloseDraftViewerFooter = document.getElementById('btn-close-draft-viewer-footer');
    
    const draftToInput = document.getElementById('draft-to-input');
    const draftSubjectInput = document.getElementById('draft-subject-input');
    const draftBodyTextarea = document.getElementById('draft-body-textarea');
    
    const btnCopyDraftTo = document.getElementById('btn-copy-draft-to');
    const btnCopyDraftSubject = document.getElementById('btn-copy-draft-subject');
    const btnCopyDraftBody = document.getElementById('btn-copy-draft-body');

    if (btnViewDraft) {
        btnViewDraft.addEventListener('click', () => {
            const pId = previewRecipientSelector.value;
            if (!pId) {
                alert("Please select a participant in the preview panel to view their email draft!");
                return;
            }

            const presenter = presenters.find(x => x.id === pId);
            if (!presenter) return;

            draftToInput.value = presenter.email;
            
            // Compile subject
            let subject = emailSubjectInput.value;
            subject = interpolateText(subject, presenter);
            draftSubjectInput.value = subject;

            // Compile body and convert HTML formatting back to nice plain text spacing
            let body = emailBodyInput.value;
            body = interpolateText(body, presenter);
            
            const plainTextBody = body
                .replace(/<br\s*\/?>/gi, '\r\n')
                .replace(/<\/p>/gi, '\r\n\r\n')
                .replace(/<li>/gi, '* ')
                .replace(/<\/li>/gi, '\r\n')
                .replace(/<[^>]+>/g, ''); // strip remaining formatting

            draftBodyTextarea.value = plainTextBody.trim();
            
            modalDraftViewer.style.display = 'flex';
        });
    }

    function closeDraftViewerModal() {
        modalDraftViewer.style.display = 'none';
    }

    if (btnCloseDraftViewer) btnCloseDraftViewer.addEventListener('click', closeDraftViewerModal);
    if (btnCloseDraftViewerFooter) btnCloseDraftViewerFooter.addEventListener('click', closeDraftViewerModal);

    // Clipboard helpers
    if (btnCopyDraftTo) {
        btnCopyDraftTo.addEventListener('click', () => {
            navigator.clipboard.writeText(draftToInput.value).then(() => alert("Email copied!"));
        });
    }
    if (btnCopyDraftSubject) {
        btnCopyDraftSubject.addEventListener('click', () => {
            navigator.clipboard.writeText(draftSubjectInput.value).then(() => alert("Subject copied!"));
        });
    }
    if (btnCopyDraftBody) {
        btnCopyDraftBody.addEventListener('click', () => {
            navigator.clipboard.writeText(draftBodyTextarea.value).then(() => alert("Email body copied successfully! Ready to paste."));
        });
    }

    // ----------------------------------------------------
    // INITIALIZATION RUN
    // ----------------------------------------------------
    updateDashboardData();
    renderPresentersTable();
});
