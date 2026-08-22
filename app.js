/**
 * BAU EduHub - Bangladesh Agricultural University Knowledge & Resource Portal
 * Complete JavaScript Core Engine
 */

document.addEventListener('DOMContentLoaded', () => {
    initClockAndDate();
    initCountdownTimer();
    initThemeManager();
    initAuthentication();
    initFacultyExplorer();
    initStudyMaterials();
    initQuestionBank();
    initLabHub();
    initRoutineManager();
    initFacultyDesk();
    initNotices();
    initCgpaCalculator();
    initMobileNav();
});

/* ==========================================================================
   1. Live BST Clock, Date & Exam Countdown
   ========================================================================== */
function initClockAndDate() {
    const timeEl = document.getElementById('live-time');
    const dateEl = document.getElementById('live-date');

    function update() {
        const now = new Date();
        // Format for Bangladesh Standard Time (BST)
        const timeStr = now.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        });

        const dateStr = now.toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });

        if (timeEl) timeEl.textContent = timeStr;
        if (dateEl) dateEl.textContent = dateStr;
    }

    update();
    setInterval(update, 1000);
}

function initCountdownTimer() {
    // Set target exam date (e.g. 24 days in future)
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 24);
    targetDate.setHours(9, 30, 0, 0);

    const dEl = document.getElementById('cd-days');
    const hEl = document.getElementById('cd-hours');
    const mEl = document.getElementById('cd-mins');
    const sEl = document.getElementById('cd-secs');

    function updateCountdown() {
        const now = new Date().getTime();
        const distance = targetDate.getTime() - now;

        if (distance < 0) {
            if (dEl) dEl.textContent = '00';
            if (hEl) hEl.textContent = '00';
            if (mEl) mEl.textContent = '00';
            if (sEl) sEl.textContent = '00';
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        if (dEl) dEl.textContent = String(days).padStart(2, '0');
        if (hEl) hEl.textContent = String(hours).padStart(2, '0');
        if (mEl) mEl.textContent = String(minutes).padStart(2, '0');
        if (sEl) sEl.textContent = String(seconds).padStart(2, '0');
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);

    const downloadRoutineBtn = document.getElementById('view-full-exam-routine-btn');
    if (downloadRoutineBtn) {
        downloadRoutineBtn.addEventListener('click', () => {
            showToast('Preparing BAU Semester Final Exam Schedule (PDF)... Download Started!', 'success');
        });
    }
}

/* ==========================================================================
   2. Dark / Light Theme Manager
   ========================================================================== */
function initThemeManager() {
    const themeBtn = document.getElementById('theme-toggle');
    const currentTheme = localStorage.getItem('bau_theme') || 'light';

    if (currentTheme === 'dark') {
        document.body.classList.replace('light-mode', 'dark-mode');
        if (themeBtn) themeBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }

    if (themeBtn) {
        themeBtn.addEventListener('click', () => {
            if (document.body.classList.contains('light-mode')) {
                document.body.classList.replace('light-mode', 'dark-mode');
                themeBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
                localStorage.setItem('bau_theme', 'dark');
                showToast('Switched to Dark Mode', 'info');
            } else {
                document.body.classList.replace('dark-mode', 'light-mode');
                themeBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
                localStorage.setItem('bau_theme', 'light');
                showToast('Switched to Light Mode', 'info');
            }
        });
    }
}

/* ==========================================================================
   3. Central Authentication System (Student & Teacher)
   ========================================================================== */
const DEFAULT_USER = {
    isLoggedIn: false,
    role: 'guest', // 'student', 'teacher', 'guest'
    name: 'Guest Student',
    id: 'Not Logged In',
    faculty: 'All Faculties',
    semester: 'Level-2, Sem-1',
    department: 'General'
};

let currentUser = JSON.parse(localStorage.getItem('bau_current_user')) || DEFAULT_USER;

function initAuthentication() {
    const authModal = document.getElementById('auth-modal');
    const openAuthBtn = document.getElementById('open-auth-modal-btn');
    const closeAuthBtn = document.getElementById('close-auth-modal');
    const switchRoleBtn = document.getElementById('switch-role-quick-btn');
    const teacherQuickBtn = document.getElementById('teacher-upload-quick-btn');

    const studentTab = document.getElementById('student-role-tab');
    const teacherTab = document.getElementById('teacher-role-tab');
    const studentForm = document.getElementById('student-login-form');
    const teacherForm = document.getElementById('teacher-login-form');

    function openModal(role = 'student') {
        if (authModal) {
            authModal.classList.add('show');
            if (role === 'teacher') {
                teacherTab.click();
            } else {
                studentTab.click();
            }
        }
    }

    function closeModal() {
        if (authModal) authModal.classList.remove('show');
    }

    if (openAuthBtn) openAuthBtn.addEventListener('click', () => openModal('student'));
    if (switchRoleBtn) switchRoleBtn.addEventListener('click', () => openModal('student'));
    if (teacherQuickBtn) {
        teacherQuickBtn.addEventListener('click', () => {
            if (currentUser.role === 'teacher') {
                document.getElementById('teacher-upload-btn-material').click();
            } else {
                openModal('teacher');
            }
        });
    }
    if (closeAuthBtn) closeAuthBtn.addEventListener('click', closeModal);

    // Tab switching
    if (studentTab && teacherTab) {
        studentTab.addEventListener('click', () => {
            studentTab.classList.add('active');
            teacherTab.classList.remove('active');
            studentForm.classList.add('active');
            teacherForm.classList.remove('active');
        });

        teacherTab.addEventListener('click', () => {
            teacherTab.classList.add('active');
            studentTab.classList.remove('active');
            teacherForm.classList.add('active');
            studentForm.classList.remove('active');
        });
    }

    // Handle Student Login
    if (studentForm) {
        studentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('std-id').value.trim();
            const reg = document.getElementById('std-reg').value.trim();
            const faculty = document.getElementById('std-faculty').value;
            const sem = document.getElementById('std-sem').value;

            currentUser = {
                isLoggedIn: true,
                role: 'student',
                name: `Student (${id})`,
                id: `ID: ${id} | Reg: ${reg}`,
                faculty: faculty,
                semester: sem,
                department: faculty.replace('Faculty of ', '')
            };

            localStorage.setItem('bau_current_user', JSON.stringify(currentUser));
            updateUserUI();
            closeModal();
            showToast(`Welcome back, Student ID: ${id}!`, 'success');
        });
    }

    // Handle Teacher Login
    if (teacherForm) {
        teacherForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = document.getElementById('tch-email').value.trim();
            const dept = document.getElementById('tch-dept').value;

            currentUser = {
                isLoggedIn: true,
                role: 'teacher',
                name: email.split('@')[0].replace('.', ' ').toUpperCase(),
                id: `Faculty Member (${dept.replace('Department of ', '')})`,
                faculty: 'Academic Faculty',
                semester: 'All Semesters',
                department: dept
            };

            localStorage.setItem('bau_current_user', JSON.stringify(currentUser));
            updateUserUI();
            closeModal();
            showToast(`Teacher Portal Activated for ${currentUser.name}!`, 'success');
        });
    }

    updateUserUI();
}

