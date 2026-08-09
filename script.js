// EmailJS Configuration - Replace these keys with your own to start sending real emails
const EMAILJS_CONFIG = {
    PUBLIC_KEY: "YOUR_EMAILJS_PUBLIC_KEY", // e.g. "user_Ksh..."
    SERVICE_ID: "YOUR_EMAILJS_SERVICE_ID", // e.g. "service_abc"
    TEMPLATE_ID: "YOUR_EMAILJS_TEMPLATE_ID" // e.g. "template_xyz"
};

// Global state with default simulated demo data
const DEFAULT_APPLICATIONS = [
    {
        refId: "PR20260001",
        fullName: "Aarav Sharma",
        fatherName: "Rajesh Sharma",
        dob: "1995-04-12",
        gender: "Male",
        mobile: "9876543210",
        email: "aarav.sharma@tribune.com",
        state: "Punjab",
        district: "Bathinda",
        city: "Bathinda",
        pinCode: "151001",
        fullAddress: "Street 4, Model Town, Bathinda",
        aadhaarNum: "123456789012",
        occupation: "Reporter",
        dateSubmitted: "2026-08-01",
        status: "Approved",
        docs: {
            photo: "",
            aadhaarFront: "",
            aadhaarBack: "",
            support: ""
        }
    },
    {
        refId: "PR20260002",
        fullName: "Priya Patel",
        fatherName: "Ketan Patel",
        dob: "1997-08-25",
        gender: "Female",
        mobile: "9123456789",
        email: "priya.patel@hindustantimes.com",
        state: "Punjab",
        district: "Bathinda",
        city: "Bathinda",
        pinCode: "151003",
        fullAddress: "Flat 202, Sunrise Heights, GT Road, Bathinda",
        aadhaarNum: "987654321098",
        occupation: "Photojournalist",
        dateSubmitted: "2026-08-02",
        status: "Under Verification",
        docs: {
            photo: "",
            aadhaarFront: "",
            aadhaarBack: "",
            support: ""
        }
    },
    {
        refId: "PR20260003",
        fullName: "Gurpreet Singh",
        fatherName: "Harpal Singh",
        dob: "1993-11-05",
        gender: "Male",
        mobile: "8699855591",
        email: "g.singh@dainikbhaskar.com",
        state: "Punjab",
        district: "Bathinda",
        city: "Bathinda",
        pinCode: "151002",
        fullAddress: "House 112, Phase 1, Urban Estate, Bathinda",
        aadhaarNum: "456789012345",
        occupation: "Journalist",
        dateSubmitted: "2026-08-02",
        status: "Pending",
        docs: {
            photo: "",
            aadhaarFront: "",
            aadhaarBack: "",
            support: ""
        }
    }
];

// Initialize Application Data store
let applications = JSON.parse(localStorage.getItem('press_applications'));
if (!applications) {
    applications = [...DEFAULT_APPLICATIONS];
    localStorage.setItem('press_applications', JSON.stringify(applications));
}

// Current applicant being viewed in Admin panel
let currentSelectedApplicantId = null;

// Temporary file storage (Base64) for current form submission
let currentFormDocs = {
    photo: "",
    aadhaarFront: "",
    aadhaarBack: "",
    support: ""
};

// DOM Content Loaded Handler
document.addEventListener("DOMContentLoaded", () => {
    // Nav menu elements
    const mobileToggle = document.getElementById("mobile-toggle");
    const drawerClose = document.getElementById("drawer-close");
    const drawerOverlay = document.getElementById("drawer-overlay");
    const mobileDrawer = document.getElementById("mobile-drawer");

    // Drawer toggles
    if (mobileToggle) mobileToggle.addEventListener("click", openDrawer);
    if (drawerClose) drawerClose.addEventListener("click", closeDrawer);
    if (drawerOverlay) drawerOverlay.addEventListener("click", closeDrawer);

    // Initial page load triggers
    switchPage('home');
    
    // Setup Admin Panel View
    refreshAdminDashboard();
    
    // Check client session
    checkUserAuth();
});

