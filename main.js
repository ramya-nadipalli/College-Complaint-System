/**
 * ACET College Complaint Portal – Shared Utilities (main.js)
 * Loaded on every page. Provides:
 *  - Auth guards (authGuard, adminGuard, logout)
 *  - Toast notification system
 *  - Notification panel toggle
 *  - Navbar scroll effect
 *  - Smooth entrance animations
 */

/* ============================================================
   AUTH GUARDS
   ============================================================ */

/** Redirect to login if student is not logged in */
function authGuard() {
  const loggedIn = localStorage.getItem('acet_logged_in') === 'true';
  const user = JSON.parse(localStorage.getItem('acet_user') || '{}');
  if (!loggedIn || !user.username) {
    window.location.href = 'login.html';
    return false;
  }
  // Admin should not access student pages
  if (user.role === 'admin') {
    window.location.href = 'admin-dashboard.html';
    return false;
  }
  return true;
}

/** Redirect to admin login if admin is not logged in */
function adminGuard() {
  const loggedIn = localStorage.getItem('acet_logged_in') === 'true';
  const user = JSON.parse(localStorage.getItem('acet_user') || '{}');
  if (!loggedIn || !user.username) {
    window.location.href = 'admin-login.html';
    return false;
  }
  if (user.role !== 'admin') {
    window.location.href = 'login.html';
    return false;
  }
  return true;
}

/** Logout the current user */
function logout() {
  const user = JSON.parse(localStorage.getItem('acet_user') || '{}');
  const isAdmin = user.role === 'admin';
  localStorage.removeItem('acet_logged_in');
  localStorage.removeItem('acet_user');
  showToast('You have been logged out. Goodbye! 👋', 'info');
  setTimeout(() => {
    window.location.href = isAdmin ? 'admin-login.html' : 'login.html';
  }, 900);
}

/* ============================================================
   TOAST NOTIFICATION SYSTEM
   ============================================================ */

function showToast(message, type = 'info', duration = 3500) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.transition = 'opacity 0.4s, transform 0.4s';
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(40px)';
    setTimeout(() => toast.remove(), 400);
  }, duration);
}

/* ============================================================
   NOTIFICATION PANEL TOGGLE
   ============================================================ */

function toggleNotif() {
  const panel = document.getElementById('notif-panel');
  if (!panel) return;
  panel.classList.toggle('open');

  // Close on outside click
  if (panel.classList.contains('open')) {
    setTimeout(() => {
      document.addEventListener('click', closeNotifOnOutside, { once: true });
    }, 10);
  }
}

function closeNotifOnOutside(e) {
  const panel = document.getElementById('notif-panel');
  const btn = document.getElementById('notif-btn');
  if (panel && !panel.contains(e.target) && btn && !btn.contains(e.target)) {
    panel.classList.remove('open');
  }
}

/* ============================================================
   NAVBAR SCROLL EFFECT (Home Page)
   ============================================================ */

window.addEventListener('scroll', function () {
  const navbar = document.getElementById('navbar');
  if (navbar) {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
});

/* ============================================================
   ANIMATED STAT COUNTERS (Home Page)
   ============================================================ */

function initCounters() {
  const counters = document.querySelectorAll('.stat-num[data-count]');
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.getAttribute('data-count'));
        let current = 0;
        const step = Math.ceil(target / 60);
        const timer = setInterval(() => {
          current = Math.min(current + step, target);
          el.textContent = current;
          if (current >= target) clearInterval(timer);
        }, 20);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}

/* ============================================================
   SCROLL-TRIGGERED ANIMATIONS (Stagger / FadeIn)
   ============================================================ */

function initScrollAnimations() {
  const items = document.querySelectorAll('.feature-card, .stat-card, .chart-card, .table-card');
  if (!items.length) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  items.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = `opacity 0.5s ease ${i * 0.07}s, transform 0.5s ease ${i * 0.07}s`;
    observer.observe(el);
  });
}

/* ============================================================
   MOBILE SIDEBAR TOGGLE
   ============================================================ */

function initMobileSidebar() {
  const sidebar = document.getElementById('sidebar');
  const topbar = document.querySelector('.topbar');
  const titleEl = document.querySelector('.topbar-title');
  if (!sidebar || !topbar || !titleEl) return;

  const wrapper = document.createElement('div');
  wrapper.className = 'topbar-left';
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'mobile-menu-btn';
  btn.setAttribute('aria-label', 'Toggle menu');
  btn.textContent = '☰';
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    sidebar.classList.toggle('open');
  });

  titleEl.parentNode.insertBefore(wrapper, titleEl);
  wrapper.appendChild(btn);
  wrapper.appendChild(titleEl);

  document.addEventListener('click', (e) => {
    if (sidebar.classList.contains('open') && !sidebar.contains(e.target) && !btn.contains(e.target)) {
      sidebar.classList.remove('open');
    }
  });
}