function updateUserUI() {
    const userNameEl = document.getElementById('current-user-name');
    const userIdEl = document.getElementById('current-user-id');
    const userFacEl = document.getElementById('current-user-faculty');
    const userSemEl = document.getElementById('current-user-semester');
    const userAvatarIcon = document.getElementById('user-avatar-icon');
    const navUserBadge = document.getElementById('nav-user-badge');

    if (userNameEl) userNameEl.textContent = currentUser.name;
    if (userIdEl) userIdEl.textContent = currentUser.id;
    if (userFacEl) userFacEl.textContent = currentUser.faculty;
    if (userSemEl) userSemEl.textContent = currentUser.semester;

    if (userAvatarIcon) {
        if (currentUser.role === 'teacher') {
            userAvatarIcon.className = 'fa-solid fa-chalkboard-user';
        } else {
            userAvatarIcon.className = 'fa-solid fa-user-graduate';
        }
    }

    if (navUserBadge) {
        if (currentUser.isLoggedIn) {
            navUserBadge.innerHTML = `
                <button class="btn btn-sm btn-outline-success" id="logout-btn" title="Click to Logout">
                    <i class="fa-solid fa-circle-check text-success"></i> ${currentUser.name.substring(0, 14)} (Logout)
                </button>
            `;
            document.getElementById('logout-btn')?.addEventListener('click', logoutUser);
        } else {
            navUserBadge.innerHTML = `
                <button class="btn btn-sm btn-outline-primary" id="open-auth-modal-btn">
                    <i class="fa-solid fa-right-to-bracket"></i> Login / Register
                </button>
            `;
            document.getElementById('open-auth-modal-btn')?.addEventListener('click', () => {
                document.getElementById('auth-modal')?.classList.add('show');
            });
        }
    }
}

function logoutUser() {
    currentUser = { ...DEFAULT_USER };
    localStorage.removeItem('bau_current_user');
    updateUserUI();
    showToast('Successfully logged out.', 'info');
}

/* ==========================================================================
   4. BAU Faculty Explorer Data & Render
   ========================================================================== */
const BAU_FACULTIES = [
    {
        id: 'Agriculture',
        name: 'Faculty of Agriculture',
        icon: 'fa-wheat-awn',
        description: 'Pioneering sustainable crop production, plant breeding, genetics, and biotechnology.',
        departments: ['Agronomy', 'Horticulture', 'Plant Pathology', 'Entomology', 'Soil Science', 'Genetics & Plant Breeding', 'Ag. Extension Education', 'Crop Botany'],
        materialsCount: 680,
        slug: 'Agriculture'
    },
    {
        id: 'Veterinary Science',
        name: 'Faculty of Veterinary Science',
        icon: 'fa-shield-dog',
        description: 'Comprehensive veterinary healthcare, clinical surgery, pathology, epidemiology, and pharmacology.',
        departments: ['Anatomy & Histology', 'Physiology', 'Microbiology & Hygiene', 'Pathology', 'Pharmacology', 'Medicine', 'Surgery & Obstetrics'],
        materialsCount: 420,
        slug: 'Veterinary Science'
    },
    {
        id: 'Animal Husbandry',
        name: 'Faculty of Animal Husbandry',
        icon: 'fa-cow',
        description: 'Advancing livestock management, poultry nutrition, dairy processing, and animal genetics.',
        departments: ['Animal Breeding & Genetics', 'Animal Nutrition', 'Dairy Science', 'Poultry Science', 'General Animal Science'],
        materialsCount: 310,
        slug: 'Animal Husbandry'
    },
    {
        id: 'Agri Economics',
        name: 'Faculty of Agri. Economics & Rural Sociology',
        icon: 'fa-chart-line',
        description: 'Agribusiness management, farm financing, agricultural statistics, and rural sociology research.',
        departments: ['Agricultural Economics', 'Agricultural Finance', 'Cooperation & Marketing', 'Rural Sociology', 'Agricultural Statistics'],
        materialsCount: 230,
        slug: 'Agri Economics'
    },
    {
        id: 'Agri Engineering',
        name: 'Faculty of Agri. Engineering & Technology',
        icon: 'fa-tractor',
        description: 'Farm mechanization, irrigation & water management, food engineering, and computational modeling.',
        departments: ['Farm Power & Machinery', 'Irrigation & Water Management', 'Food Engineering & Tea Tech', 'Computer Science & Math'],
        materialsCount: 290,
        slug: 'Agri Engineering'
    },
    {
        id: 'Fisheries',
        name: 'Faculty of Fisheries',
        icon: 'fa-fish-fins',
        description: 'Aquaculture technology, fish biology, marine resources management, and fisheries biochemistry.',
        departments: ['Fisheries Biology & Genetics', 'Aquaculture', 'Fisheries Management', 'Fisheries Technology'],
        materialsCount: 210,
        slug: 'Fisheries'
    }
];

function initFacultyExplorer() {
    const grid = document.getElementById('faculty-grid');
    if (!grid) return;

    grid.innerHTML = BAU_FACULTIES.map(fac => `
        <div class="faculty-card" data-faculty="${fac.slug}">
            <div class="faculty-card-icon">
                <i class="fa-solid ${fac.icon}"></i>
            </div>
            <h3>${fac.name}</h3>
            <p>${fac.description}</p>
            <div class="faculty-dept-tags">
                ${fac.departments.slice(0, 4).map(d => `<span class="dept-pill">${d}</span>`).join('')}
                <span class="dept-pill">+${fac.departments.length - 4} more</span>
            </div>
            <div class="faculty-card-footer">
                <span><i class="fa-solid fa-file-pdf"></i> ${fac.materialsCount}+ Resources</span>
                <span>Browse <i class="fa-solid fa-arrow-right"></i></span>
            </div>
        </div>
    `).join('');

    // Handle faculty card click to filter study materials
    grid.querySelectorAll('.faculty-card').forEach(card => {
        card.addEventListener('click', () => {
            const fac = card.getAttribute('data-faculty');
            const facSelect = document.getElementById('filter-faculty-select');
            if (facSelect) {
                facSelect.value = fac;
                facSelect.dispatchEvent(new Event('change'));
                document.getElementById('materials').scrollIntoView({ behavior: 'smooth' });
                showToast(`Filtered resources for ${fac}`, 'info');
            }
        });
    });
}

/* ==========================================================================
   5. Study Materials & Teacher Upload Hub
   ========================================================================== */