// SPA Page Switcher
function switchPage(pageId) {
    // Hide all pages
    const pages = document.querySelectorAll(".page-section");
    pages.forEach(p => p.classList.remove("active"));

    // Show selected page
    const activePage = document.getElementById(`page-${pageId}`);
    if (activePage) {
        activePage.classList.add("active");
    }

    // Update main nav active status
    const navLinks = document.querySelectorAll(".nav-link");
    navLinks.forEach(link => {
        link.classList.remove("active");
        if (link.getAttribute("href") === `#${pageId}`) {
            link.classList.add("active");
        }
    });

    // Page-specific trigger callbacks
    if (pageId === 'home') {
        startCounters();
    } else if (pageId === 'admin') {
        checkAdminAuth();
    } else if (pageId === 'apply') {
        refreshApplyPage();
    }

    // Scroll smoothly to top
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Mobile drawer controls
function openDrawer() {
    const drawerOverlay = document.getElementById("drawer-overlay");
    const mobileDrawer = document.getElementById("mobile-drawer");
    drawerOverlay.style.display = "block";
    setTimeout(() => {
        drawerOverlay.style.opacity = "1";
        mobileDrawer.classList.add("open");
    }, 10);
}

function closeDrawer() {
    const drawerOverlay = document.getElementById("drawer-overlay");
    const mobileDrawer = document.getElementById("mobile-drawer");
    mobileDrawer.classList.remove("open");
    drawerOverlay.style.opacity = "0";
    setTimeout(() => {
        drawerOverlay.style.display = "none";
    }, 300);
}

// Stats counter animation
function startCounters() {
    const counters = document.querySelectorAll(".stat-num");
    counters.forEach(counter => {
        counter.innerText = "0";
        const target = +counter.getAttribute("data-target");
        const duration = 1200; // ms
        const increment = target / (duration / 16); // ~60fps
        
        let count = 0;
        const updateCount = () => {
            count += increment;
            if (count < target) {
                counter.innerText = Math.ceil(count);
                requestAnimationFrame(updateCount);
            } else {
                counter.innerText = target;
            }
        };
        updateCount();
    });
}

// MULTI-STEP FORM LOGIC
let currentFormStep = 1;

function goToStep(step) {
    // Hide all step sections
    const stepContents = document.querySelectorAll(".form-step-content");
    stepContents.forEach(content => content.classList.remove("active"));

    // Show current step section
    document.getElementById(`form-step-${step}`).classList.add("active");

    // Update stepper dot classes
    for (let i = 1; i <= 4; i++) {
        const dot = document.getElementById(`step-dot-${i}`);
        const line = document.getElementById(`step-line-${i - 1}`);
        
        if (i < step) {
            dot.className = "step-dot completed";
            if (line) line.className = "step-line completed";
        } else if (i === step) {
            dot.className = "step-dot active";
            if (line) line.className = "step-line";
        } else {
            dot.className = "step-dot";
            if (line) line.className = "step-line";
        }
    }
    currentFormStep = step;
}

// Form steps validator before transitioning
function validateAndGoToStep(nextStep) {
    if (nextStep > currentFormStep) {
        // Validation check for inputs in current step
        const currentContainer = document.getElementById(`form-step-${currentFormStep}`);
        const inputs = currentContainer.querySelectorAll("input, select, textarea");
        
        let isValid = true;
        inputs.forEach(input => {
            if (!input.checkValidity()) {
                input.reportValidity();
                isValid = false;
            }
        });
        
        if (!isValid) return;
    }
    goToStep(nextStep);
}

// Handle File uploads and display local preview
function triggerFileInput(inputId) {
    document.getElementById(inputId).click();
}

function handleFileSelected(input, previewId) {
    const file = input.files[0];
    const previewDiv = document.getElementById(previewId);

    if (file) {
        // Show indicator in UI
        previewDiv.innerHTML = `
            <i class="ri-checkbox-circle-line" style="color: var(--success)"></i>
            <span>${file.name.substring(0, 15)}...</span>
        `;
        
        // Read file content as Base64 to save in simulated localstorage database
        const reader = new FileReader();
        reader.onload = function(e) {
            const base64Data = e.target.result;
            // Map preview id to matching document keys
            if (previewId === 'preview-photo') currentFormDocs.photo = base64Data;
            if (previewId === 'preview-front') currentFormDocs.aadhaarFront = base64Data;
            if (previewId === 'preview-back') currentFormDocs.aadhaarBack = base64Data;
            if (previewId === 'preview-support') currentFormDocs.support = base64Data;
        };
        reader.readAsDataURL(file);
    }
}

// Reset form values back to empty
function resetApplyForm() {
    document.getElementById("press-apply-form").reset();
    document.getElementById("press-apply-form").style.display = "block";
    document.getElementById("success-message").style.display = "none";
    
    // Reset file preview displays
    document.getElementById("preview-photo").innerHTML = `<i class="ri-image-add-line"></i><span>Upload Photo</span>`;
    document.getElementById("preview-front").innerHTML = `<i class="ri-profile-line"></i><span>Upload Front</span>`;
    document.getElementById("preview-back").innerHTML = `<i class="ri-profile-line"></i><span>Upload Back</span>`;
    document.getElementById("preview-support").innerHTML = `<i class="ri-file-add-line"></i><span>Upload Doc</span>`;
    
    currentFormDocs = { photo: "", aadhaarFront: "", aadhaarBack: "", support: "" };
    goToStep(1);
}

// Submit Apply Form Handler
function handleFormSubmit(event) {
    event.preventDefault();

    // Check last step's validation (documents)
    const photoFile = document.getElementById("photoFile");
    const frontFile = document.getElementById("aadhaarFrontFile");
    const backFile = document.getElementById("aadhaarBackFile");

    if (!photoFile.files[0] || !frontFile.files[0] || !backFile.files[0]) {
        alert("Please upload all required identity documents.");
        return;
    }

    // Generate unique reference number (PR + year + 4 sequential digits)
    const currentYear = new Date().getFullYear();
    const nextSeqNum = String(applications.length + 1).padStart(4, '0');
    const newRefId = `PR${currentYear}${nextSeqNum}`;

    // Get input field values
    const newApplication = {
        refId: newRefId,
        fullName: document.getElementById("fullName").value,
        fatherName: document.getElementById("fatherName").value,
        dob: document.getElementById("dob").value,
        gender: document.getElementById("gender").value,
        mobile: document.getElementById("mobile").value,
        email: document.getElementById("email").value,
        state: document.getElementById("state").value,
        district: document.getElementById("district").value,
        city: document.getElementById("city").value,
        pinCode: document.getElementById("pinCode").value,
        fullAddress: document.getElementById("fullAddress").value,
        aadhaarNum: document.getElementById("aadhaarNum").value,
        occupation: document.getElementById("occupation").value,
        dateSubmitted: new Date().toISOString().split('T')[0],
        status: "Pending",
        docs: { ...currentFormDocs }
    };

    // Save to simulated database
    applications.push(newApplication);
    localStorage.setItem('press_applications', JSON.stringify(applications));

    // Show Success UI
    document.getElementById("press-apply-form").style.display = "none";
    document.getElementById("generated-ref-id").innerText = newRefId;
    document.getElementById("success-message").style.display = "block";
    
    // Auto-fill status track input
    document.getElementById("track-ref-id").value = newRefId;
    
    // Refresh Admin layout
    refreshAdminDashboard();

    // Trigger Email Confirmation
    sendEmailConfirmation(newApplication);
}

// Function to send confirmation email via EmailJS
function sendEmailConfirmation(appData) {
    // If the keys have not been replaced yet, run simulation mode
    if (EMAILJS_CONFIG.PUBLIC_KEY.includes("YOUR_EMAILJS")) {
        console.log(`%c[Email Simulator]%c Email successfully triggered for: ${appData.email}\nReference Number: ${appData.refId}\nStatus: ${appData.status}`, "color: #2563eb; font-weight: bold;", "color: inherit;");
        alert(`[Email Simulation]\n\nAn automated email confirmation was successfully sent to the applicant's address: ${appData.email}\n\nReference ID: ${appData.refId}`);
        return;
    }

    // Initialize EmailJS with client's Public Key
    emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);

    // Set up template email parameters
    const templateParams = {
        to_name: appData.fullName,
        to_email: appData.email,
        ref_id: appData.refId,
        occupation: appData.occupation,
        mobile: appData.mobile,
        status: appData.status
    };

    // Send email using EmailJS SDK
    emailjs.send(EMAILJS_CONFIG.SERVICE_ID, EMAILJS_CONFIG.TEMPLATE_ID, templateParams)
        .then((response) => {
            console.log("Email sent successfully!", response.status, response.text);
        }, (error) => {
            console.error("Failed to send email. Error details:", error);
        });
}

