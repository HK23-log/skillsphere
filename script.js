/* ==========================================================================
   SkillSphere In-Browser Backend Engine (localStorage)
   ========================================================================== */
const DB_STORAGE_KEY = 'skillsphere_backend_v2';
const STUDENT_SESSION_KEY = 'skillsphere_student_session';
const ADMIN_SESSION_KEY = 'skillsphere_admin_session';

function hashPassword(password) {
  let hash = 2166136261;
  for (let i = 0; i < password.length; i++) {
    hash ^= password.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return 'h_' + (hash >>> 0).toString(16);
}

function getSeedDatabase() {
  return {
    nextIds: { course: 4, student: 2, enrollment: 2, message: 2 },
    admins: [
      {
        id: 1,
        name: 'SkillSphere Admin',
        email: 'admin@skillsphere.edu',
        passwordHash: hashPassword('Admin@123')
      }
    ],
    students: [
      {
        id: 1,
        full_name: 'Aarav Sharma',
        email: 'student@skillsphere.edu',
        passwordHash: hashPassword('Student@123'),
        created_at: new Date().toISOString()
      }
    ],
    courses: [
      {
        id: 1,
        title: 'Web Development Fundamentals',
        description: 'Master HTML5, CSS3, and modern JavaScript to build responsive, production-ready websites from scratch.',
        level: 'Beginner',
        duration: '8 Weeks',
        price: 2499,
        teacher: 'Ananya Verma',
        start_date: '2026-12-15',
        end_date: '2027-02-09',
        mode: 'Live + Recorded • Certificate Included',
        syllabus: 'HTML5 & Semantic Markup, Modern CSS3 & Flexbox/Grid, Mobile-First Responsive Design, JavaScript ES6+ & DOM Manipulation, Final Portfolio Website Project',
        rating: 4.9,
        icon: '🌐',
        is_active: true
      },
      {
        id: 2,
        title: 'Python Programming & Logic',
        description: 'Learn Python syntax, data structures, automation scripts, and real-world problem-solving techniques.',
        level: 'Intermediate',
        duration: '10 Weeks',
        price: 3499,
        teacher: 'Rohan Kulkarni',
        start_date: '2026-12-20',
        end_date: '2027-02-28',
        mode: 'Live Interactive • Certificate Included',
        syllabus: 'Python Basics & Control Flow, Functions & Error Handling, Lists/Tuples/Dictionaries/Sets, File Automation & APIs, Capstone Data Utility Project',
        rating: 4.8,
        icon: '🐍',
        is_active: true
      },
      {
        id: 3,
        title: 'Java & Object-Oriented Design',
        description: 'Build scalable enterprise applications using Java classes, inheritance, collections, and REST APIs.',
        level: 'Advanced',
        duration: '12 Weeks',
        price: 4499,
        teacher: 'Dr. Meera Iyer',
        start_date: '2027-01-05',
        end_date: '2027-03-30',
        mode: 'Live + Mentorship • Certificate Included',
        syllabus: 'Core Java & JVM Internals, Object-Oriented Architecture & Interfaces, Collections Framework & Streams, Multithreading & JDBC, Spring Boot REST API Basics',
        rating: 4.7,
        icon: '☕',
        is_active: true
      }
    ],
    enrollments: [
      {
        id: 1,
        user_id: 1,
        course_id: 1,
        amount_paid: 2499,
        payment_method: 'UPI',
        transaction_id: 'TXN-SS-104892',
        created_at: new Date().toISOString()
      }
    ],
    messages: [
      {
        id: 1,
        name: 'Priya Nair',
        email: 'priya@example.com',
        message: 'Do you provide certificates upon completing the Python course?',
        created_at: new Date().toISOString(),
        read: false
      }
    ]
  };
}

const SkillSphereDB = {
  read() {
    try {
      const raw = localStorage.getItem(DB_STORAGE_KEY);
      if (!raw) {
        const seed = getSeedDatabase();
        this.write(seed);
        return seed;
      }
      return JSON.parse(raw);
    } catch {
      const seed = getSeedDatabase();
      this.write(seed);
      return seed;
    }
  },
  write(db) {
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  },
  reset() {
    const seed = getSeedDatabase();
    this.write(seed);
    return seed;
  }
};

/* ==========================================================================
   DOM References & State
   ========================================================================== */
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navMenu');
const courseContainer = document.getElementById('courseContainer');
const enrolledCourses = document.getElementById('enrolledCourses');
const enrolledCountBadge = document.getElementById('enrolledCountBadge');
const heroCourseCount = document.getElementById('heroCourseCount');
const toast = document.getElementById('toast');

const authForm = document.getElementById('authForm');
const authStatus = document.getElementById('authStatus');
const signUpBtn = document.getElementById('signUpBtn');
const signInBtn = document.getElementById('signInBtn');
const signOutBtn = document.getElementById('signOutBtn');

const adminLoginBox = document.getElementById('adminLoginBox');
const adminLoginForm = document.getElementById('adminLoginForm');
const fillDemoAdminBtn = document.getElementById('fillDemoAdminBtn');
const adminDashboard = document.getElementById('adminDashboard');
const adminDisplayName = document.getElementById('adminDisplayName');
const adminSignOutBtn = document.getElementById('adminSignOutBtn');
const resetDemoBtn = document.getElementById('resetDemoBtn');
const adminStatsGrid = document.getElementById('adminStatsGrid');
const adminCourseForm = document.getElementById('adminCourseForm');
const cancelEditCourseBtn = document.getElementById('cancelEditCourseBtn');
const adminCourseList = document.getElementById('adminCourseList');
const adminEnrollmentsBody = document.getElementById('adminEnrollmentsBody');
const adminStudentsBody = document.getElementById('adminStudentsBody');
const adminMessagesList = document.getElementById('adminMessagesList');

// Course Detail Page & Payment Page DOM
const courseDetailPage = document.getElementById('courseDetailPage');
const closeDetailBtn = document.getElementById('closeDetailBtn');
const proceedToPaymentBtn = document.getElementById('proceedToPaymentBtn');
const detailGoDashboardBtn = document.getElementById('detailGoDashboardBtn');

const paymentPage = document.getElementById('paymentPage');
const backToDetailBtn = document.getElementById('backToDetailBtn');
const paymentCheckoutView = document.getElementById('paymentCheckoutView');
const paymentReceiptView = document.getElementById('paymentReceiptView');
const paymentForm = document.getElementById('paymentForm');
const applyCouponBtn = document.getElementById('applyCouponBtn');
const confirmPayBtn = document.getElementById('confirmPayBtn');
const receiptGoDashboardBtn = document.getElementById('receiptGoDashboardBtn');
const receiptBrowseBtn = document.getElementById('receiptBrowseBtn');

let currentStudent = null;
let currentAdmin = null;
let activeLevelFilter = 'All';
let selectedCourseId = null;
let pendingPaymentCourseId = null;
let selectedPaymentMethod = 'UPI';
let appliedDiscountRate = 0;
let toastTimer;

/* ==========================================================================
   Utilities
   ========================================================================== */
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
}