const INITIAL_MATERIALS = [
    {
        id: 'mat-101',
        courseCode: 'AGRO-201',
        title: 'Weed Science & Integrated Crop Management',
        faculty: 'Agriculture',
        department: 'Department of Agronomy',
        levelSem: 'L2S1',
        type: 'Lecture Slide',
        teacher: 'Prof. Dr. Md. Rafiqul Islam',
        description: 'Complete slide deck for Weed Biology, Classification, and Chemical/Biological Control methods.',
        downloads: 342,
        date: 'Aug 18, 2026'
    },
    {
        id: 'mat-102',
        courseCode: 'SOIL-302',
        title: 'Soil Microbiology & Nutrient Dynamics',
        faculty: 'Agriculture',
        department: 'Department of Soil Science',
        levelSem: 'L3S1',
        type: 'Handwritten Note',
        teacher: 'Dr. Shahana Akter, Associate Prof.',
        description: 'Class lecture handwritten notes covering Nitrogen fixation, Mycorrhizae, and Soil fertility indexes.',
        downloads: 284,
        date: 'Aug 12, 2026'
    },
    {
        id: 'mat-103',
        courseCode: 'VET-205',
        title: 'Veterinary Gross Anatomy of Ruminants',
        faculty: 'Veterinary Science',
        department: 'Department of Anatomy & Histology',
        levelSem: 'L2S1',
        type: 'Reference Book',
        teacher: 'Prof. Dr. A.K.M. Mostafa',
        description: 'Illustrated clinical anatomical manual detailing Bovine and Caprine skeletal and muscular structures.',
        downloads: 512,
        date: 'Aug 15, 2026'
    },
    {
        id: 'mat-104',
        courseCode: 'ANUT-401',
        title: 'Poultry Nutrition & Feed Formulation Guide',
        faculty: 'Animal Husbandry',
        department: 'Department of Animal Nutrition',
        levelSem: 'L4S1',
        type: 'Lecture Slide',
        teacher: 'Dr. Md. Nazmul Huda, Professor',
        description: 'Formulation software formulas, Pearson square method, and broiler diet balance calculations.',
        downloads: 198,
        date: 'Aug 10, 2026'
    },
    {
        id: 'mat-105',
        courseCode: 'FPM-202',
        title: 'Internal Combustion Engines & Farm Tractors',
        faculty: 'Agri Engineering',
        department: 'Department of Farm Power & Machinery',
        levelSem: 'L2S1',
        type: 'Lecture Slide',
        teacher: 'Prof. Dr. Chayan Kumar Saha',
        description: 'Thermodynamic cycles, fuel injection systems, and tractor maintenance protocols.',
        downloads: 419,
        date: 'Aug 05, 2026'
    },
    {
        id: 'mat-106',
        courseCode: 'AQUA-301',
        title: 'Induced Breeding & Hatchery Management',
        faculty: 'Fisheries',
        department: 'Department of Aquaculture',
        levelSem: 'L3S1',
        type: 'Reference Book',
        teacher: 'Prof. Dr. Mostafa Ali Reza Hossain',
        description: 'Hormonal stimulation (PG/HCG) techniques for major carps and catfish hatchery design.',
        downloads: 367,
        date: 'Jul 29, 2026'
    },
    {
        id: 'mat-107',
        courseCode: 'AGEC-102',
        title: 'Principles of Agricultural Microeconomics',
        faculty: 'Agri Economics',
        department: 'Department of Agricultural Economics',
        levelSem: 'L1S2',
        type: 'Assignment Solution',
        teacher: 'Dr. Hasneen Jahan, Professor',
        description: 'Mathematical solution key for production elasticity and cost function optimization assignments.',
        downloads: 255,
        date: 'Jul 20, 2026'
    }
];

let studyMaterials = JSON.parse(localStorage.getItem('bau_study_materials')) || INITIAL_MATERIALS;

function initStudyMaterials() {
    const container = document.getElementById('materials-container');
    const facFilter = document.getElementById('filter-faculty-select');
    const deptFilter = document.getElementById('filter-dept-select');
    const levelFilter = document.getElementById('filter-level-select');
    const typeFilter = document.getElementById('filter-type-select');
    const globalSearchInput = document.getElementById('global-search-input');
    const globalSearchBtn = document.getElementById('global-search-btn');

    // Populate departments when faculty changes
    if (facFilter && deptFilter) {
        facFilter.addEventListener('change', () => {
            const selectedFac = facFilter.value;
            deptFilter.innerHTML = '<option value="all">All Departments</option>';

            if (selectedFac !== 'all') {
                const facData = BAU_FACULTIES.find(f => f.slug === selectedFac);
                if (facData) {
                    facData.departments.forEach(dept => {
                        const opt = document.createElement('option');
                        opt.value = dept;
                        opt.textContent = dept;
                        deptFilter.appendChild(opt);
                    });
                }
            }
            filterMaterials();
        });
    }

    if (deptFilter) deptFilter.addEventListener('change', filterMaterials);
    if (levelFilter) levelFilter.addEventListener('change', filterMaterials);
    if (typeFilter) typeFilter.addEventListener('change', filterMaterials);

    if (globalSearchBtn && globalSearchInput) {
        globalSearchBtn.addEventListener('click', () => {
            const query = globalSearchInput.value.trim().toLowerCase();
            if (!query) {
                renderMaterials(studyMaterials);
                return;
            }
            const filtered = studyMaterials.filter(m => 
                m.courseCode.toLowerCase().includes(query) ||
                m.title.toLowerCase().includes(query) ||
                m.teacher.toLowerCase().includes(query) ||
                m.faculty.toLowerCase().includes(query) ||
                m.department.toLowerCase().includes(query)
            );
            renderMaterials(filtered);
            document.getElementById('materials').scrollIntoView({ behavior: 'smooth' });
            showToast(`Found ${filtered.length} matching resources`, 'info');
        });

        globalSearchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') globalSearchBtn.click();
        });
    }

    // Tag clicks in hero
    document.querySelectorAll('.tag-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            const val = chip.getAttribute('data-search');
            if (globalSearchInput) {
                globalSearchInput.value = val;
                globalSearchBtn.click();
            }
        });
    });

    function filterMaterials() {
        const fac = facFilter.value;
        const dept = deptFilter.value;
        const lvl = levelFilter.value;
        const typ = typeFilter.value;

        const filtered = studyMaterials.filter(item => {
            const matchFac = fac === 'all' || item.faculty === fac;
            const matchDept = dept === 'all' || item.department.includes(dept);
            const matchLvl = lvl === 'all' || item.levelSem === lvl;
            const matchTyp = typ === 'all' || item.type === typ;
            return matchFac && matchDept && matchLvl && matchTyp;
        });

        renderMaterials(filtered);
    }

    function renderMaterials(list) {
        if (!container) return;
        if (list.length === 0) {
            container.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 3rem; background: var(--bg-card); border-radius: var(--radius-lg); border: 1px dashed var(--border-color);">
                    <i class="fa-solid fa-folder-open" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
                    <h3>No study materials match your filter criteria</h3>
                    <p style="color: var(--text-muted); margin-top: 0.5rem;">Try clearing your filters or search for another course code.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = list.map(item => `
            <div class="material-card">
                <div class="mat-header">
                    <span class="course-code-badge">${item.courseCode}</span>
                    <span class="resource-type-pill"><i class="fa-solid fa-file-pdf"></i> ${item.type}</span>
                </div>
                <h3 class="mat-title">${item.title}</h3>
                <div class="mat-meta-line">
                    <span><i class="fa-solid fa-building-columns"></i> ${item.faculty}</span>
                    <span>•</span>
                    <span><i class="fa-solid fa-calendar"></i> ${item.levelSem}</span>
                </div>
                <p class="mat-desc">${item.description}</p>
                <div class="mat-teacher-info">
                    <i class="fa-solid fa-chalkboard-user text-success"></i>
                    <span>${item.teacher}</span>
                </div>
                <div class="mat-footer">
                    <span style="font-size: 0.78rem; color: var(--text-muted);"><i class="fa-solid fa-download"></i> ${item.downloads} downloads</span>
                    <button class="btn btn-sm btn-primary download-mat-btn" data-id="${item.id}" data-title="${item.title}">
                        <i class="fa-solid fa-download"></i> Download PDF
                    </button>
                </div>
            </div>
        `).join('');

        container.querySelectorAll('.download-mat-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const title = btn.getAttribute('data-title');
                const id = btn.getAttribute('data-id');
                const mat = studyMaterials.find(m => m.id === id);
                if (mat) {
                    mat.downloads++;
                    localStorage.setItem('bau_study_materials', JSON.stringify(studyMaterials));
                }
                showToast(`Downloading "${title}" [PDF]...`, 'success');
            });
        });
    }

    renderMaterials(studyMaterials);
    initTeacherUploadModal();
}