/* ============================================================
   SOLVED COMPLAINT POPUP ON LOGIN (Student)
   ============================================================ */

function checkSolvedLoginNotification(username) {
  if (!username || typeof getNotifications !== 'function') return;
  const notifs = getNotifications(username);
  const solved = notifs.filter(n => !n.read && !n.popupDismissed && (n.type === 'resolved' || /resolved|solved/i.test(n.text || '')));
  if (!solved.length) return;

  const latest = solved[0];
  const justLoggedIn = sessionStorage.getItem('acet_just_logged_in') === 'true';
  if (justLoggedIn) {
    sessionStorage.removeItem('acet_just_logged_in');
  }

  // Show popup toast immediately
  const countText = solved.length === 1
    ? `Your problem "${latest.title || 'complaint'}" was solved!`
    : `${solved.length} of your complaints have been solved by Admin!`;
  showToast(countText, 'success', 5500);

  // Also show prominent notification banner above dashboard content
  const pageContent = document.querySelector('.page-content');
  if (!pageContent) return;

  const existing = document.getElementById('solved-popup-banner');
  if (existing) existing.remove();

  const safeTitle = typeof escapeHtml === 'function' ? escapeHtml(latest.title || latest.text) : (latest.title || latest.text);
  const safeResp = latest.response
    ? `<div style="margin-top:6px;font-size:12px;color:#a7f3d0;"><strong>Admin Note:</strong> ${typeof escapeHtml === 'function' ? escapeHtml(latest.response) : latest.response}</div>`
    : '';

  const banner = document.createElement('div');
  banner.id = 'solved-popup-banner';
  banner.className = 'solved-popup-banner';
  banner.innerHTML = `
    <div class="solved-popup-left">
      <div class="solved-popup-icon">✅</div>
      <div>
        <div class="solved-popup-title">Your problem was solved!</div>
        <div class="solved-popup-msg">
          ${solved.length === 1
            ? `Admin has marked <strong>"${safeTitle}"</strong> as Resolved.`
            : `Admin has solved <strong>${solved.length}</strong> complaints, including <strong>"${safeTitle}"</strong>.`}
          ${safeResp}
        </div>
      </div>
    </div>
    <div class="solved-popup-actions">
      <a href="my-complaints.html" class="btn btn-sm" style="background:rgba(16,185,129,0.25);color:#6ee7b7;border:1px solid rgba(16,185,129,0.4);">View Details</a>
      <button type="button" class="btn btn-ghost btn-sm" id="dismiss-solved-popup">Dismiss</button>
    </div>
  `;
  pageContent.prepend(banner);

  // Pulse the notification bell button to draw attention to the notification bar
  const notifBtn = document.getElementById('notif-btn');
  if (notifBtn) notifBtn.style.borderColor = 'rgba(16,185,129,0.6)';

  document.getElementById('dismiss-solved-popup').addEventListener('click', () => {
    if (typeof dismissSolvedPopup === 'function') dismissSolvedPopup(username);
    banner.remove();
  });
}

function initDashboardFooter() {
  const main = document.querySelector('.main-content');
  if (!main || main.querySelector('.dashboard-footer')) return;

  const footer = document.createElement('footer');
  footer.className = 'dashboard-footer';
  footer.innerHTML = `
    <div>
      Built by <a class="author-link" href="https://github.com/ramya-nadipalli" target="_blank" rel="noopener noreferrer">Ramya Nadipalli</a>
    </div>
    <a class="github-link-pill" href="https://github.com/ramya-nadipalli/College-Complaint-System" target="_blank" rel="noopener noreferrer">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.57.11.78-.25.78-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.88-1.36-3.88-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.03 11.03 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.67.79.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/></svg>
      <span>GitHub: College-Complaint-System</span>
    </a>
  `;
  main.appendChild(footer);
}

/* ============================================================
   INIT ON DOM READY
   ============================================================ */

document.addEventListener('DOMContentLoaded', function () {
  initCounters();
  initScrollAnimations();
  initMobileSidebar();
  initDashboardFooter();
});