function formatPrice(amount) {
  const num = Number(amount) || 0;
  if (num === 0) return 'Free';
  return '₹' + num.toLocaleString('en-IN');
}

function syncBodyOverlayLock() {
  const anyOpen = !courseDetailPage.hidden || !paymentPage.hidden;
  document.body.classList.toggle('overlay-open', anyOpen);
}

/* ==========================================================================
   Mobile Navigation
   ========================================================================== */
menuToggle.addEventListener('click', () => {
  const isOpen = navMenu.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});

navMenu.querySelectorAll('a').forEach(link => {
  link.addEventListener('click', () => {
    navMenu.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  });
});

/* ==========================================================================
   Courses Rendering & Filtering
   ========================================================================== */
document.querySelectorAll('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    activeLevelFilter = btn.dataset.level;
    loadCourses();
  });
});

function loadCourses() {
  const db = SkillSphereDB.read();
  const activeCourses = db.courses.filter(course => course.is_active);
  heroCourseCount.textContent = String(activeCourses.length);

  const filtered = activeLevelFilter === 'All'
    ? activeCourses
    : activeCourses.filter(c => c.level === activeLevelFilter);

  if (!filtered.length) {
    courseContainer.innerHTML = '<p class="empty-message">No courses match this category right now.</p>';
    return;
  }

  const enrolledIds = new Set(
    currentStudent
      ? db.enrollments.filter(e => e.user_id === currentStudent.id).map(e => e.course_id)
      : []
  );

  courseContainer.innerHTML = filtered.map(course => {
    const isEnrolled = enrolledIds.has(course.id);
    return `
      <article class="course-card">
        <div class="course-card-top">
          <div class="course-icon">${escapeHTML(course.icon || '📘')}</div>
          <span class="course-price-tag">${escapeHTML(formatPrice(course.price))}</span>
        </div>
        <span class="level">${escapeHTML(course.level)}</span>
        <h3>${escapeHTML(course.title)}</h3>
        <p>${escapeHTML(course.description)}</p>
        <div class="course-meta-mini">
          <span>👨‍🏫 ${escapeHTML(course.teacher || 'SkillSphere Faculty')}</span>
          <span>📅 ${escapeHTML(formatDate(course.start_date))} – ${escapeHTML(formatDate(course.end_date))}</span>
        </div>
        <div class="course-info">
          <span>⏱ ${escapeHTML(course.duration)}</span>
          <span>⭐ ${Number(course.rating).toFixed(1)}</span>
        </div>
        <button type="button" class="enroll-btn ${isEnrolled ? 'enrolled' : ''}" data-course-id="${course.id}">
          ${isEnrolled ? 'Enrolled ✓ (View Details)' : 'Enroll Now →'}
        </button>
      </article>
    `;
  }).join('');

  courseContainer.querySelectorAll('.enroll-btn').forEach(button => {
    button.addEventListener('click', () => openCourseDetailPage(Number(button.dataset.courseId)));
  });
}

/* ==========================================================================
   Course Detail Page & Payment Page Flow
   ========================================================================== */