function initTeacherUploadModal() {
    const uploadModal = document.getElementById('upload-modal');
    const openBtn = document.getElementById('teacher-upload-btn-material');
    const closeBtn = document.getElementById('close-upload-modal');
    const form = document.getElementById('material-upload-form');

    if (openBtn) {
        openBtn.addEventListener('click', () => {
            if (currentUser.role !== 'teacher') {
                showToast('Teacher privileges required. Please login with Teacher credentials.', 'error');
                document.getElementById('open-auth-modal-btn')?.click();
                return;
            }
            if (uploadModal) uploadModal.classList.add('show');
        });
    }

    if (closeBtn) {
        closeBtn.addEventListener('click', () => {
            if (uploadModal) uploadModal.classList.remove('show');
        });
    }

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const courseCode = document.getElementById('up-course-code').value.trim();
            const title = document.getElementById('up-course-title').value.trim();
            const faculty = document.getElementById('up-faculty').value;
            const levelSem = document.getElementById('up-level').value;
            const type = document.getElementById('up-resource-type').value;
            const teacher = document.getElementById('up-teacher-name').value.trim();
            const notes = document.getElementById('up-notes').value.trim() || 'Official lecture course material.';

            const newMat = {
                id: 'mat-' + Date.now(),
                courseCode,
                title,
                faculty,
                department: currentUser.department || 'Department of ' + faculty,
                levelSem,
                type,
                teacher,
                description: notes,
                downloads: 1,
                date: 'Just now'
            };

            studyMaterials.unshift(newMat);
            localStorage.setItem('bau_study_materials', JSON.stringify(studyMaterials));
            
            // Re-render
            const container = document.getElementById('materials-container');
            if (container) {
                const facFilter = document.getElementById('filter-faculty-select');
                if (facFilter) facFilter.value = 'all';
                initStudyMaterials();
            }

            form.reset();
            if (uploadModal) uploadModal.classList.remove('show');
            showToast(`Study material "${title}" successfully published for students!`, 'success');
        });
    }
}

/* ==========================================================================
   6. Previous Year Questions Bank (Archive)
   ========================================================================== */
const QUESTION_BANK = [
    { id: 'q-1', code: 'AGRO-201', title: 'Weed Management & Herbicide Physiology', faculty: 'Agriculture', levelSem: 'Level-2, Sem-1', year: '2025', term: 'Semester Final', downloads: 840 },
    { id: 'q-2', code: 'AGRO-201', title: 'Weed Management & Herbicide Physiology', faculty: 'Agriculture', levelSem: 'Level-2, Sem-1', year: '2024', term: 'Semester Final', downloads: 1205 },
    { id: 'q-3', code: 'SOIL-301', title: 'Soil Fertility & Fertilizer Technology', faculty: 'Agriculture', levelSem: 'Level-3, Sem-1', year: '2025', term: 'Semester Final', downloads: 670 },
    { id: 'q-4', code: 'VET-102', title: 'Veterinary Osteology & Arthrology', faculty: 'Veterinary Science', levelSem: 'Level-1, Sem-2', year: '2024', term: 'Midterm + Final', downloads: 910 },
    { id: 'q-5', code: 'ANUT-201', title: 'Principles of Animal Nutrition', faculty: 'Animal Husbandry', levelSem: 'Level-2, Sem-1', year: '2025', term: 'Semester Final', downloads: 540 },
    { id: 'q-6', code: 'FPM-301', title: 'Farm Power Machinery & Tractor Design', faculty: 'Agri Engineering', levelSem: 'Level-3, Sem-1', year: '2023', term: 'Semester Final', downloads: 780 },
    { id: 'q-7', code: 'AQUA-202', title: 'Fish Nutrition & Live Feed Culture', faculty: 'Fisheries', levelSem: 'Level-2, Sem-2', year: '2024', term: 'Semester Final', downloads: 490 },
    { id: 'q-8', code: 'AGEC-201', title: 'Agricultural Finance & Microcredit Modeling', faculty: 'Agri Economics', levelSem: 'Level-2, Sem-1', year: '2025', term: 'Semester Final', downloads: 410 }
];

function initQuestionBank() {
    const tableBody = document.getElementById('questions-table-body');
    const keywordInput = document.getElementById('q-search-keyword');
    const yearSelect = document.getElementById('q-filter-year');
    const facSelect = document.getElementById('q-filter-faculty');
    const submitBtn = document.getElementById('q-search-submit-btn');

    function renderQuestions(list) {
        if (!tableBody) return;
        if (list.length === 0) {
            tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center; padding: 2rem; color: var(--text-muted);">No question papers found matching your criteria.</td></tr>`;
            return;
        }

        tableBody.innerHTML = list.map(q => `
            <tr>
                <td>
                    <strong>${q.code}</strong><br>
                    <span style="font-size: 0.8rem; color: var(--text-muted);">${q.title}</span>
                </td>
                <td><span class="badge bst-badge" style="background:var(--primary-soft); color:var(--primary-color);">${q.faculty}</span></td>
                <td>${q.levelSem}</td>
                <td><strong>${q.year}</strong></td>
                <td><span class="dept-pill">${q.term}</span></td>
                <td><i class="fa-solid fa-download"></i> ${q.downloads}</td>
                <td>
                    <button class="btn btn-sm btn-outline-primary download-q-btn" data-code="${q.code}" data-year="${q.year}">
                        <i class="fa-solid fa-file-arrow-down"></i> PDF
                    </button>
                </td>
            </tr>
        `).join('');

        tableBody.querySelectorAll('.download-q-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const code = btn.getAttribute('data-code');
                const yr = btn.getAttribute('data-year');
                showToast(`Opening BAU Question Paper ${code} (${yr}) in PDF reader...`, 'success');
            });
        });
    }

    function applyFilter() {
        const kw = keywordInput.value.trim().toLowerCase();
        const yr = yearSelect.value;
        const fac = facSelect.value;

        const filtered = QUESTION_BANK.filter(q => {
            const matchKw = !kw || q.code.toLowerCase().includes(kw) || q.title.toLowerCase().includes(kw);
            const matchYr = yr === 'all' || q.year === yr;
            const matchFac = fac === 'all' || q.faculty === fac;
            return matchKw && matchYr && matchFac;
        });

        renderQuestions(filtered);
        showToast(`Filtered: ${filtered.length} question papers found`, 'info');
    }

    if (submitBtn) submitBtn.addEventListener('click', applyFilter);
    renderQuestions(QUESTION_BANK);
}

/* ==========================================================================
   7. Lab Experiments & Practical Video Hub
   ========================================================================== */