// Copy Reference Code Clipboard Utility
function copyRefCode() {
    const refCode = document.getElementById("generated-ref-id").innerText;
    navigator.clipboard.writeText(refCode).then(() => {
        alert("Reference ID copied to clipboard!");
    });
}

// TRACK APPLICATION LOGIC
function handleTrackStatus(event) {
    event.preventDefault();
    const trackRef = document.getElementById("track-ref-id").value.trim().toUpperCase();
    const result = applications.find(app => app.refId === trackRef);

    const statusCard = document.getElementById("status-card");

    if (result) {
        statusCard.style.display = "block";
        document.getElementById("status-res-ref").innerText = result.refId;
        document.getElementById("status-res-name").innerText = result.fullName;
        document.getElementById("status-res-date").innerText = formatDate(result.dateSubmitted);
        
        // Dynamic status configuration mapping
        const badge = document.getElementById("status-res-badge");
        badge.innerText = result.status;
        badge.className = "status-badge"; // reset classes
        
        // Define stages
        const stageLabel = document.getElementById("status-res-stage");
        const t1 = document.getElementById("timeline-1");
        const t2 = document.getElementById("timeline-2");
        const t3 = document.getElementById("timeline-3");
        const tl1 = document.getElementById("timeline-line-1");
        const tl2 = document.getElementById("timeline-line-2");

        // Clear active classes
        t1.className = "timeline-step completed";
        t2.className = "timeline-step";
        t3.className = "timeline-step";
        tl1.className = "timeline-line";
        tl2.className = "timeline-line";

        if (result.status === 'Pending') {
            badge.classList.add("pending");
            stageLabel.innerText = "Awaiting Verification Queue";
            document.getElementById("track-card-preview").style.display = "none";
        } else if (result.status === 'Under Verification') {
            badge.classList.add("verification");
            stageLabel.innerText = "Documents Under Review";
            t2.classList.add("completed");
            tl1.classList.add("completed");
            document.getElementById("track-card-preview").style.display = "none";
        } else if (result.status === 'Approved') {
            badge.classList.add("approved");
            stageLabel.innerText = "Accreditation Approved & Printed";
            t2.classList.add("completed");
            t3.classList.add("completed");
            tl1.classList.add("completed");
            tl2.classList.add("completed");
            // Set approved icon checks
            t3.querySelector(".step-icon").innerHTML = `<i class="ri-check-line"></i>`;
            
            // Show and render Card Preview on Track screen
            document.getElementById("track-card-preview").style.display = "block";
            
            if (result.cardImage) {
                // Show uploaded card image
                document.getElementById("track-card-body-wrapper").innerHTML = `
                    <img id="track-uploaded-card-img" src="${result.cardImage}" style="max-width: 100%; border-radius: 12px; box-shadow: var(--shadow-soft); border: 2px solid var(--border-color);">
                `;
            } else {
                // Fallback to dynamic code-based preview
                const photoSrc = result.docs.photo || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=60";
                const yearSubmitted = new Date(result.dateSubmitted).getFullYear();
                
                document.getElementById("track-card-body-wrapper").innerHTML = `
                    <div class="press-card-body" style="background: linear-gradient(135deg, #ffffff 0%, #f3f4f6 100%); border: 2px solid #000000; border-radius: 12px; position: relative; padding: 20px; display: grid; grid-template-columns: 130px 1fr; gap: 20px; min-height: 240px; border-left: 8px solid var(--accent); border-right: 8px solid var(--gold);">
                        <div class="security-watermark-pattern"></div>
                        <div class="card-left-section" style="display: flex; flex-direction: column; align-items: center; justify-content: space-between; border-right: 1px solid var(--border-color); padding-right: 16px;">
                            <img src="${photoSrc}" alt="Journalist Photo" class="card-photo-img" style="width: 100px; height: 110px; border-radius: 4px; object-fit: cover; border: 2px solid var(--border-color);">
                            <div class="barcode-container" style="display: flex; flex-direction: column; align-items: center; gap: 4px; margin-top: 8px;">
                                <div class="barcode-lines" style="display: flex; gap: 2px; height: 28px; align-items: flex-end;">
                                    <div style="width: 2px; height: 100%; background: #000;"></div>
                                    <div style="width: 4px; height: 100%; background: #000;"></div>
                                    <div style="width: 1px; height: 100%; background: #000;"></div>
                                    <div style="width: 3px; height: 100%; background: #000;"></div>
                                    <div style="width: 1px; height: 100%; background: #000;"></div>
                                    <div style="width: 4px; height: 100%; background: #000;"></div>
                                    <div style="width: 2px; height: 100%; background: #000;"></div>
                                    <div style="width: 3px; height: 100%; background: #000;"></div>
                                </div>
                                <span class="barcode-text" style="font-size: 9px; font-weight: 700; letter-spacing: 1.5px;">${result.refId}</span>
                            </div>
                        </div>
                        <div class="card-right-section" style="display: flex; flex-direction: column; justify-content: space-between; text-align: left;">
                            <div class="card-header-branding" style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid var(--border-color); padding-bottom: 8px; margin-bottom: 10px;">
                                <div>
                                    <h4 class="card-brand-title" style="font-size: 13px; font-weight: 800; color: var(--accent); display: flex; align-items: center; gap: 4px;"><i class="ri-award-fill"></i> PRESS REGISTRY BOARD</h4>
                                    <span class="card-brand-subtitle" style="font-size: 8px; font-weight: 700; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.5px;">National Media Accreditation Board • Verified Card</span>
                                </div>
                                <span class="status-badge approved">Approved</span>
                            </div>
                            <div class="card-holder-details" style="margin-bottom: 10px;">
                                <div class="field-lbl" style="font-size: 8.5px; color: var(--text-secondary); text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px;">Name of Holder</div>
                                <h3 class="field-val-name" style="font-size: 18px; font-weight: 800; color: var(--text-primary); margin-bottom: 8px;">${result.fullName}</h3>
                                <div class="card-row" style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px;">
                                    <div>
                                        <div class="field-lbl" style="font-size: 8.5px; color: var(--text-secondary); text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px;">Designation</div>
                                        <span class="field-val" style="font-size: 12.5px; font-weight: 700; color: var(--text-primary);">${result.occupation}</span>
                                    </div>
                                    <div>
                                        <div class="field-lbl" style="font-size: 8.5px; color: var(--text-secondary); text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px;">Validity Period</div>
                                        <span class="field-val" style="font-size: 12.5px; font-weight: 700; color: var(--text-primary);">AUG ${yearSubmitted} - AUG ${yearSubmitted + 1}</span>
                                    </div>
                                </div>
                            </div>
                            <div class="card-footer-branding" style="border-top: 1px solid var(--border-color); padding-top: 8px; display: flex; justify-content: space-between; align-items: center; font-size: 8.5px; color: var(--text-secondary); font-weight: 700;">
                                <span>Accrediting Authority: National Media Council</span>
                                <span class="card-footer-secure" style="display: flex; align-items: center; gap: 3px; color: var(--success);"><i class="ri-shield-check-fill"></i> Secured ID</span>
                            </div>
                        </div>
                    </div>
                `;
            }
        } else if (result.status === 'Rejected') {
            badge.classList.add("rejected");
            stageLabel.innerText = "Application Declined";
            t3.querySelector(".step-icon").innerHTML = `<i class="ri-close-line"></i>`;
            t3.classList.add("completed"); // show red/cross step
            document.getElementById("track-card-preview").style.display = "none";
        }
    } else {
        statusCard.style.display = "none";
        document.getElementById("track-card-preview").style.display = "none";
        alert("Reference ID not found. Try PR20260001, PR20260002, or submit a new application!");
    }
}