function openCourseDetailPage(courseId) {
  const db = SkillSphereDB.read();
  const course = db.courses.find(c => c.id === courseId);
  if (!course) return showToast('Course not found.');

  selectedCourseId = course.id;
  const isEnrolled = currentStudent
    ? db.enrollments.some(e => e.user_id === currentStudent.id && e.course_id === course.id)
    : false;

  document.getElementById('detailIcon').textContent = course.icon || '📘';
  document.getElementById('detailLevel').textContent = course.level;
  document.getElementById('detailRating').textContent = `⭐ ${Number(course.rating).toFixed(1)}`;
  document.getElementById('detailCourseTitle').textContent = course.title;
  document.getElementById('detailDescription').textContent = course.description;
  document.getElementById('detailDuration').textContent = course.duration;
  document.getElementById('detailTeacher').textContent = course.teacher || 'SkillSphere Faculty';
  document.getElementById('detailStartDate').textContent = formatDate(course.start_date);
  document.getElementById('detailEndDate').textContent = formatDate(course.end_date);
  document.getElementById('detailMode').textContent = course.mode || 'Live + Recorded • Certificate Included';

  document.getElementById('detailPrice').textContent = formatPrice(course.price);
  document.getElementById('summaryStartDate').textContent = formatDate(course.start_date);
  document.getElementById('summaryEndDate').textContent = formatDate(course.end_date);
  document.getElementById('summaryTeacher').textContent = course.teacher || 'SkillSphere Faculty';

  const syllabusTopics = String(course.syllabus || 'Core Concepts, Guided Projects, Final Assessment')
    .split(',')
    .map(t => t.trim())
    .filter(Boolean);
  document.getElementById('detailSyllabusList').innerHTML = syllabusTopics
    .map((topic, i) => `<li><strong>Module ${i + 1}:</strong> ${escapeHTML(topic)}</li>`)
    .join('');

  proceedToPaymentBtn.hidden = isEnrolled;
  detailGoDashboardBtn.hidden = !isEnrolled;

  paymentPage.hidden = true;
  courseDetailPage.hidden = false;
  courseDetailPage.scrollTop = 0;
  syncBodyOverlayLock();
}

function closeAllOverlays() {
  courseDetailPage.hidden = true;
  paymentPage.hidden = true;
  syncBodyOverlayLock();
}

closeDetailBtn.addEventListener('click', closeAllOverlays);

detailGoDashboardBtn.addEventListener('click', () => {
  closeAllOverlays();
  document.getElementById('dashboard').scrollIntoView({ behavior: 'smooth' });
});

proceedToPaymentBtn.addEventListener('click', () => {
  if (!selectedCourseId) return;
  if (!currentStudent) {
    pendingPaymentCourseId = selectedCourseId;
    closeAllOverlays();
    document.getElementById('account').scrollIntoView({ behavior: 'smooth' });
    showToast('Please sign in or create a student account to proceed to payment.');
    return;
  }
  openPaymentPage(selectedCourseId);
});

function openPaymentPage(courseId) {
  const db = SkillSphereDB.read();
  const course = db.courses.find(c => c.id === courseId);
  if (!course) return showToast('Course not found.');

  selectedCourseId = course.id;
  appliedDiscountRate = 0;
  document.getElementById('couponInput').value = '';
  document.getElementById('couponFeedback').textContent = '';

  // Reset to checkout view
  paymentCheckoutView.hidden = false;
  paymentReceiptView.hidden = true;
  document.getElementById('paymentStepLabel').className = 'step active';
  document.getElementById('confirmStepLabel').className = 'step';

  document.getElementById('payStudentName').textContent = currentStudent.full_name;
  document.getElementById('payStudentEmail').textContent = currentStudent.email;

  document.getElementById('payCourseIcon').textContent = course.icon || '📘';
  document.getElementById('payCourseTitle').textContent = course.title;
  document.getElementById('payCourseMeta').textContent = `${course.duration} • Instructor: ${course.teacher}`;
  document.getElementById('payCourseDates').textContent = `${formatDate(course.start_date)} – ${formatDate(course.end_date)}`;

  updatePaymentSummaryNumbers(course.price);

  courseDetailPage.hidden = true;
  paymentPage.hidden = false;
  paymentPage.scrollTop = 0;
  syncBodyOverlayLock();
}

function updatePaymentSummaryNumbers(basePrice) {
  const base = Number(basePrice) || 0;
  const discount = Math.round(base * appliedDiscountRate);
  const total = Math.max(0, base - discount);

  document.getElementById('payBasePrice').textContent = formatPrice(base);
  const discountRow = document.getElementById('payDiscountRow');
  if (discount > 0) {
    discountRow.hidden = false;
    document.getElementById('payDiscountAmount').textContent = '-' + formatPrice(discount);
  } else {
    discountRow.hidden = true;
  }

  document.getElementById('payTotalAmount').textContent = formatPrice(total);
  confirmPayBtn.textContent = total === 0
    ? 'Complete Free Enrollment →'
    : `Pay ${formatPrice(total)} & Enroll Now →`;
  return total;
}

backToDetailBtn.addEventListener('click', () => {
  if (selectedCourseId) {
    openCourseDetailPage(selectedCourseId);
  } else {
    closeAllOverlays();
  }
});

// Payment method switching
document.querySelectorAll('.pay-method-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.pay-method-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedPaymentMethod = btn.dataset.method;

    document.getElementById('payFieldsUPI').hidden = selectedPaymentMethod !== 'UPI';
    document.getElementById('payFieldsCard').hidden = selectedPaymentMethod !== 'Card';
    document.getElementById('payFieldsNetBanking').hidden = selectedPaymentMethod !== 'NetBanking';
  });
});