const LAB_EXPERIMENTS = [
    {
        id: 'lab-1',
        title: 'Measurement of Soil pH & Cation Exchange Capacity (CEC)',
        category: 'Soil',
        department: 'Department of Soil Science',
        duration: '14:20 Min',
        thumbnail: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=600&auto=format&fit=crop&q=80',
        videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // Clean placeholder embed
        description: 'Complete hands-on laboratory procedure to calculate pH in 1:2.5 soil-water suspension using calibrated digital electrode and ammonium acetate method.'
    },
    {
        id: 'lab-2',
        title: 'Carp Induced Breeding & Hypophysation Protocol',
        category: 'Aquaculture',
        department: 'Department of Aquaculture',
        duration: '18:45 Min',
        thumbnail: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=600&auto=format&fit=crop&q=80',
        videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        description: 'Live field demonstration of Pituitary Gland (PG) extraction, homogenization, dosage calculation per kg body weight, and intramuscular injection on Rui (Labeo rohita).'
    },
    {
        id: 'lab-3',
        title: 'Ruminant Laparotomy & Abdominal Surgery Demonstration',
        category: 'Veterinary',
        department: 'Department of Surgery & Obstetrics',
        duration: '22:10 Min',
        thumbnail: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=600&auto=format&fit=crop&q=80',
        videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        description: 'Left flank laparotomy, sterile surgical drape setup, local infiltration anesthesia (Lignocaine 2%), rumenotomy technique, and multi-layer suturing.'
    },
    {
        id: 'lab-4',
        title: 'Four-Stroke Diesel Tractor Engine Disassembly & Calibration',
        category: 'Engineering',
        department: 'Department of Farm Power & Machinery',
        duration: '16:05 Min',
        thumbnail: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=600&auto=format&fit=crop&q=80',
        videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        description: 'Tappet clearance measurement using feeler gauge, fuel injector pressure nozzle testing, and piston ring alignment.'
    },
    {
        id: 'lab-5',
        title: 'Plant Disease Specimen Preparation & Fungal Isolation',
        category: 'Agronomy',
        department: 'Department of Plant Pathology',
        duration: '12:30 Min',
        thumbnail: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&auto=format&fit=crop&q=80',
        videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
        description: 'Sterilization of PDA media, tissue planting of rice blast (Magnaporthe oryzae) lesions, and microscopic slide staining with Lactophenol cotton blue.'
    }
];

function initLabHub() {
    const container = document.getElementById('lab-videos-container');
    const filterPills = document.querySelectorAll('#lab-category-filters .pill-btn');
    const videoModal = document.getElementById('video-modal');
    const closeVideoBtn = document.getElementById('close-video-modal');
    const videoTitle = document.getElementById('video-modal-title');
    const videoDept = document.getElementById('video-modal-dept');
    const videoDesc = document.getElementById('video-modal-desc');
    const videoEmbed = document.getElementById('video-embed-container');
    const labManualBtn = document.getElementById('download-lab-manual-btn');

    function renderLabs(list) {
        if (!container) return;
        container.innerHTML = list.map(lab => `
            <div class="lab-card">
                <div class="lab-video-thumb-wrap">
                    <img src="${lab.thumbnail}" alt="${lab.title}">
                    <div class="play-video-btn" data-id="${lab.id}">
                        <i class="fa-solid fa-play"></i>
                    </div>
                    <span class="duration-tag"><i class="fa-solid fa-clock"></i> ${lab.duration}</span>
                </div>
                <div class="lab-card-body">
                    <span class="lab-category-tag">${lab.category} • ${lab.department}</span>
                    <h3 class="lab-card-title">${lab.title}</h3>
                    <p class="lab-card-desc">${lab.description.substring(0, 110)}...</p>
                    <div class="lab-card-footer">
                        <span style="font-size:0.75rem; color:var(--text-muted);"><i class="fa-solid fa-flask"></i> Certified Practical</span>
                        <button class="btn btn-sm btn-outline-success open-lab-btn" data-id="${lab.id}">
                            <i class="fa-solid fa-play"></i> Watch Practical
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        container.querySelectorAll('.play-video-btn, .open-lab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const lab = LAB_EXPERIMENTS.find(l => l.id === id);
                if (lab && videoModal) {
                    if (videoTitle) videoTitle.textContent = lab.title;
                    if (videoDept) videoDept.textContent = `${lab.department} • Video Lecture`;
                    if (videoDesc) videoDesc.textContent = lab.description;
                    if (videoEmbed) {
                        videoEmbed.innerHTML = `<iframe src="${lab.videoUrl}?autoplay=1" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
                    }
                    videoModal.classList.add('show');
                }
            });
        });
    }

    if (closeVideoBtn) {
        closeVideoBtn.addEventListener('click', () => {
            if (videoEmbed) videoEmbed.innerHTML = '';
            if (videoModal) videoModal.classList.remove('show');
        });
    }

    if (labManualBtn) {
        labManualBtn.addEventListener('click', (e) => {
            e.preventDefault();
            showToast('Lab Practical Guide (PDF) downloaded to your device.', 'success');
        });
    }

    filterPills.forEach(pill => {
        pill.addEventListener('click', () => {
            filterPills.forEach(p => p.classList.remove('active'));
            pill.classList.add('active');
            const cat = pill.getAttribute('data-category');
            if (cat === 'all') {
                renderLabs(LAB_EXPERIMENTS);
            } else {
                renderLabs(LAB_EXPERIMENTS.filter(l => l.category.toLowerCase().includes(cat.toLowerCase())));
            }
        });
    });

    renderLabs(LAB_EXPERIMENTS);
}

/* ==========================================================================
   8. Daily Class Routine & Dynamic Teacher Updater
   ========================================================================== */
const INITIAL_ROUTINE = [
    { id: 'rt-1', day: 'Sunday', time: '08:00 AM - 09:00 AM', course: 'AGRO-201 Field Crop Production', room: 'Gallery Room 102, Agronomy Bldg', teacher: 'Prof. Dr. Shamsul Alam', faculty: 'Agriculture', sem: 'L2S1', status: 'Scheduled' },
    { id: 'rt-2', day: 'Sunday', time: '09:00 AM - 10:00 AM', course: 'SOIL-201 Soil Physical Properties', room: 'Room 205, Soil Science Dept', teacher: 'Dr. Shahana Akter', faculty: 'Agriculture', sem: 'L2S1', status: 'Scheduled' },
    { id: 'rt-3', day: 'Sunday', time: '11:30 AM - 01:00 PM', course: 'AGRO-201 Practical Weed Herbarium', room: 'Central Agronomy Agril Field Lab', teacher: 'Prof. Dr. Md. Rafiqul Islam', faculty: 'Agriculture', sem: 'L2S1', status: 'Lab Session' },
    { id: 'rt-4', day: 'Monday', time: '08:00 AM - 09:00 AM', course: 'ENTO-201 Insect Morphology', room: 'Room 301, Entomology Bldg', teacher: 'Prof. Dr. Mahbuba Jahan', faculty: 'Agriculture', sem: 'L2S1', status: 'Scheduled' },
    { id: 'rt-5', day: 'Monday', time: '10:00 AM - 11:00 AM', course: 'GPB-201 Principles of Genetics', room: 'Genetics Audio-Visual Room', teacher: 'Prof. Dr. Lutful Hassan', faculty: 'Agriculture', sem: 'L2S1', status: 'Online / Extra Class' },
    { id: 'rt-6', day: 'Tuesday', time: '09:00 AM - 10:00 AM', course: 'PLPA-201 Plant Pathogenic Fungi', room: 'Room 104, Plant Pathology Dept', teacher: 'Prof. Dr. Md. Rashidul Islam', faculty: 'Agriculture', sem: 'L2S1', status: 'Scheduled' },
    { id: 'rt-7', day: 'Wednesday', time: '08:00 AM - 09:00 AM', course: 'AGRO-201 Field Crop Production', room: 'Gallery Room 102, Agronomy Bldg', teacher: 'Prof. Dr. Shamsul Alam', faculty: 'Agriculture', sem: 'L2S1', status: 'Scheduled' },
    { id: 'rt-8', day: 'Thursday', time: '09:00 AM - 11:00 AM', course: 'SOIL-201 Soil Profile Field Examination', room: 'BAU Experimental Farm Plot #4', teacher: 'Dr. Shahana Akter', faculty: 'Agriculture', sem: 'L2S1', status: 'Lab Session' }
];