// ADMIN DASHBOARD MODULE
function setAdminTab(tabName) {
    const tabs = document.querySelectorAll(".admin-tab-content");
    tabs.forEach(tab => tab.classList.remove("active"));

    // Activate selected content tab
    document.getElementById(`admin-tab-${tabName}`).classList.add("active");

    // Manage sidebar active class styles
    const dashLi = document.getElementById("menu-dash-li");
    const appsLi = document.getElementById("menu-apps-li");
    
    if (tabName === 'dashboard') {
        dashLi.classList.add("active");
        appsLi.classList.remove("active");
    } else {
        dashLi.classList.remove("active");
        appsLi.classList.add("active");
    }
}

function refreshAdminDashboard() {
    const tableBody = document.getElementById("admin-table-body");
    if (!tableBody) return;

    tableBody.innerHTML = "";

    // Calculate counters
    let pendingCount = 0;
    let approvedCount = 0;

    applications.forEach(app => {
        if (app.status === 'Pending') pendingCount++;
        if (app.status === 'Approved') approvedCount++;

        // Status badge format
        let statusClass = "pending";
        if (app.status === 'Under Verification') statusClass = "verification";
        if (app.status === 'Approved') statusClass = "approved";
        if (app.status === 'Rejected') statusClass = "rejected";

        const row = document.createElement("tr");
        row.innerHTML = `
            <td><strong>${app.refId}</strong></td>
            <td>${app.fullName}</td>
            <td>${app.mobile}</td>
            <td>${formatDate(app.dateSubmitted)}</td>
            <td><span class="status-badge ${statusClass}">${app.status}</span></td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="adminVerifyApplicant('${app.refId}')">Verify</button>
            </td>
        `;
        tableBody.appendChild(row);
    });

    // Update widgets
    document.getElementById("admin-stat-total").innerText = applications.length;
    document.getElementById("admin-stat-pending").innerText = pendingCount;
    document.getElementById("admin-stat-approved").innerText = approvedCount;
}