// Card input formatting helpers
document.getElementById('cardNumberInput').addEventListener('input', e => {
  const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
  e.target.value = digits.replace(/(.{4})/g, '$1 ').trim();
});

document.getElementById('cardExpiryInput').addEventListener('input', e => {
  const digits = e.target.value.replace(/\D/g, '').slice(0, 4);
  e.target.value = digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
});

// Coupon code
applyCouponBtn.addEventListener('click', () => {
  const code = document.getElementById('couponInput').value.trim().toUpperCase();
  const feedback = document.getElementById('couponFeedback');
  const db = SkillSphereDB.read();
  const course = db.courses.find(c => c.id === selectedCourseId);
  if (!course) return;

  if (code === 'SKILL10') {
    appliedDiscountRate = 0.1;
    feedback.textContent = 'Coupon SKILL10 applied! 10% discount unlocked.';
    feedback.style.color = '#16794c';
  } else {
    appliedDiscountRate = 0;
    feedback.textContent = 'Invalid promo code. Try SKILL10 for 10% off.';
    feedback.style.color = '#d63636';
  }
  updatePaymentSummaryNumbers(course.price);
});

// Process Payment & Complete Enrollment
paymentForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!currentStudent || !selectedCourseId) return;

  const db = SkillSphereDB.read();
  const course = db.courses.find(c => c.id === selectedCourseId);
  if (!course) return showToast('Course no longer available.');

  if (db.enrollments.some(e => e.user_id === currentStudent.id && e.course_id === course.id)) {
    return showToast('You are already enrolled in this course.');
  }

  const payableAmount = updatePaymentSummaryNumbers(course.price);

  // Validate selected payment method if payable > 0
  let methodDetail = 'Free Enrollment';
  if (payableAmount > 0) {
    if (selectedPaymentMethod === 'UPI') {
      const upi = document.getElementById('upiIdInput').value.trim();
      if (!upi || !upi.includes('@')) {
        return showToast('Please enter a valid UPI ID (e.g. name@okicici).');
      }
      methodDetail = `UPI (${upi})`;
    } else if (selectedPaymentMethod === 'Card') {
      const cardName = document.getElementById('cardNameInput').value.trim();
      const cardDigits = document.getElementById('cardNumberInput').value.replace(/\s+/g, '');
      const expiry = document.getElementById('cardExpiryInput').value.trim();
      const cvv = document.getElementById('cardCvvInput').value.trim();
      if (!cardName || cardDigits.length < 16 || !/^\d{2}\/\d{2}$/.test(expiry) || cvv.length < 3) {
        return showToast('Please enter complete Card Name, 16-digit Number, Expiry (MM/YY), and CVV.');
      }
      methodDetail = `Card (•••• ${cardDigits.slice(-4)})`;
    } else if (selectedPaymentMethod === 'NetBanking') {
      const bank = document.getElementById('netBankSelect').value;
      if (!bank) {
        return showToast('Please select your bank for Net Banking.');
      }
      methodDetail = `Net Banking (${bank})`;
    }
  }

  confirmPayBtn.disabled = true;
  confirmPayBtn.textContent = 'Processing Payment...';

  setTimeout(() => {
    const freshDb = SkillSphereDB.read();
    const txnId = 'TXN-SS-' + Math.floor(100000 + Math.random() * 900000);

    freshDb.enrollments.push({
      id: freshDb.nextIds.enrollment++,
      user_id: currentStudent.id,
      course_id: course.id,
      amount_paid: payableAmount,
      payment_method: methodDetail,
      transaction_id: txnId,
      created_at: new Date().toISOString()
    });
    SkillSphereDB.write(freshDb);

    // Show Receipt
    paymentForm.reset();
    confirmPayBtn.disabled = false;
    paymentCheckoutView.hidden = true;
    paymentReceiptView.hidden = false;
    document.getElementById('paymentStepLabel').className = 'step done';
    document.getElementById('confirmStepLabel').className = 'step active';

    document.getElementById('receiptTxnId').textContent = txnId;
    document.getElementById('receiptCourse').textContent = course.title;
    document.getElementById('receiptTeacher').textContent = course.teacher;
    document.getElementById('receiptDuration').textContent = course.duration;
    document.getElementById('receiptDates').textContent = `${formatDate(course.start_date)} – ${formatDate(course.end_date)}`;
    document.getElementById('receiptMethod').textContent = methodDetail;
    document.getElementById('receiptAmount').textContent = formatPrice(payableAmount);

    loadEnrollments();
    loadCourses();
    if (currentAdmin) renderAdminDashboard();
    showToast('Payment successful! You are enrolled.');
  }, 700);
});

receiptGoDashboardBtn.addEventListener('click', () => {
  closeAllOverlays();
  document.getElementById('dashboard').scrollIntoView({ behavior: 'smooth' });
});

receiptBrowseBtn.addEventListener('click', () => {
  closeAllOverlays();
  document.getElementById('courses').scrollIntoView({ behavior: 'smooth' });
});

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && (!courseDetailPage.hidden || !paymentPage.hidden)) {
    closeAllOverlays();
  }
});