let classRoutines = JSON.parse(localStorage.getItem('bau_class_routines')) || INITIAL_ROUTINE;

function initRoutineManager() {
    const timeline = document.getElementById('routine-timeline-container');
    const dayTabs = document.querySelectorAll('#routine-day-tabs .day-tab');
    const facFilter = document.getElementById('routine-faculty-filter');
    const semFilter = document.getElementById('routine-sem-filter');
    const updateModal = document.getElementById('routine-modal');
    const openUpdateBtn = document.getElementById('teacher-update-routine-btn');
    const closeUpdateBtn = document.getElementById('close-routine-modal');
    const routineForm = document.getElementById('routine-update-form');

    let currentDay = 'Sunday';

    function renderTimeline() {
        if (!timeline) return;
        const currentFac = facFilter ? facFilter.value : 'Agriculture';
        const currentSem = semFilter ? semFilter.value : 'L2S1';

        const filtered = classRoutines.filter(r => 
            r.day === currentDay &&
            (r.faculty === currentFac || !r.faculty) &&
            (r.sem === currentSem || !r.sem)
        );

        if (filtered.length === 0) {
            timeline.innerHTML = `
                <div style="text-align:center; padding: 2.5rem; color: var(--text-muted);">
                    <i class="fa-solid fa-mug-hot" style="font-size: 2.5rem; margin-bottom: 0.75rem; color: var(--primary-color);"></i>
                    <h4>No classes scheduled on ${currentDay} for ${currentSem}</h4>
                    <p style="font-size: 0.85rem;">Enjoy your study time or check for extracurricular lab work.</p>
                </div>
            `;
            return;
        }

        timeline.innerHTML = filtered.map(item => {
            let statusClass = 'status-scheduled';
            if (item.status.includes('Lab')) statusClass = 'status-lab';
            if (item.status.includes('Postponed')) statusClass = 'status-postponed';

            return `
                <div class="routine-slot-card">
                    <div class="slot-time">
                        <i class="fa-regular fa-clock"></i>
                        <span>${item.time}</span>
                    </div>
                    <div class="slot-course">
                        <h4>${item.course}</h4>
                        <p><i class="fa-solid fa-chalkboard-user"></i> ${item.teacher}</p>
                    </div>
                    <div class="slot-room">
                        <i class="fa-solid fa-location-dot text-success"></i>
                        <span>${item.room}</span>
                    </div>
                    <div class="slot-status-badge ${statusClass}">
                        ${item.status}
                    </div>
                </div>
            `;
        }).join('');
    }

    dayTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            dayTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentDay = tab.getAttribute('data-day');
            renderTimeline();
        });
    });

    if (facFilter) facFilter.addEventListener('change', renderTimeline);
    if (semFilter) semFilter.addEventListener('change', renderTimeline);

    if (openUpdateBtn) {
        openUpdateBtn.addEventListener('click', () => {
            if (currentUser.role !== 'teacher') {
                showToast('Teacher privileges required to update daily class routine.', 'error');
                document.getElementById('open-auth-modal-btn')?.click();
                return;
            }
            if (updateModal) updateModal.classList.add('show');
        });
    }

    if (closeUpdateBtn) {
        closeUpdateBtn.addEventListener('click', () => {
            if (updateModal) updateModal.classList.remove('show');
        });
    }

    if (routineForm) {
        routineForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const day = document.getElementById('rt-day').value;
            const time = document.getElementById('rt-time').value;
            const course = document.getElementById('rt-course').value.trim();
            const room = document.getElementById('rt-room').value.trim();
            const faculty = document.getElementById('rt-faculty').value;
            const sem = document.getElementById('rt-sem').value;
            const teacher = document.getElementById('rt-teacher').value.trim();
            const status = document.getElementById('rt-status').value;

            const newSlot = {
                id: 'rt-' + Date.now(),
                day,
                time,
                course,
                room,
                teacher,
                faculty,
                sem,
                status
            };

            classRoutines.unshift(newSlot);
            localStorage.setItem('bau_class_routines', JSON.stringify(classRoutines));
            
            // Switch to that day tab
            currentDay = day;
            dayTabs.forEach(t => {
                if (t.getAttribute('data-day') === day) t.classList.add('active');
                else t.classList.remove('active');
            });

            renderTimeline();
            routineForm.reset();
            if (updateModal) updateModal.classList.remove('show');
            showToast(`Routine updated for ${day} (${course})!`, 'success');
        });
    }

    renderTimeline();
}

/* ==========================================================================
   9. Faculty Directory & Teacher-Student Consultation Desk
   ========================================================================== */
const BAU_TEACHERS = [
    { id: 'tch-1', name: 'Prof. Dr. Md. Rafiqul Islam', dept: 'Department of Agronomy', email: 'rafiqul.agro@bau.edu.bd', room: 'Agronomy Room 302', available: 'Sun, Tue (11 AM - 1 PM)' },
    { id: 'tch-2', name: 'Dr. Shahana Akter', dept: 'Department of Soil Science', email: 'shahana.soil@bau.edu.bd', room: 'Soil Science Room 210', available: 'Mon, Wed (10 AM - 12 PM)' },
    { id: 'tch-3', name: 'Prof. Dr. A.K.M. Mostafa', dept: 'Department of Anatomy & Histology', email: 'mostafa.vet@bau.edu.bd', room: 'Veterinary Clinic #4', available: 'Daily (2 PM - 4 PM)' },
    { id: 'tch-4', name: 'Prof. Dr. Chayan Kumar Saha', dept: 'Department of Farm Power & Machinery', email: 'chayan.fpm@bau.edu.bd', room: 'Engineering Annex 105', available: 'Sun, Thu (12 PM - 2 PM)' },
    { id: 'tch-5', name: 'Prof. Dr. Mostafa Ali Reza Hossain', dept: 'Department of Aquaculture', email: 'marhossain@bau.edu.bd', room: 'Fisheries Lab 201', available: 'Mon, Tue (11 AM - 1 PM)' },
    { id: 'tch-6', name: 'Dr. Md. Nazmul Huda', dept: 'Department of Animal Nutrition', email: 'nazmul.nut@bau.edu.bd', room: 'AH Complex 112', available: 'Wed, Thu (10 AM - 12 PM)' }
];