// Load selected applicant credentials into Document Verifier
// Temporary variable for admin uploaded card image
let tempUploadedCardImage = null;

// Load selected applicant credentials into Document Verifier
function adminVerifyApplicant(refId) {
    currentSelectedApplicantId = refId;
    const app = applications.find(a => a.refId === refId);
    if (!app) return;

    // Switch view to Document Console tab
    setAdminTab('applications');

    // Populate Fields
    const profileFields = document.getElementById("verifier-profile-fields");
    profileFields.innerHTML = `
        <div class="profile-field"><span class="label">Reference ID</span><span class="value">${app.refId}</span></div>
        <div class="profile-field"><span class="label">Applicant Name</span><span class="value">${app.fullName}</span></div>
        <div class="profile-field"><span class="label">Father's Name</span><span class="value">${app.fatherName}</span></div>
        <div class="profile-field"><span class="label">Date of Birth</span><span class="value">${formatDate(app.dob)}</span></div>
        <div class="profile-field"><span class="label">Occupation</span><span class="value">${app.occupation}</span></div>
        <div class="profile-field"><span class="label">Aadhaar Card</span><span class="value">${app.aadhaarNum}</span></div>
        <div class="profile-field"><span class="label">Contact Mobile</span><span class="value">${app.mobile}</span></div>
        <div class="profile-field"><span class="label">Email Address</span><span class="value">${app.email}</span></div>
        <div class="profile-field"><span class="label">Full Address</span><span class="value" style="text-align: right; max-width: 60%;">${app.fullAddress}, ${app.city}, ${app.district}, ${app.state} - ${app.pinCode}</span></div>
    `;

    // Populate documents images
    const docLinksGrid = document.getElementById("doc-links-grid");
    
    // Photo preview
    const photoSrc = app.docs.photo || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=60";
    const aadhaarFrontSrc = app.docs.aadhaarFront || "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?w=150&auto=format&fit=crop&q=60";
    const aadhaarBackSrc = app.docs.aadhaarBack || "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=60";
    
    docLinksGrid.innerHTML = `
        <div class="doc-view-item">
            <img src="${photoSrc}" class="doc-img-thumbnail" alt="Applicant Photo" onclick="window.open(this.src)">
            <span>Photo ID</span>
        </div>
        <div class="doc-view-item">
            <img src="${aadhaarFrontSrc}" class="doc-img-thumbnail" alt="Aadhaar Front" onclick="window.open(this.src)">
            <span>Aadhaar Front</span>
        </div>
        <div class="doc-view-item">
            <img src="${aadhaarBackSrc}" class="doc-img-thumbnail" alt="Aadhaar Back" onclick="window.open(this.src)">
            <span>Aadhaar Back</span>
        </div>
        <div class="doc-view-item">
            <div class="doc-img-thumbnail">
                <i class="ri-file-text-line"></i>
            </div>
            <span>Support Document</span>
        </div>
    `;

    // Display Status action console and set active dropdown
    document.getElementById("status-action-box").style.display = "block";
    document.getElementById("admin-status-dropdown").value = app.status;
    
    // Reset file uploads
    document.getElementById("admin-card-image-file").value = "";
    const previewContainer = document.getElementById("admin-card-image-preview-container");
    const previewImg = document.getElementById("admin-card-image-preview");
    
    if (app.cardImage) {
        tempUploadedCardImage = app.cardImage;
        previewImg.src = app.cardImage;
        previewContainer.style.display = "block";
    } else {
        tempUploadedCardImage = null;
        previewImg.src = "";
        previewContainer.style.display = "none";
    }
    
    toggleAdminCardUploadField();
}

