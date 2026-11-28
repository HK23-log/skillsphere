const { createClient } = window.supabase;
const supabaseReady = window.SUPABASE_URL && window.SUPABASE_PUBLISHABLE_KEY &&
  !window.SUPABASE_URL.startsWith('YOUR_') && !window.SUPABASE_PUBLISHABLE_KEY.startsWith('YOUR_');
const db = supabaseReady ? createClient(window.SUPABASE_URL, window.SUPABASE_PUBLISHABLE_KEY) : null;

const courseContainer = document.getElementById('courseContainer');
const enrolledCourses = document.getElementById('enrolledCourses');
const toast = document.getElementById('toast');
const authForm = document.getElementById('authForm');
const authStatus = document.getElementById('authStatus');
const signUpBtn = document.getElementById('signUpBtn');
const signOutBtn = document.getElementById('signOutBtn');
let currentUser = null;
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3500);
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function requireBackend() {
  if (db) return true;
  showToast('Add your Supabase URL and publishable key in supabase-config.js first.');
  return false;
}

async function loadCourses() {
  if (!requireBackend()) {
    courseContainer.innerHTML = '<p class="empty-message">Connect Supabase to load courses.</p>';
    return;
  }
  const { data, error } = await db.from('courses').select('id,title,description,level,duration,rating').eq('is_active', true).order('id');
  if (error) {
    console.error(error);
    courseContainer.innerHTML = '<p class="empty-message">Could not load courses. Check your database setup.</p>';
    return;
  }
  if (!data.length) {
    courseContainer.innerHTML = '<p class="empty-message">No courses are available right now.</p>';
    return;
  }
  const icons = ['🌐', '🐍', '☕'];
  courseContainer.innerHTML = data.map((course, index) => `
    <article class="course-card">
      <div class="course-icon">${icons[index % icons.length]}</div>
      <span class="level">${escapeHTML(course.level)}</span>
      <h3>${escapeHTML(course.title)}</h3>
      <p>${escapeHTML(course.description)}</p>
      <div class="course-info"><span>⏱ ${escapeHTML(course.duration)}</span><span>⭐ ${Number(course.rating).toFixed(1)}</span></div>
      <button class="enroll-btn" data-course-id="${course.id}">Enroll Now →</button>
    </article>`).join('');
  courseContainer.querySelectorAll('.enroll-btn').forEach(button => {
    button.addEventListener('click', () => enrollInCourse(Number(button.dataset.courseId)));
  });
}

async function refreshSession() {
  if (!requireBackend()) return;
  const { data, error } = await db.auth.getSession();
  if (error) console.error(error);
  await updateAuthUI(data.session?.user ?? null);
}
async function updateAuthUI(user) {
  currentUser = user;
  if (user) {
    const displayName = user.user_metadata?.full_name || user.email;
    authStatus.textContent = `Signed in as ${displayName}`;
    signUpBtn.hidden = true;
    signOutBtn.hidden = false;
    document.getElementById('contactName').value ||= user.user_metadata?.full_name || '';
    document.getElementById('contactEmail').value ||= user.email || '';
    await loadEnrollments();
  } else {
    authStatus.textContent = 'You are not signed in. Sign in to enroll and view your courses.';
    signUpBtn.hidden = false;
    signOutBtn.hidden = true;
    enrolledCourses.innerHTML = '<p class="empty-message">Sign in to view your enrolled courses.</p>';
  }
}

authForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (!requireBackend()) return;
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error) return showToast(error.message);
  await updateAuthUI(data.user);
  showToast('Welcome back! You are signed in.');
  authForm.reset();
});

signUpBtn.addEventListener('click', async () => {
  if (!requireBackend()) return;
  const fullName = document.getElementById('authName').value.trim();
  const email = document.getElementById('authEmail').value.trim();
  const password = document.getElementById('authPassword').value;
  if (!fullName) return showToast('Enter your full name to create an account.');
  if (!email || password.length < 6) return showToast('Enter a valid email and a password of at least 6 characters.');
  const { data, error } = await db.auth.signUp({
    email, password, options: { data: { full_name: fullName } }
  });
  if (error) return showToast(error.message);
  if (data.session) {
    await updateAuthUI(data.user);
    showToast('Account created successfully!');
  } else {
    showToast('Account created. Check your email to confirm, then sign in.');
  }
});

signOutBtn.addEventListener('click', async () => {
  if (!requireBackend()) return;
  const { error } = await db.auth.signOut();
  if (error) return showToast(error.message);
  await updateAuthUI(null);
  showToast('You have signed out.');
});

async function enrollInCourse(courseId) {
  if (!requireBackend()) return;
  if (!currentUser) {
    showToast('Please sign in before enrolling in a course.');
    document.getElementById('account').scrollIntoView({ behavior: 'smooth' });
    return;
  }
  const { error } = await db.from('enrollments').insert({ user_id: currentUser.id, course_id: courseId });
  if (error) {
    if (error.code === '23505') return showToast('You are already enrolled in this course.');
    console.error(error);
    return showToast(error.message);
  }
  await loadEnrollments();
  showToast('Successfully enrolled!');
}

async function loadEnrollments() {
  if (!currentUser) return;
  const { data, error } = await db.from('enrollments')
    .select('id, created_at, courses(id,title,description,duration)')
    .eq('user_id', currentUser.id).order('created_at', { ascending: false });
  if (error) {
    console.error(error);
    enrolledCourses.innerHTML = '<p class="empty-message">Could not load enrollments.</p>';
    return;
  }
  if (!data.length) {
    enrolledCourses.innerHTML = '<p class="empty-message">You have not enrolled in any courses yet.</p>';
    return;
  }
  enrolledCourses.innerHTML = data.map(row => `
    <div class="enrolled-item"><div><strong>${escapeHTML(row.courses.title)}</strong><p>${escapeHTML(row.courses.duration)}</p></div>
    <button type="button" data-enrollment-id="${row.id}">Remove</button></div>`).join('');
  enrolledCourses.querySelectorAll('[data-enrollment-id]').forEach(button => {
    button.addEventListener('click', () => removeEnrollment(Number(button.dataset.enrollmentId)));
  });
}

async function removeEnrollment(enrollmentId) {
  const { error } = await db.from('enrollments').delete().eq('id', enrollmentId).eq('user_id', currentUser.id);
  if (error) return showToast(error.message);
  await loadEnrollments();
  showToast('Enrollment removed.');
}

document.getElementById('contactForm').addEventListener('submit', async event => {
  event.preventDefault();
  if (!requireBackend()) return;
  const name = document.getElementById('contactName').value.trim();
  const email = document.getElementById('contactEmail').value.trim();
  const message = document.getElementById('contactMessage').value.trim();
  if (!name || !email || !message) return showToast('Please complete all contact fields.');
  const { error } = await db.from('contact_messages').insert({
    name, email, message, user_id: currentUser?.id ?? null
  });
  if (error) {
    console.error(error);
    return showToast('Message could not be sent: ' + error.message);
  }
  event.target.reset();
  showToast('Thank you! Your message has been received.');
});

if (db) {
  db.auth.onAuthStateChange((_event, session) => {
    // Defer database work outside the auth callback to avoid locking auth operations.
    setTimeout(() => updateAuthUI(session?.user ?? null), 0);
  });
  loadCourses();
  refreshSession();
} else {
  courseContainer.innerHTML = '<p class="empty-message">Set your Supabase credentials in supabase-config.js to connect the website.</p>';
}