/* ==========================================================================
   Student Authentication & Dashboard
   ========================================================================== */
function restoreStudentSession() {
  const savedId = Number(localStorage.getItem(STUDENT_SESSION_KEY));
  if (!savedId) {
    updateStudentUI(null);
    return;
  }
  const db = SkillSphereDB.read();
  const student = db.students.find(s => s.id === savedId) || null;
  updateStudentUI(student);
}

function updateStudentUI(student) {
  currentStudent = student;
  if (student) {
    localStorage.setItem(STUDENT_SESSION_KEY, String(student.id));
    authStatus.textContent = `Signed in as ${student.full_name} (${student.email})`;
    signUpBtn.hidden = true;
    signInBtn.hidden = true;
    signOutBtn.hidden = false;
    document.getElementById('authName').hidden = true;
    document.getElementById('authEmail').hidden = true;
    document.getElementById('authPassword').hidden = true;
    document.getElementById('contactName').value ||= student.full_name;
    document.getElementById('contactEmail').value ||= student.email;
    loadEnrollments();
  } else {
    localStorage.removeItem(STUDENT_SESSION_KEY);
    authStatus.textContent = 'You are not signed in. Sign in to enroll and view your courses.';
    signUpBtn.hidden = false;
    signInBtn.hidden = false;
    signOutBtn.hidden = true;
    document.getElementById('authName').hidden = false;
    document.getElementById('authEmail').hidden = false;
    document.getElementById('authPassword').hidden = false;
    enrolledCountBadge.textContent = '0 Enrolled';
    enrolledCourses.innerHTML = '<p class="empty-message">Sign in to view your enrolled courses.</p>';
  }
  loadCourses();
}

function continuePendingPaymentIfAny() {
  if (pendingPaymentCourseId && currentStudent) {
    const courseId = pendingPaymentCourseId;
    pendingPaymentCourseId = null;
    openPaymentPage(courseId);
  }
}

authForm.addEventListener('submit', event => {
  event.preventDefault();
  const email = document.getElementById('authEmail').value.trim().toLowerCase();
  const password = document.getElementById('authPassword').value;
  const db = SkillSphereDB.read();

  const student = db.students.find(
    s => s.email.toLowerCase() === email && s.passwordHash === hashPassword(password)
  );

  if (!student) {
    return showToast('Invalid student email or password.');
  }

  authForm.reset();
  updateStudentUI(student);
  showToast(`Welcome back, ${student.full_name}!`);
  continuePendingPaymentIfAny();
});

signUpBtn.addEventListener('click', () => {
  const fullName = document.getElementById('authName').value.trim();
  const email = document.getElementById('authEmail').value.trim().toLowerCase();
  const password = document.getElementById('authPassword').value;

  if (!fullName) return showToast('Enter your full name to create an account.');
  if (!email || !email.includes('@')) return showToast('Enter a valid email address.');
  if (password.length < 6) return showToast('Password must be at least 6 characters.');

  const db = SkillSphereDB.read();
  if (db.students.some(s => s.email.toLowerCase() === email)) {
    return showToast('A student account with this email already exists.');
  }
  if (db.admins.some(a => a.email.toLowerCase() === email)) {
    return showToast('This email belongs to an administrator account.');
  }

  const newStudent = {
    id: db.nextIds.student++,
    full_name: fullName,
    email,
    passwordHash: hashPassword(password),
    created_at: new Date().toISOString()
  };

  db.students.push(newStudent);
  SkillSphereDB.write(db);
  authForm.reset();
  updateStudentUI(newStudent);
  if (currentAdmin) renderAdminDashboard();
  showToast('Student account created successfully!');
  continuePendingPaymentIfAny();
});

signOutBtn.addEventListener('click', () => {
  pendingPaymentCourseId = null;
  updateStudentUI(null);
  showToast('You have signed out.');
});

function loadEnrollments() {
  if (!currentStudent) return;
  const db = SkillSphereDB.read();
  const rows = db.enrollments
    .filter(e => e.user_id === currentStudent.id)
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .map(e => ({
      ...e,
      course: db.courses.find(c => c.id === e.course_id)
    }))
    .filter(row => row.course);

  enrolledCountBadge.textContent = `${rows.length} Enrolled`;

  if (!rows.length) {
    enrolledCourses.innerHTML = '<p class="empty-message">You have not enrolled in any courses yet.</p>';
    return;
  }

  enrolledCourses.innerHTML = rows.map(row => `
    <div class="enrolled-item">
      <div>
        <strong>${escapeHTML(row.course.icon || '📘')} ${escapeHTML(row.course.title)}</strong>
        <p>👨‍🏫 ${escapeHTML(row.course.teacher)} • ⏱ ${escapeHTML(row.course.duration)}</p>
        <p>📅 ${escapeHTML(formatDate(row.course.start_date))} – ${escapeHTML(formatDate(row.course.end_date))}</p>
        <p>💳 Paid ${escapeHTML(formatPrice(row.amount_paid ?? row.course.price))} • ${escapeHTML(row.payment_method || 'UPI')} • ${escapeHTML(row.transaction_id || 'TXN-VERIFIED')}</p>
      </div>
      <div class="enrolled-actions">
        <button type="button" class="secondary-btn small-btn" data-view-course="${row.course.id}">Details</button>
        <button type="button" class="remove-btn" data-enrollment-id="${row.id}">Remove</button>
      </div>
    </div>
  `).join('');

  enrolledCourses.querySelectorAll('[data-view-course]').forEach(button => {
    button.addEventListener('click', () => openCourseDetailPage(Number(button.dataset.viewCourse)));
  });

  enrolledCourses.querySelectorAll('[data-enrollment-id]').forEach(button => {
    button.addEventListener('click', () => removeEnrollment(Number(button.dataset.enrollmentId)));
  });
}