// Toggle admin completed card image field visibility
function toggleAdminCardUploadField() {
    const status = document.getElementById("admin-status-dropdown").value;
    const uploadGroup = document.getElementById("admin-card-upload-group");
    
    if (status === 'Approved') {
        uploadGroup.style.display = "block";
    } else {
        uploadGroup.style.display = "none";
    }
}

// Handle completed card image upload in admin verifier console
function handleAdminCardImageUpload(input) {
    const file = input.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        tempUploadedCardImage = e.target.result;
        
        const previewImg = document.getElementById("admin-card-image-preview");
        previewImg.src = e.target.result;
        document.getElementById("admin-card-image-preview-container").style.display = "block";
    };
    reader.readAsDataURL(file);
}

// Update current applicant status from admin dropdown console
function updateCurrentApplicantStatus() {
    if (!currentSelectedApplicantId) return;
    
    const newStatus = document.getElementById("admin-status-dropdown").value;
    
    if (newStatus === 'Approved' && !tempUploadedCardImage) {
        alert("Please upload the completed card image first before approving!");
        return;
    }
    
    // Update local database array
    applications = applications.map(app => {
        if (app.refId === currentSelectedApplicantId) {
            return { 
                ...app, 
                status: newStatus,
                cardImage: newStatus === 'Approved' ? tempUploadedCardImage : (app.cardImage || null)
            };
        }
        return app;
    });

    localStorage.setItem('press_applications', JSON.stringify(applications));
    
    alert(`Status updated to: ${newStatus}`);
    
    // Refresh views
    refreshAdminDashboard();
    setAdminTab('dashboard');
}

// Reset localStorage data back to default demo set
function resetDemoData() {
    if (confirm("Are you sure you want to restore the demo dataset? Custom submissions will be lost.")) {
        applications = [...DEFAULT_APPLICATIONS];
        localStorage.setItem('press_applications', JSON.stringify(applications));
        refreshAdminDashboard();
        
        // Hide profile viewer details if any
        document.getElementById("verifier-profile-fields").innerHTML = `
            <div class="profile-placeholder-text">Select an application to view full profiles</div>
        `;
        document.getElementById("doc-links-grid").innerHTML = `
            <div class="profile-placeholder-text">No active documents loaded</div>
        `;
        document.getElementById("status-action-box").style.display = "none";
        currentSelectedApplicantId = null;
    }
}

// Contact form simulation
function handleContactSubmit(event) {
    event.preventDefault();
    alert("Message sent successfully! Our verification office will get back to you shortly.");
    document.getElementById("contact-form").reset();
}

// Date formatter helper
function formatDate(dateString) {
    if (!dateString) return "N/A";
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    return new Date(dateString).toLocaleDateString('en-US', options);
}