let studentInquiries = JSON.parse(localStorage.getItem('bau_student_inquiries')) || [
    {
        id: 'inq-1',
        studentName: 'Md. Sohag Hossain',
        studentId: '2101045',
        teacher: 'Prof. Dr. Md. Rafiqul Islam',
        course: 'AGRO-201 (Weed Science Chapter 4)',
        problem: 'Sir, I have a confusion between selectivity mechanisms in 2,4-D herbicide in monocot vs dicot crops.',
        response: 'Dear Sohag, 2,4-D induces uncontrolled growth in dicots due to vascular anatomy differences. Please check Lecture Slide #4 page 18.',
        status: 'Resolved',
        date: 'Aug 19, 2026'
    }
];

function initFacultyDesk() {
    const teachersList = document.getElementById('teachers-list-container');
    const teacherSearch = document.getElementById('teacher-search-input');
    const teacherSelect = document.getElementById('inq-teacher-select');
    const inquiryForm = document.getElementById('student-inquiry-form');
    const inquiryList = document.getElementById('inquiry-items-list');

    // Populate teacher select dropdown
    if (teacherSelect) {
        teacherSelect.innerHTML = BAU_TEACHERS.map(t => `<option value="${t.name}">${t.name} (${t.dept.replace('Department of ', '')})</option>`).join('');
    }

    function renderTeachers(list) {
        if (!teachersList) return;
        teachersList.innerHTML = list.map(t => `
            <div class="teacher-item-card">
                <div class="teacher-avatar">
                    <i class="fa-solid fa-user-tie"></i>
                </div>
                <div class="teacher-details">
                    <h4>${t.name}</h4>
                    <p><i class="fa-solid fa-sitemap"></i> ${t.dept}</p>
                    <p><i class="fa-regular fa-clock"></i> Consultation: ${t.available}</p>
                </div>
                <button class="btn btn-sm btn-outline-primary select-teacher-inq-btn" data-teacher="${t.name}">
                    <i class="fa-solid fa-message"></i> Ask
                </button>
            </div>
        `).join('');

        teachersList.querySelectorAll('.select-teacher-inq-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const name = btn.getAttribute('data-teacher');
                if (teacherSelect) {
                    teacherSelect.value = name;
                    document.getElementById('inq-problem-desc')?.focus();
                    showToast(`Selected ${name}. Type your question in the inquiry box.`, 'info');
                }
            });
        });
    }

    if (teacherSearch) {
        teacherSearch.addEventListener('input', (e) => {
            const val = e.target.value.toLowerCase();
            const filtered = BAU_TEACHERS.filter(t => t.name.toLowerCase().includes(val) || t.dept.toLowerCase().includes(val));
            renderTeachers(filtered);
        });
    }

    function renderInquiries() {
        if (!inquiryList) return;
        if (studentInquiries.length === 0) {
            inquiryList.innerHTML = `<p style="font-size: 0.85rem; color: var(--text-muted);">No inquiries submitted yet.</p>`;
            return;
        }

        inquiryList.innerHTML = studentInquiries.map(inq => `
            <div class="inquiry-log-item">
                <div style="display:flex; justify-content:space-between; margin-bottom: 4px;">
                    <strong>To: ${inq.teacher}</strong>
                    <span class="badge bst-badge" style="background:var(--success-soft); color:var(--success-color);">${inq.status}</span>
                </div>
                <div style="font-size:0.8rem; color:var(--text-muted); margin-bottom: 4px;">
                    <strong>Course:</strong> ${inq.course} • <em>${inq.date}</em>
                </div>
                <p style="margin-bottom: 6px;"><strong>Question:</strong> ${inq.problem}</p>
                ${inq.response ? `
                    <div style="background:var(--bg-card); padding: 0.5rem; border-radius: var(--radius-sm); font-size: 0.8rem; border-left: 3px solid var(--secondary-color);">
                        <strong style="color:var(--secondary-color);"><i class="fa-solid fa-reply"></i> Teacher's Response:</strong>
                        <p style="margin-top: 2px;">${inq.response}</p>
                    </div>
                ` : `<em style="font-size:0.75rem; color:var(--text-muted);"><i class="fa-solid fa-hourglass"></i> Awaiting teacher response...</em>`}
            </div>
        `).join('');
    }

    if (inquiryForm) {
        inquiryForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const studentName = document.getElementById('inq-student-name').value.trim();
            const studentId = document.getElementById('inq-student-id').value.trim();
            const teacher = document.getElementById('inq-teacher-select').value;
            const course = document.getElementById('inq-course-code').value.trim();
            const problem = document.getElementById('inq-problem-desc').value.trim();

            const newInq = {
                id: 'inq-' + Date.now(),
                studentName,
                studentId,
                teacher,
                course,
                problem,
                response: 'Thank you for your question. I will review this topic in detail during our next tutorial session and share referenced handouts.',
                status: 'Under Review',
                date: 'Today'
            };

            studentInquiries.unshift(newInq);
            localStorage.setItem('bau_student_inquiries', JSON.stringify(studentInquiries));
            renderInquiries();
            inquiryForm.reset();
            showToast('Academic inquiry transmitted to course teacher successfully!', 'success');
        });
    }

    renderTeachers(BAU_TEACHERS);
    renderInquiries();
}

/* ==========================================================================
   10. Official University Notices & Vacation Circulars
   ========================================================================== */
const BAU_NOTICES = [
    {
        id: 'not-1',
        title: 'Summer & Eid-ul-Adha Vacation Schedule for Academic Session 2025-2026',
        category: 'vacation',
        badge: 'Vacation Notice',
        badgeClass: 'badge-vacation',
        date: 'Aug 20, 2026',
        body: 'The administrative & academic authorities of Bangladesh Agricultural University hereby announce that all undergraduate and postgraduate classes will remain suspended from August 25 to September 05, 2026.',
        pdfUrl: '#'
    },
    {
        id: 'not-2',
        title: 'Level-3 Semester-2 Semester Final Examination Schedule Published',
        category: 'exam',
        badge: 'Exam Routine',
        badgeClass: 'badge-exam',
        date: 'Aug 17, 2026',
        body: 'Controller of Examinations has published the revised routine for L-3 S-2 semester final examinations across all 6 faculties commencing from mid-September.',
        pdfUrl: '#'
    },
    {
        id: 'not-3',
        title: 'Mandatory Submission of Course Teacher Feedback Form (Online)',
        category: 'admin',
        badge: 'Administrative',
        badgeClass: 'badge-admin',
        date: 'Aug 14, 2026',
        body: 'All registered students must complete the anonymous course teacher evaluation form on the university academic portal before downloading exam admit cards.',
        pdfUrl: '#'
    },
    {
        id: 'not-4',
        title: 'Winter Crop Research Grant Application for Postgraduate Students',
        category: 'admin',
        badge: 'Research / Grant',
        badgeClass: 'badge-admin',
        date: 'Aug 10, 2026',
        body: 'BAU Research System (BAURES) invites research project proposals from MS and PhD candidates working in drought-resistant crop breeding.',
        pdfUrl: '#'
    }
];