function removeEnrollment(enrollmentId) {
  const db = SkillSphereDB.read();
  db.enrollments = db.enrollments.filter(
    e => !(e.id === enrollmentId && e.user_id === currentStudent.id)
  );
  SkillSphereDB.write(db);
  loadEnrollments();
  loadCourses();
  if (currentAdmin) renderAdminDashboard();
  showToast('Enrollment removed.');
}

/* ==========================================================================
   Contact Form
   ========================================================================== */
document.getElementById('contactForm').addEventListener('submit', event => {
  event.preventDefault();
  const name = document.getElementById('contactName').value.trim();
  const email = document.getElementById('contactEmail').value.trim();
  const message = document.getElementById('contactMessage').value.trim();

  if (!name || !email || !message) {
    return showToast('Please complete all contact fields.');
  }

  const db = SkillSphereDB.read();
  db.messages.unshift({
    id: db.nextIds.message++,
    name,
    email,
    message,
    created_at: new Date().toISOString(),
    read: false
  });
  SkillSphereDB.write(db);

  event.target.reset();
  if (currentAdmin) renderAdminDashboard();
  showToast('Thank you! Your message has been sent to the Admin Console.');
});

/* ==========================================================================
   Separate Admin Authentication & Backend Console
   ========================================================================== */
function restoreAdminSession() {
  const savedAdminId = Number(localStorage.getItem(ADMIN_SESSION_KEY));
  if (!savedAdminId) {
    updateAdminUI(null);
    return;
  }
  const db = SkillSphereDB.read();
  const admin = db.admins.find(a => a.id === savedAdminId) || null;
  updateAdminUI(admin);
}

function updateAdminUI(admin) {
  currentAdmin = admin;
  if (admin) {
    localStorage.setItem(ADMIN_SESSION_KEY, String(admin.id));
    adminLoginBox.hidden = true;
    adminDashboard.hidden = false;
    adminDisplayName.textContent = admin.name;
    renderAdminDashboard();
  } else {
    localStorage.removeItem(ADMIN_SESSION_KEY);
    adminLoginBox.hidden = false;
    adminDashboard.hidden = true;
  }
}

fillDemoAdminBtn.addEventListener('click', () => {
  document.getElementById('adminEmail').value = 'admin@skillsphere.edu';
  document.getElementById('adminPassword').value = 'Admin@123';
});

adminLoginForm.addEventListener('submit', event => {
  event.preventDefault();
  const email = document.getElementById('adminEmail').value.trim().toLowerCase();
  const password = document.getElementById('adminPassword').value;
  const db = SkillSphereDB.read();

  const admin = db.admins.find(
    a => a.email.toLowerCase() === email && a.passwordHash === hashPassword(password)
  );

  if (!admin) {
    return showToast('Invalid Administrator credentials.');
  }

  adminLoginForm.reset();
  updateAdminUI(admin);
  showToast('Administrator signed in.');
});

adminSignOutBtn.addEventListener('click', () => {
  updateAdminUI(null);
  showToast('Administrator signed out.');
});

resetDemoBtn.addEventListener('click', () => {
  SkillSphereDB.reset();
  restoreStudentSession();
  renderAdminDashboard();
  loadCourses();
  showToast('Demo backend data restored.');
});

// Admin Tabs
document.querySelectorAll('.admin-tab').forEach(tabBtn => {
  tabBtn.addEventListener('click', () => {
    document.querySelectorAll('.admin-tab').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    tabBtn.classList.add('active');
    tabBtn.setAttribute('aria-selected', 'true');

    const target = tabBtn.dataset.tab;
    document.querySelectorAll('.admin-panel').forEach(panel => {
      panel.hidden = panel.id !== `tab-${target}`;
    });
  });
});