// ADMIN GOOGLE AUTHENTICATION SIMULATOR
function checkAdminAuth() {
    const authState = JSON.parse(localStorage.getItem('admin_authenticated'));
    const loginCard = document.getElementById('admin-login-card');
    const dashboardView = document.getElementById('admin-dashboard-view');

    if (authState && authState.authenticated) {
        loginCard.style.display = 'none';
        dashboardView.style.display = 'grid';
        
        // Update Admin Profile headers
        document.getElementById('admin-display-name').innerText = authState.name;
        document.getElementById('admin-display-email').innerText = authState.email;
        
        refreshAdminDashboard();
    } else {
        loginCard.style.display = 'block';
        dashboardView.style.display = 'none';
    }
}

function triggerGoogleSignIn() {
    // Prompt simulated Google Login
    const email = prompt("Google Sign-In Simulator:\nEnter your Gmail Address to log in:");
    
    if (email === null) return; // User cancelled
    
    if (email.trim() === "" || !email.includes("@")) {
        alert("Please enter a valid email address.");
        return;
    }

    // Google Sign-In Success Mock
    const cleanEmail = email.trim().toLowerCase();
    const mockName = cleanEmail.split('@')[0].replace('.', ' ').replace(/(^\w|\s\w)/g, m => m.toUpperCase());

    const authState = {
        authenticated: true,
        email: cleanEmail,
        name: mockName
    };

    localStorage.setItem('admin_authenticated', JSON.stringify(authState));
    
    alert(`Signed in successfully as ${mockName} (${cleanEmail})`);
    
    // Refresh Admin page
    checkAdminAuth();
}

function handleAdminLogout() {
    if (confirm("Are you sure you want to sign out?")) {
        localStorage.removeItem('admin_authenticated');
        alert("Logged out successfully.");
        checkAdminAuth();
        switchPage('home');
    }
}

// CLIENT OTP AUTHENTICATION & PORTAL LOGIC
function checkUserAuth() {
    const userAuth = JSON.parse(localStorage.getItem('client_authenticated'));
    const navLoginBtn = document.getElementById('nav-login-btn');
    const userProfileNav = document.getElementById('user-profile-nav');
    
    const drawerLoginBtn = document.getElementById('drawer-login-btn');
    const drawerLogoutBtn = document.getElementById('drawer-logout-btn');

    if (userAuth && userAuth.authenticated) {
        // Show desktop profile card
        if (navLoginBtn) navLoginBtn.style.display = 'none';
        if (userProfileNav) {
            userProfileNav.style.display = 'block';
            // Find user details
            const matchedApp = applications.find(app => app.mobile === userAuth.mobile);
            const displayName = matchedApp ? matchedApp.fullName.split(' ')[0] : 'Reporter';
            document.getElementById('user-nav-name').innerText = displayName;
            document.getElementById('dropdown-user-name').innerText = matchedApp ? matchedApp.fullName : 'Registered Guest';
            document.getElementById('dropdown-user-phone').innerText = userAuth.mobile;
        }
        
        // Show mobile drawer profile
        if (drawerLoginBtn) drawerLoginBtn.style.display = 'none';
        if (drawerLogoutBtn) drawerLogoutBtn.style.display = 'block';
    } else {
        // Show login buttons
        if (navLoginBtn) navLoginBtn.style.display = 'block';
        if (userProfileNav) userProfileNav.style.display = 'none';
        
        if (drawerLoginBtn) drawerLoginBtn.style.display = 'block';
        if (drawerLogoutBtn) drawerLogoutBtn.style.display = 'none';
    }
}

function openLoginModal() {
    document.getElementById('login-modal-overlay').style.display = 'block';
    document.getElementById('login-modal').style.display = 'block';
    resetLoginStep();
}

function closeLoginModal() {
    document.getElementById('login-modal-overlay').style.display = 'none';
    document.getElementById('login-modal').style.display = 'none';
}

function resetLoginStep() {
    document.getElementById('login-step-phone').style.display = 'block';
    document.getElementById('login-step-otp').style.display = 'none';
    document.getElementById('login-mobile').value = '';
    document.getElementById('login-otp-code').value = '';
}

function sendMockOTP() {
    const mobile = document.getElementById('login-mobile').value;
    if (mobile.length !== 10 || isNaN(mobile)) {
        alert("Please enter a valid 10-digit mobile number.");
        return;
    }
    
    // Simulate sending OTP
    document.getElementById('login-step-phone').style.display = 'none';
    document.getElementById('login-step-otp').style.display = 'block';
    
    alert(`OTP Code Simulator:\nVerification code sent to +91 ${mobile}.\n\nEnter default code '1234' to verify.`);
}