function initNotices() {
    const container = document.getElementById('notices-grid-container');
    const catButtons = document.querySelectorAll('.notice-category-tabs .pill-btn');

    function render(list) {
        if (!container) return;
        container.innerHTML = list.map(n => `
            <div class="notice-card">
                <div>
                    <div class="notice-badge-date">
                        <span class="notice-badge ${n.badgeClass}">${n.badge}</span>
                        <span class="notice-date"><i class="fa-regular fa-calendar"></i> ${n.date}</span>
                    </div>
                    <h3 class="notice-title">${n.title}</h3>
                    <p class="notice-body">${n.body}</p>
                </div>
                <div class="notice-footer">
                    <button class="btn btn-sm btn-outline-primary read-notice-btn" data-title="${n.title}">
                        <i class="fa-solid fa-file-pdf"></i> Read Circular PDF
                    </button>
                </div>
            </div>
        `).join('');

        container.querySelectorAll('.read-notice-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const title = btn.getAttribute('data-title');
                showToast(`Opening Official BAU Notice: "${title.substring(0, 30)}..."`, 'info');
            });
        });
    }

    catButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            catButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const cat = btn.getAttribute('data-notice-cat');
            if (cat === 'all') {
                render(BAU_NOTICES);
            } else {
                render(BAU_NOTICES.filter(n => n.category === cat));
            }
        });
    });

    render(BAU_NOTICES);
}

/* ==========================================================================
   11. Official BAU 4.00 Scale CGPA Calculator
   ========================================================================== */
const BAU_GRADE_SCALE = {
    'A+': 4.00,
    'A': 3.75,
    'A-': 3.50,
    'B+': 3.25,
    'B': 3.00,
    'B-': 2.75,
    'C+': 2.50,
    'C': 2.25,
    'D': 2.00,
    'F': 0.00
};

let cgpaCourses = [
    { name: 'AGRO-201 Weed Science', credit: 3.0, grade: 'A+' },
    { name: 'SOIL-201 Soil Physics', credit: 3.0, grade: 'A' },
    { name: 'ENTO-201 Entomology', credit: 2.0, grade: 'A-' },
    { name: 'GPB-201 Genetics', credit: 3.0, grade: 'B+' },
    { name: 'AGRO-202 Agronomy Practical', credit: 1.5, grade: 'A+' }
];

function initCgpaCalculator() {
    const modal = document.getElementById('cgpa-modal');
    const openBtn = document.getElementById('open-cgpa-btn');
    const footerLink = document.getElementById('footer-cgpa-link');
    const closeBtn = document.getElementById('close-cgpa-modal');
    const tbody = document.getElementById('cgpa-courses-list');
    const addRowBtn = document.getElementById('add-course-row-btn');
    const resetBtn = document.getElementById('reset-cgpa-btn');

    const totalCredEl = document.getElementById('calc-total-credits');
    const totalGPEl = document.getElementById('calc-total-gp');
    const finalGpaEl = document.getElementById('calc-final-gpa');

    function openModal() {
        if (modal) modal.classList.add('show');
        renderCgpaRows();
    }

    function closeModal() {
        if (modal) modal.classList.remove('show');
    }

    if (openBtn) openBtn.addEventListener('click', openModal);
    if (footerLink) footerLink.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    function renderCgpaRows() {
        if (!tbody) return;
        tbody.innerHTML = cgpaCourses.map((c, idx) => `
            <tr>
                <td>
                    <input type="text" class="form-control form-control-sm cgpa-name-inp" data-idx="${idx}" value="${c.name}" placeholder="Course Name/Code">
                </td>
                <td>
                    <input type="number" step="0.5" min="0.5" max="6.0" class="form-control form-control-sm cgpa-credit-inp" data-idx="${idx}" value="${c.credit}">
                </td>
                <td>
                    <select class="form-control form-control-sm cgpa-grade-inp" data-idx="${idx}">
                        ${Object.keys(BAU_GRADE_SCALE).map(g => `<option value="${g}" ${g === c.grade ? 'selected' : ''}>${g} (${BAU_GRADE_SCALE[g].toFixed(2)})</option>`).join('')}
                    </select>
                </td>
                <td style="text-align: center;">
                    <button class="btn btn-sm btn-outline-danger remove-cgpa-row-btn" data-idx="${idx}" title="Remove Course">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </td>
            </tr>
        `).join('');

        // Attach change listeners
        tbody.querySelectorAll('.cgpa-name-inp').forEach(inp => {
            inp.addEventListener('input', (e) => {
                const idx = e.target.getAttribute('data-idx');
                cgpaCourses[idx].name = e.target.value;
            });
        });

        tbody.querySelectorAll('.cgpa-credit-inp').forEach(inp => {
            inp.addEventListener('input', (e) => {
                const idx = e.target.getAttribute('data-idx');
                cgpaCourses[idx].credit = parseFloat(e.target.value) || 0;
                calculateGPA();
            });
        });

        tbody.querySelectorAll('.cgpa-grade-inp').forEach(sel => {
            sel.addEventListener('change', (e) => {
                const idx = e.target.getAttribute('data-idx');
                cgpaCourses[idx].grade = e.target.value;
                calculateGPA();
            });
        });

        tbody.querySelectorAll('.remove-cgpa-row-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(btn.getAttribute('data-idx'));
                if (cgpaCourses.length <= 1) {
                    showToast('Must keep at least 1 course row.', 'error');
                    return;
                }
                cgpaCourses.splice(idx, 1);
                renderCgpaRows();
            });
        });

        calculateGPA();
    }

    function calculateGPA() {
        let totalCredits = 0;
        let totalWeightedPoints = 0;

        cgpaCourses.forEach(c => {
            const cred = parseFloat(c.credit) || 0;
            const gp = BAU_GRADE_SCALE[c.grade] || 0;
            totalCredits += cred;
            totalWeightedPoints += (cred * gp);
        });

        const calculatedGpa = totalCredits > 0 ? (totalWeightedPoints / totalCredits).toFixed(2) : '0.00';

        if (totalCredEl) totalCredEl.textContent = totalCredits.toFixed(1);
        if (totalGPEl) totalGPEl.textContent = totalWeightedPoints.toFixed(2);
        if (finalGpaEl) finalGpaEl.textContent = calculatedGpa;
    }

    if (addRowBtn) {
        addRowBtn.addEventListener('click', () => {
            cgpaCourses.push({
                name: `Course #${cgpaCourses.length + 1}`,
                credit: 3.0,
                grade: 'A'
            });
            renderCgpaRows();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener('click', () => {
            cgpaCourses = [
                { name: 'Course 1', credit: 3.0, grade: 'A+' },
                { name: 'Course 2', credit: 3.0, grade: 'A' }
            ];
            renderCgpaRows();
            showToast('CGPA calculator reset.', 'info');
        });
    }
}

/* ==========================================================================
   12. Mobile Drawer Navigation
   ========================================================================== */
function initMobileNav() {
    const menuBtn = document.getElementById('mobile-menu-btn');
    const drawer = document.getElementById('mobile-drawer');
    const closeBtn = document.getElementById('close-drawer-btn');
    const drawerLinks = document.querySelectorAll('.drawer-link');

    if (menuBtn && drawer) {
        menuBtn.addEventListener('click', () => drawer.classList.add('open'));
    }

    if (closeBtn && drawer) {
        closeBtn.addEventListener('click', () => drawer.classList.remove('open'));
    }

    drawerLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (drawer) drawer.classList.remove('open');
        });
    });
}

/* ==========================================================================
   13. Global Toast Notifications
   ========================================================================== */
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let icon = 'fa-info-circle';
    if (type === 'success') icon = 'fa-circle-check text-success';
    if (type === 'error') icon = 'fa-circle-xmark text-danger';

    toast.innerHTML = `
        <i class="fa-solid ${icon}"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(20px)';
        setTimeout(() => toast.remove(), 300);
    }, 3500);
}