function renderAdminDashboard() {
  if (!currentAdmin) return;
  const db = SkillSphereDB.read();

  const activeCount = db.courses.filter(c => c.is_active).length;
  const totalRevenue = db.enrollments.reduce((sum, e) => sum + (Number(e.amount_paid) || 0), 0);

  adminStatsGrid.innerHTML = `
    <div class="admin-stat-card"><span>Courses (${activeCount} Active)</span><strong>${db.courses.length}</strong></div>
    <div class="admin-stat-card"><span>Registered Students</span><strong>${db.students.length}</strong></div>
    <div class="admin-stat-card"><span>Total Enrollments</span><strong>${db.enrollments.length}</strong></div>
    <div class="admin-stat-card"><span>Total Revenue</span><strong>${escapeHTML(formatPrice(totalRevenue))}</strong></div>
  `;

  adminCourseList.innerHTML = db.courses.length
    ? db.courses.map(course => `
        <div class="admin-row-card">
          <div class="admin-row-info">
            <strong>
              ${escapeHTML(course.icon || '📘')} ${escapeHTML(course.title)}
              <span class="status-tag ${course.is_active ? 'active' : 'inactive'}">
                ${course.is_active ? 'Active' : 'Hidden'}
              </span>
            </strong>
            <p>${escapeHTML(formatPrice(course.price))} • ${escapeHTML(course.level)} • ${escapeHTML(course.duration)}</p>
            <p>👨‍🏫 ${escapeHTML(course.teacher)} • 📅 ${escapeHTML(formatDate(course.start_date))} – ${escapeHTML(formatDate(course.end_date))}</p>
          </div>
          <div class="admin-row-actions">
            <button type="button" class="secondary-btn small-btn" data-edit-course="${course.id}">Edit</button>
            <button type="button" class="secondary-btn small-btn" data-toggle-course="${course.id}">
              ${course.is_active ? 'Hide' : 'Publish'}
            </button>
            <button type="button" class="danger-btn small-btn" data-delete-course="${course.id}">Delete</button>
          </div>
        </div>
      `).join('')
    : '<p class="empty-message">No courses available.</p>';

  adminCourseList.querySelectorAll('[data-edit-course]').forEach(btn => {
    btn.addEventListener('click', () => startEditCourse(Number(btn.dataset.editCourse)));
  });
  adminCourseList.querySelectorAll('[data-toggle-course]').forEach(btn => {
    btn.addEventListener('click', () => toggleCourseActive(Number(btn.dataset.toggleCourse)));
  });
  adminCourseList.querySelectorAll('[data-delete-course]').forEach(btn => {
    btn.addEventListener('click', () => deleteCourse(Number(btn.dataset.deleteCourse)));
  });

  adminEnrollmentsBody.innerHTML = db.enrollments.length
    ? db.enrollments.map(enr => {
        const student = db.students.find(s => s.id === enr.user_id);
        const course = db.courses.find(c => c.id === enr.course_id);
        return `
          <tr>
            <td>${escapeHTML(student ? student.full_name : 'Deleted Student')}<br><small style="color:#777;">${escapeHTML(student ? student.email : '-')}</small></td>
            <td>${escapeHTML(course ? course.title : 'Deleted Course')}</td>
            <td><strong>${escapeHTML(formatPrice(enr.amount_paid ?? 0))}</strong></td>
            <td>${escapeHTML(enr.payment_method || 'UPI')}<br><small style="color:#777;">${escapeHTML(enr.transaction_id || '-')}</small></td>
            <td>${formatDate(enr.created_at)}</td>
            <td>
              <button type="button" class="danger-btn small-btn" data-admin-unenroll="${enr.id}">Remove</button>
            </td>
          </tr>
        `;
      }).join('')
    : '<tr><td colspan="6" class="empty-message">No enrollments yet.</td></tr>';

  adminEnrollmentsBody.querySelectorAll('[data-admin-unenroll]').forEach(btn => {
    btn.addEventListener('click', () => adminRemoveEnrollment(Number(btn.dataset.adminUnenroll)));
  });

  adminStudentsBody.innerHTML = db.students.length
    ? db.students.map(student => {
        const count = db.enrollments.filter(e => e.user_id === student.id).length;
        return `
          <tr>
            <td>${escapeHTML(student.full_name)}</td>
            <td>${escapeHTML(student.email)}</td>
            <td>${formatDate(student.created_at)}</td>
            <td>${count}</td>
          </tr>
        `;
      }).join('')
    : '<tr><td colspan="4" class="empty-message">No registered students yet.</td></tr>';

  adminMessagesList.innerHTML = db.messages.length
    ? db.messages.map(msg => `
        <div class="admin-row-card">
          <div class="admin-row-info">
            <strong>
              ${escapeHTML(msg.name)} (${escapeHTML(msg.email)})
              <span class="status-tag ${msg.read ? 'inactive' : 'active'}">${msg.read ? 'Read' : 'New'}</span>
            </strong>
            <p>${formatDate(msg.created_at)}</p>
            <p style="color:#20213a; margin-top:8px;">${escapeHTML(msg.message)}</p>
          </div>
          <div class="admin-row-actions">
            ${!msg.read ? `<button type="button" class="secondary-btn small-btn" data-read-msg="${msg.id}">Mark Read</button>` : ''}
            <button type="button" class="danger-btn small-btn" data-delete-msg="${msg.id}">Delete</button>
          </div>
        </div>
      `).join('')
    : '<p class="empty-message">No contact messages yet.</p>';

  adminMessagesList.querySelectorAll('[data-read-msg]').forEach(btn => {
    btn.addEventListener('click', () => markMessageRead(Number(btn.dataset.readMsg)));
  });
  adminMessagesList.querySelectorAll('[data-delete-msg]').forEach(btn => {
    btn.addEventListener('click', () => deleteMessage(Number(btn.dataset.deleteMsg)));
  });
}