function verifyMockOTP() {
    const otp = document.getElementById('login-otp-code').value;
    const mobile = document.getElementById('login-mobile').value;

    if (otp === "1234") {
        const session = {
            authenticated: true,
            mobile: mobile
        };
        localStorage.setItem('client_authenticated', JSON.stringify(session));
        alert("Mobile identity verified successfully!");
        
        closeLoginModal();
        checkUserAuth();
        
        // Refresh active page layout
        const activeSection = document.querySelector('.page-section.active');
        if (activeSection && activeSection.id === 'page-apply') {
            refreshApplyPage();
        }
    } else {
        alert("Incorrect OTP code. Please enter '1234' to simulate verification.");
    }
}

function toggleUserProfileDropdown() {
    const dropdown = document.getElementById('user-nav-dropdown');
    if (dropdown) {
        dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
    }
}

function handleUserLogout() {
    if (confirm("Are you sure you want to sign out?")) {
        localStorage.removeItem('client_authenticated');
        alert("Signed out successfully.");
        checkUserAuth();
        
        // Reset Apply form page
        switchPage('home');
    }
}

function refreshApplyPage() {
    const userAuth = JSON.parse(localStorage.getItem('client_authenticated'));
    const warningDiv = document.getElementById('apply-login-warning');
    const formDiv = document.getElementById('apply-form-container');
    const cardDiv = document.getElementById('apply-card-container');
    
    // Hide all sub-states
    warningDiv.style.display = 'none';
    formDiv.style.display = 'none';
    cardDiv.style.display = 'none';
    document.getElementById('success-message').style.display = 'none';

    if (!userAuth || !userAuth.authenticated) {
        warningDiv.style.display = 'block';
        return;
    }

    // Check if user has an application in the system
    const matchedApp = applications.find(app => app.mobile === userAuth.mobile);

    if (matchedApp) {
        // Show Digital ID Card!
        cardDiv.style.display = 'block';
        
        const mockCardBody = document.getElementById('press-card-body');
        const uploadedCardContainer = document.getElementById('apply-uploaded-card-container');
        const uploadedCardImg = document.getElementById('apply-uploaded-card-img');
        
        if (matchedApp.status === 'Approved' && matchedApp.cardImage) {
            // Show uploaded image card
            mockCardBody.style.display = 'none';
            uploadedCardContainer.style.display = 'block';
            uploadedCardImg.src = matchedApp.cardImage;
        } else {
            // Show dynamic code-based layout
            mockCardBody.style.display = 'grid';
            uploadedCardContainer.style.display = 'none';
            
            // Populate Digital ID Card fields
            document.getElementById('card-name').innerText = matchedApp.fullName;
            document.getElementById('card-occupation').innerText = matchedApp.occupation;
            document.getElementById('card-ref-barcode').innerText = matchedApp.refId;
            
            // Set dates
            const yearSubmitted = new Date(matchedApp.dateSubmitted).getFullYear();
            document.getElementById('card-validity').innerText = `AUG ${yearSubmitted} - AUG ${yearSubmitted + 1}`;
            
            // Photos
            const photoSrc = matchedApp.docs.photo || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=60";
            document.getElementById('card-photo').src = photoSrc;
        }

        // Set status badge and stamp styling on card
        const badge = document.getElementById('card-status-badge');
        badge.innerText = matchedApp.status;
        badge.className = "status-badge";
        
        if (matchedApp.status === 'Pending') {
            badge.classList.add('pending');
        } else if (matchedApp.status === 'Under Verification') {
            badge.classList.add('verification');
        } else if (matchedApp.status === 'Approved') {
            badge.classList.add('approved');
        } else if (matchedApp.status === 'Rejected') {
            badge.classList.add('rejected');
        }
    } else {
        // Show application form
        formDiv.style.display = 'block';
        resetApplyForm();
        
        // Auto-fill mobile number and lock it
        document.getElementById('mobile').value = userAuth.mobile;
    }
}

// Government Accessibility Font Sizer
function changeFontSize(action) {
    const body = document.body;
    body.classList.remove('font-decrease', 'font-increase');
    
    if (action === 'decrease') {
        body.classList.add('font-decrease');
    } else if (action === 'increase') {
        body.classList.add('font-increase');
    }
}

// Print/Download uploaded physical card image cleanly
function printUploadedCard() {
    const cardImg = document.getElementById("track-uploaded-card-img");
    if (!cardImg || !cardImg.src) return;
    
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
        <html>
        <head>
            <title>Print Press Card</title>
            <style>
                body {
                    margin: 0;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    height: 100vh;
                    background-color: #fff;
                }
                img {
                    max-width: 100%;
                    max-height: 100%;
                    object-fit: contain;
                }
                @media print {
                    body {
                        margin: 0;
                    }
                    img {
                        max-width: 100%;
                        max-height: 100%;
                    }
                }
            </style>
        </head>
        <body>
            <img src="${cardImg.src}" onload="window.print(); window.close();">
        </body>
        </html>
    `);
    printWindow.document.close();
}

