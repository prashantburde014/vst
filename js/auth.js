(() => {
  'use strict';

  const SESSION_KEY = 'liftcare_v3_session';
  let protectedModule = '';

  function appPath(path) {
    if (globalThis.location?.protocol !== 'file:') return path;
    const inPages = /[\\/]pages[\\/]/.test(globalThis.location.pathname || '');
    if (path === '/login.html') return inPages ? '../login.html' : 'login.html';
    if (path.startsWith('/pages/')) return inPages ? path.slice('/pages/'.length) : path.slice(1);
    return path.replace(/^\//, '');
  }

  function readSession() {
    try {
      const value = localStorage.getItem(SESSION_KEY);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      return null;
    }
  }

  function currentUser() {
    const session = readSession();
    if (!session?.userId || !session.role) return null;
    return session;
  }

  function role() {
    return currentUser()?.role || '';
  }

  function can(moduleName, action = 'view') {
    return Boolean(PERMISSION_MAP[role()]?.[moduleName]?.includes(action));
  }

  function homeForRole(roleName = role()) {
    const destinations = {
      Admin: appPath('/pages/dashboard_v2.html'),
      'Super Admin': appPath('/pages/dashboard_v2.html'),
      'Sales Executive': appPath('/pages/dashboard_v2.html?view=employee&role=Sales%20Executive'),
      Accounts: appPath('/pages/dashboard_v2.html?view=employee&role=Accounts'),
      'Purchase Manager': appPath('/pages/inventory_v2.html'),
      'Store Manager': appPath('/pages/inventory_v2.html'),
      'Project Manager': appPath('/pages/dashboard_v2.html?view=employee&role=Project%20Manager'),
      'Site Supervisor': appPath('/pages/dashboard_v2.html?view=employee&role=Site%20Supervisor'),
      'Service Manager': appPath('/pages/dashboard_v2.html?view=employee&role=Service%20Manager'),
      Technician: appPath('/pages/technician_app_today_v2.html'),
      HR: appPath('/pages/attendance_v2.html')
    };
    return destinations[roleName] || '/login.html';
  }

  function validateModule(moduleName) {
    if (!currentUser()) {
      location.replace(appPath('/login.html'));
      return false;
    }
    if (!can(moduleName, 'view')) {
      location.replace(appPath(`/pages/access_denied.html?module=${encodeURIComponent(moduleName)}`));
      return false;
    }
    document.documentElement.classList.remove('auth-pending');
    document.body?.classList.remove('auth-pending');
    return true;
  }

  function requireModule(moduleName) {
    protectedModule = moduleName;
    document.documentElement.classList.add('auth-pending');
    const allowed = validateModule(moduleName);
    if (!allowed) return false;
    window.addEventListener('pagehide', () => document.documentElement.classList.add('auth-pending'));
    window.addEventListener('pageshow', event => {
      if (event.persisted) validateModule(protectedModule);
    });
    return true;
  }

  function login(username, password) {
    const user = globalThis.Store?.list('users').find(item =>
      item.username === String(username || '').trim() && item.password === String(password || '')
    );
    if (!user) throw new Error('Invalid demo username or password.');
    const session = { userId: user.id, name: user.name, role: user.role, loginAt: new Date().toISOString() };
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    globalThis.Store?.setRole(user.role);
    return session;
  }

  function logout() {
    try { localStorage.removeItem(SESSION_KEY); } catch (error) { /* Browser storage may be blocked. */ }
    location.replace(appPath('/login.html'));
  }

  function setDemoRole(roleName) {
    const user = currentUser();
    if (!user || !PERMISSION_MAP[roleName]) return false;
    const updated = { userId: user.userId, name: user.name, role: roleName, loginAt: user.loginAt };
    localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
    globalThis.Store?.setRole(roleName);
    return true;
  }

  function showDemoNotice() {
    if (document.getElementById('auth-demo-notice')) return;
    const note = document.createElement('div');
    note.id = 'auth-demo-notice';
    note.className = 'auth-demo-notice';
    note.textContent = 'V1 - demo version';
    document.body.append(note);
  }

  function renderIdentity() {
    const user = currentUser();
    if (!user || document.getElementById('auth-profile')) return;
    const profile = document.createElement('div');
    profile.id = 'auth-profile';
    profile.className = 'auth-profile';
    profile.innerHTML = `<button type="button" class="auth-profile-trigger" aria-label="Open user profile"><span class="material-symbols-outlined">account_circle</span><span class="auth-profile-trigger-name"></span></button><div class="auth-profile-menu"><strong class="auth-user-name"></strong><span class="auth-user-role"></span><button type="button" class="auth-logout-button">Logout</button></div>`;
    profile.querySelector('.auth-profile-trigger-name').textContent = user.name;
    profile.querySelector('.auth-user-name').textContent = user.name;
    profile.querySelector('.auth-user-role').textContent = user.role;
    profile.querySelector('.auth-logout-button').addEventListener('click', logout);
    const header = document.querySelector('header');
    const notification = header?.querySelector('.notification-wrap');
    if (notification?.parentElement) notification.parentElement.insertBefore(profile, notification);
    else (header || document.body).append(profile);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (currentUser()) document.body?.classList.remove('auth-pending');
    if (document.body?.dataset.printDocument !== 'true') {
      showDemoNotice();
      renderIdentity();
    }
  });

  globalThis.Auth = {
    login,
    logout,
    currentUser,
    role,
    can,
    requireModule,
    homeForRole,
    setDemoRole,
    showDemoNotice
  };
})();