adminCourseForm.addEventListener('submit', event => {
  event.preventDefault();
  if (!currentAdmin) return;

  const editId = Number(document.getElementById('courseEditId').value);
  const title = document.getElementById('courseTitle').value.trim();
  const level = document.getElementById('courseLevel').value;
  const duration = document.getElementById('courseDuration').value.trim();
  const price = Math.max(0, Number(document.getElementById('coursePrice').value) || 0);
  const teacher = document.getElementById('courseTeacher').value.trim();
  const start_date = document.getElementById('courseStartDate').value;
  const end_date = document.getElementById('courseEndDate').value;
  const rating = Math.min(5, Math.max(1, Number(document.getElementById('courseRating').value) || 4.8));
  const icon = document.getElementById('courseIcon').value;
  const mode = document.getElementById('courseMode').value.trim();
  const description = document.getElementById('courseDescription').value.trim();
  const syllabus = document.getElementById('courseSyllabus').value.trim();
  const is_active = document.getElementById('courseActive').checked;

  if (!title || !duration || !teacher || !start_date || !end_date || !description || !syllabus) {
    return showToast('Please complete all course fields.');
  }

  if (new Date(end_date) < new Date(start_date)) {
    return showToast('End Date cannot be earlier than Start Date.');
  }

  const db = SkillSphereDB.read();
  const payload = {
    title, level, duration, price, teacher, start_date, end_date,
    rating, icon, mode, description, syllabus, is_active
  };

  if (editId) {
    const idx = db.courses.findIndex(c => c.id === editId);
    if (idx !== -1) {
      db.courses[idx] = { ...db.courses[idx], ...payload };
      showToast('Course updated.');
    }
  } else {
    db.courses.push({ id: db.nextIds.course++, ...payload });
    showToast('New course added.');
  }

  SkillSphereDB.write(db);
  resetCourseForm();
  loadCourses();
  loadEnrollments();
  renderAdminDashboard();
});

function startEditCourse(courseId) {
  const db = SkillSphereDB.read();
  const course = db.courses.find(c => c.id === courseId);
  if (!course) return;

  document.getElementById('courseEditId').value = String(course.id);
  document.getElementById('courseTitle').value = course.title;
  document.getElementById('courseLevel').value = course.level;
  document.getElementById('courseDuration').value = course.duration;
  document.getElementById('coursePrice').value = String(course.price ?? 0);
  document.getElementById('courseTeacher').value = course.teacher || '';
  document.getElementById('courseStartDate').value = course.start_date || '';
  document.getElementById('courseEndDate').value = course.end_date || '';
  document.getElementById('courseRating').value = String(course.rating);
  document.getElementById('courseIcon').value = course.icon || '🌐';
  document.getElementById('courseMode').value = course.mode || 'Live + Recorded • Certificate Included';
  document.getElementById('courseDescription').value = course.description;
  document.getElementById('courseSyllabus').value = course.syllabus || '';
  document.getElementById('courseActive').checked = course.is_active;

  document.getElementById('courseFormTitle').textContent = 'Edit Course';
  document.getElementById('saveCourseBtn').textContent = 'Update Course';
  cancelEditCourseBtn.hidden = false;
  adminCourseForm.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function resetCourseForm() {
  adminCourseForm.reset();
  document.getElementById('courseEditId').value = '';
  document.getElementById('courseRating').value = '4.8';
  document.getElementById('courseMode').value = 'Live + Recorded • Certificate Included';
  document.getElementById('courseActive').checked = true;
  document.getElementById('courseFormTitle').textContent = 'Add New Course';
  document.getElementById('saveCourseBtn').textContent = 'Add Course';
  cancelEditCourseBtn.hidden = true;
}

cancelEditCourseBtn.addEventListener('click', resetCourseForm);

function toggleCourseActive(courseId) {
  const db = SkillSphereDB.read();
  const course = db.courses.find(c => c.id === courseId);
  if (!course) return;
  course.is_active = !course.is_active;
  SkillSphereDB.write(db);
  loadCourses();
  renderAdminDashboard();
  showToast(course.is_active ? 'Course published.' : 'Course hidden from catalog.');
}

function deleteCourse(courseId) {
  const db = SkillSphereDB.read();
  db.courses = db.courses.filter(c => c.id !== courseId);
  db.enrollments = db.enrollments.filter(e => e.course_id !== courseId);
  SkillSphereDB.write(db);
  loadCourses();
  loadEnrollments();
  renderAdminDashboard();
  showToast('Course deleted.');
}

function adminRemoveEnrollment(enrollmentId) {
  const db = SkillSphereDB.read();
  db.enrollments = db.enrollments.filter(e => e.id !== enrollmentId);
  SkillSphereDB.write(db);
  loadEnrollments();
  loadCourses();
  renderAdminDashboard();
  showToast('Student enrollment removed.');
}

function markMessageRead(msgId) {
  const db = SkillSphereDB.read();
  const msg = db.messages.find(m => m.id === msgId);
  if (!msg) return;
  msg.read = true;
  SkillSphereDB.write(db);
  renderAdminDashboard();
}

function deleteMessage(msgId) {
  const db = SkillSphereDB.read();
  db.messages = db.messages.filter(m => m.id !== msgId);
  SkillSphereDB.write(db);
  renderAdminDashboard();
  showToast('Message deleted.');
}

/* ==========================================================================
   Initialize Application
   ========================================================================== */
restoreStudentSession();
restoreAdminSession();
loadCourses();
