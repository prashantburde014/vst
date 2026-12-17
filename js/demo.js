(() => {
  'use strict';
  let editingLeadId = null;

  const ROUTES = {
    dashboard: 'dashboard_v2.html',
    leads: 'leads_v2.html', 'lead-detail': 'lead_details_v2.html',
    quotations: 'quotations_v2.html', 'quotation-detail': 'quotation_editor_v2.html',
    quotation_editor: 'quotation_editor_v2.html', projects: 'projects_v2.html',
    'new-project': 'new_project_v2.html', amc: 'amc_v2.html',
    'new-amc': 'new_amc_contract_v2.html', breakdowns: 'breakdowns_v2.html',
    'new-breakdown': 'new_breakdown_ticket_v2.html', inventory: 'inventory_v2.html',
    attendance: 'attendance_v2.html', reports: 'reports_v2.html',
    settings: 'settings_custom_form_builder_v2.html',
    'elevator-detail': 'elevator_detail_lft_0025_v2.html',
    technician: 'technician_app_today_v2.html', 'complete-job': 'technician_app_complete_job_v2.html'
  };

  function normalizeLinks() {
    document.querySelectorAll('a[href]').forEach(a => {
      const href = a.getAttribute('href') || '';
      const match = href.match(/\.\.\/v2-([a-z-]+)\/([^?#]+)/i);
      if (match) {
        const key = match[1].replace(/v2$/i, '').replace(/lead-detail/, 'lead-detail').replace(/quotation-detail/, 'quotation-detail').replace(/elevator-detail/, 'elevator-detail');
        const target = ROUTES[key] || ROUTES[match[1]];
        if (target) a.setAttribute('href', target);
      }
    });
  }

  function normalizeStandaloneActions() {
    const mapText = {
      'Create Quotation': 'quotations_v2.html', 'Open Detailed Editor': 'quotation_editor_v2.html',
      'Detailed Editor': 'quotation_editor_v2.html', 'New Project': 'new_project_v2.html',
      'New Modernization': 'new_project_v2.html', 'New AMC': 'new_amc_contract_v2.html',
      'New AMC Contract': 'new_amc_contract_v2.html', 'New Ticket': 'new_breakdown_ticket_v2.html',
      'New Breakdown Ticket': 'new_breakdown_ticket_v2.html', 'Back': null,
      'Complete Job': 'technician_app_today_v2.html', 'Save': null
    };

    document.querySelectorAll('button,a').forEach(el => {
      const text = (el.textContent || '').trim();
      if (text.includes('Complete Job') && location.pathname.includes('complete_job')) {
        el.addEventListener('click', e => { e.preventDefault(); location.href = 'technician_app_today_v2.html'; });
      }
      if (text.includes('Create Quotation')) {
        el.addEventListener('click', e => {
          e.preventDefault();
          const leadId = new URLSearchParams(location.search).get('id');
          location.href = `quotations_v2.html${leadId ? `?leadId=${encodeURIComponent(leadId)}` : ''}#new`;
        });
      }
      if (/Open Detailed Editor|Detailed Editor/.test(text)) {
        el.addEventListener('click', e => { e.preventDefault(); location.href = el.getAttribute('href') || 'quotation_editor_v2.html'; });
      }
      if (text === 'New Project' || text.includes('+ New Project')) {
        el.addEventListener('click', e => e.preventDefault());
      }
      if (text.includes('New Modernization')) {
        el.addEventListener('click', e => e.preventDefault());
      }
    });

    document.querySelectorAll('tr').forEach(row => {
      const text = row.textContent || '';
      if (/QT-|QUOT/.test(text) && location.pathname.includes('quotations_v2')) {
        row.classList.add('demo-clickable');
        row.addEventListener('click', e => {
          if (!e.target.closest('button,a')) location.href = 'quotation_editor_v2.html';
        });
      }
    });
  }

  function elevatorLinks() {
    document.querySelectorAll('a').forEach(link => {
      const id = (link.textContent || '').match(/LFT-\d{4}/)?.[0];
      if (id && /elevator_detail_lft_0025_v2/i.test(link.getAttribute('href') || '')) {
        link.href = `elevator_detail_lft_0025_v2.html?id=${encodeURIComponent(id)}`;
      }
    });
    document.addEventListener('click', event => {
      const link = event.target.closest('a');
      const cell = event.target.closest('td');
      const row = event.target.closest('tr');
      const id = (link?.textContent || cell?.textContent || '').match(/LFT-\d{4}/)?.[0];
      const rowRoutesToElevator = row?.getAttribute('onclick')?.includes('elevator_detail_lft_0025_v2');
      const explicitElevatorLink = link && /elevator_detail_lft_0025_v2/i.test(link.getAttribute('href') || '');
      if (!id || (!explicitElevatorLink && !rowRoutesToElevator)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      location.href = `elevator_detail_lft_0025_v2.html?id=${encodeURIComponent(id)}`;
    }, true);
  }

  function dynamicLeadCapture() {
    const form = document.getElementById('new-lead-form-v2');
    if (!form) return;
    form.addEventListener('submit', () => {
      const values = {};
      form.querySelectorAll('[data-cf-label]').forEach(input => { values[input.dataset.cfLabel] = input.value; });
      const leads = JSON.parse(localStorage.getItem('liftcare_v2_leads') || '[]');
      const name = document.getElementById('lead-name-v2')?.value || 'New Lead';
      leads.push({ id: 'LD-' + (1044 + leads.length), name, customFields: values });
      localStorage.setItem('liftcare_v2_leads', JSON.stringify(leads));
      localStorage.setItem('liftcare_v2_latest_lead', JSON.stringify({ name, customFields: values }));
    });
  }

  function leadDetailsCustomFields() {
    if (!location.pathname.includes('lead_details_v2')) return;
    const latest = JSON.parse(localStorage.getItem('liftcare_v2_latest_lead') || 'null');
    if (!latest) return;
    const target = document.querySelector('main') || document.body;
    const block = document.createElement('section');
    block.className = 'demo-custom-lead-card';
    block.innerHTML = '<h2>Custom Lead Fields</h2>' + Object.entries(latest.customFields || {})
      .map(([label, value]) => `<p><strong>${label}:</strong> ${value || 'Not provided'}</p>`).join('');
    target.appendChild(block);
  }

  function technicianRouting() {
    if (!location.pathname.includes('technician_app_today_v2')) return;
    document.querySelectorAll('button,a,[role="button"],article').forEach(el => {
      const text = (el.textContent || '').trim();
      if (text.includes('Job') || text.includes('Lift') || el.tagName === 'ARTICLE') {
        el.classList.add('demo-clickable');
        el.addEventListener('click', e => {
          if (!e.target.closest('a')) location.href = 'technician_app_complete_job_v2.html';
        });
      }
    });
  }

  function hashActions() {
    if (location.hash === '#new') {
      setTimeout(() => {
        const buttons = [...document.querySelectorAll('button')];
        const leadButton = buttons.find(b => (b.textContent || '').includes('New Lead'));
        if (leadButton) leadButton.click();
      }, 100);
    }
  }

  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  function getPageParam(name) {
    return new URLSearchParams(location.search).get(name);
  }

  function formatMoney(value) {
    return '₹ ' + Number(value || 0).toLocaleString('en-IN');
  }

  function findOrCreateCustomer({ name, mobile, email, city, site, siteAddress }) {
    const digits = String(mobile || '').replace(/\D/g, '');
    const customer = Store.list('customers', item =>
      digits ? String(item.mobile || '').replace(/\D/g, '') === digits : String(item.name || '').toLowerCase() === String(name || '').toLowerCase()
    )[0];
    if (customer) return Store.update('customers', customer.id, {
      name: name || customer.name, email: email || customer.email,
      city: city || customer.city, site: site || customer.site,
      siteAddress: siteAddress || customer.siteAddress
    });
    return Store.create('customers', { name, mobile, email, city, site, siteAddress });
  }

  function renderLeads() {
    const tbody = document.getElementById('leads-tbody');
    if (!tbody) return;
    const leads = Store.listForUser('leads').sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    tbody.innerHTML = leads.map(lead => {
      const currentUser = Auth.currentUser();
      const ownsLead = currentUser && (lead.createdBy === currentUser.userId || (!lead.createdBy && lead.assignedTo === currentUser.userId));
      const canManageLead = Auth.role() !== 'Sales Executive' || ownsLead;
      const overdue = lead.followUpDate && lead.followUpDate < new Date().toISOString().slice(0, 10) && lead.status !== 'Converted' && lead.status !== 'Lost';
      const label = overdue ? 'Overdue follow-up' : lead.status;
      const statusClass = overdue ? 'bg-status-danger-bg text-status-danger-text' : ({ New:'bg-status-warning-bg text-status-warning-text', 'Follow-up':'bg-status-warning-bg text-status-warning-text', Interested:'bg-status-success-bg text-status-success-text', Negotiation:'bg-status-info-bg text-status-info-text', Converted:'bg-status-success-bg text-status-success-text', Lost:'bg-status-danger-bg text-status-danger-text' }[lead.status] || 'bg-surface-subtle text-on-surface-muted');
      return `<tr data-lead-id="${escapeHtml(lead.id)}" class="cursor-pointer hover:bg-surface-subtle transition-colors">
        <td class="px-gutter-lg py-gutter-md font-body text-body-md text-primary font-medium tabular-nums underline">${escapeHtml(lead.id)}</td>
        <td class="px-gutter-lg py-gutter-md font-body text-body-md">${escapeHtml(lead.name)}</td>
        <td class="px-gutter-lg py-gutter-md font-body text-body-md tabular-nums">${escapeHtml(lead.mobile)}</td>
        <td class="px-gutter-lg py-gutter-md font-body text-body-md">${escapeHtml(lead.city)}</td>
        <td class="px-gutter-lg py-gutter-md font-body text-body-md">${escapeHtml(lead.requirement)}</td>
        <td class="px-gutter-lg py-gutter-md font-body text-body-md text-on-surface-muted">${escapeHtml(lead.source)}</td>
        <td class="px-gutter-lg py-gutter-md"><span class="px-gutter-sm py-gutter-xs rounded-full ${statusClass} font-caption text-caption-sm">${escapeHtml(label)}</span></td>
        <td class="px-gutter-lg py-gutter-md font-body text-body-md">${escapeHtml(lead.followUpDate || '—')}</td>
        <td class="px-gutter-lg py-gutter-md font-body text-body-md text-on-surface-muted">${escapeHtml(lead.nextAction || '—')}</td>
        <td class="px-gutter-lg py-gutter-md"><div class="flex items-center gap-gutter-xs"><button type="button" data-module="leads" data-view-lead="${escapeHtml(lead.id)}" class="px-gutter-sm py-gutter-xs rounded border border-border text-primary font-caption text-caption-sm">View</button><button type="button" data-module="leads" data-followup-lead="${escapeHtml(lead.id)}" data-action="create" class="px-gutter-sm py-gutter-xs rounded border border-border text-primary font-caption text-caption-sm">Follow-up</button>${canManageLead ? `<button type="button" data-module="leads" data-edit-lead="${escapeHtml(lead.id)}" data-action="edit" class="px-gutter-sm py-gutter-xs rounded border border-border text-primary font-caption text-caption-sm">Edit</button><button type="button" data-module="leads" data-delete-lead="${escapeHtml(lead.id)}" data-action="delete" class="px-gutter-sm py-gutter-xs rounded border border-status-danger-text text-status-danger-text font-caption text-caption-sm">Delete</button>` : ''}</div></td>
      </tr>`;
    }).join('');
    tbody.querySelectorAll('tr[data-lead-id]').forEach(row => row.addEventListener('click', () => {
      location.href = `lead_details_v2.html?id=${encodeURIComponent(row.dataset.leadId)}`;
    }));
    tbody.querySelectorAll('[data-view-lead]').forEach(button => button.addEventListener('click', event => {
      event.stopPropagation();
      location.href = `lead_details_v2.html?id=${encodeURIComponent(button.dataset.viewLead)}`;
    }));
    tbody.querySelectorAll('[data-followup-lead]').forEach(button => button.addEventListener('click', event => {
      event.stopPropagation();
      const lead = Store.get('leads', button.dataset.followupLead);
      if (!lead) return;
      const dialog = document.getElementById('lead-followup-dialog');
      dialog.dataset.leadId = lead.id;
      dialog.querySelector('[name="date"]').value = '';
      dialog.querySelector('[name="reason"]').value = '';
      dialog.querySelector('[name="leadStatus"]').value = lead.status || 'New';
      dialog.showModal();
    }));
    tbody.querySelectorAll('[data-edit-lead]').forEach(button => button.addEventListener('click', event => {
      event.stopPropagation();
      const lead = Store.get('leads', button.dataset.editLead);
      if (!lead) return;
      editingLeadId = lead.id;
      document.getElementById('lead-form-title').textContent = `Edit Lead ${lead.id}`;
      document.getElementById('lead-form-submit').textContent = 'Update Lead';
      const fields = { 'lead-name-v2': lead.name, 'lead-mobile-v2': lead.mobile, 'lead-city-v2': lead.city, 'lead-address-v2': lead.siteAddress || lead.site, 'lead-followup-v2': lead.followUpDate, 'lead-next-action-v2': lead.nextAction };
      Object.entries(fields).forEach(([id, value]) => { const field = document.getElementById(id); if (field) field.value = value || ''; });
      const ownerSelect = document.getElementById('lead-owner-v2');
      if (ownerSelect) ownerSelect.value = lead.assignedTo || '';
      const requirement = document.getElementById('lead-req-v2'); if (requirement) requirement.value = lead.requirement || '';
      const source = document.getElementById('lead-source-v2'); if (source) source.value = lead.source || '';
      const stops = document.getElementById('lead-stops-v2'); if (stops) stops.value = lead.stops || '';
      const capacity = document.getElementById('lead-capacity-v2'); if (capacity) capacity.value = lead.capacity || '';
      const lift = document.getElementById('lead-lift-v2'); if (lift) lift.value = lead.liftType || '';
      document.getElementById('new-lead-v2').showModal();
    }));
    tbody.querySelectorAll('[data-delete-lead]').forEach(button => button.addEventListener('click', event => {
      event.stopPropagation();
      const lead = Store.get('leads', button.dataset.deleteLead);
      if (!lead || !window.confirm(`Delete lead ${lead.id}?`)) return;
      Store.remove('leads', lead.id);
      renderLeads();
    }));
    const summary = [...document.querySelectorAll('main section.grid article')];
    const update = (label, value, note) => {
      const card = summary.find(item => item.querySelector('p')?.textContent.trim() === label);
      if (!card) return;
      card.querySelector('.font-title').textContent = value;
      const subtext = card.querySelectorAll('p')[2];
      if (subtext) subtext.textContent = note;
    };
    const converted = leads.filter(item => item.status === 'Converted').length;
    const pipeline = leads.reduce((sum, item) => sum + Number(item.estimatedValue || 0), 0);
    update('Total Leads', String(leads.length), leads.length ? 'Live Store data' : 'No leads yet');
    update('Pipeline Value', formatMoney(pipeline), pipeline ? 'Live Store data' : 'No pipeline value');
    update('Conversion Rate', `${leads.length ? Math.round(converted * 100 / leads.length) : 0}%`, leads.length ? 'Live Store data' : 'No conversions yet');
  }

  function addNotification(userId, title, message, href, relatedId) {
    if (!userId) return;
    Store.create('notifications', {
      userId, title, message, href, relatedEntity: 'leads', relatedId,
      read: false, readAt: '', createdBy: Auth.currentUser()?.userId || ''
    });
    window.dispatchEvent(new CustomEvent('liftcare:notifications-updated'));
  }

  function notifyLeadCreated(lead, assignedUser) {
    const actor = Auth.currentUser();
    if (!actor || !lead) return;
    if (assignedUser?.role === 'Sales Executive' && assignedUser.id !== actor.userId) {
      addNotification(assignedUser.id, 'New lead assigned', `${lead.name} was assigned to you.`, 'leads_v2.html', lead.id);
    }
    if (actor.role === 'Sales Executive') {
      Store.list('users', person => ['Admin', 'Super Admin'].includes(person.role) && person.id !== actor.userId)
        .forEach(person => addNotification(person.id, 'New lead created', `${actor.name} added ${lead.name}.`, 'leads_v2.html', lead.id));
    }
  }

  function saveLeadToStore() {
    const form = document.getElementById('new-lead-form-v2');
    const value = id => document.getElementById(id)?.value?.trim() || '';
    const name = value('lead-name-v2');
    const mobile = value('lead-mobile-v2');
    const city = value('lead-city-v2');
    const address = value('lead-address-v2');
    const site = address || name;
    const customer = findOrCreateCustomer({
      name, mobile, city, site,
      siteAddress: address || city
    });
    const ownerSelect = document.getElementById('lead-owner-v2');
    const selectedOwner = Store.get('users', ownerSelect?.value);
    const leadData = {
      customerId: customer.id, assignedTo: selectedOwner?.id || Auth.currentUser()?.userId || '', createdBy: editingLeadId ? Store.get('leads', editingLeadId)?.createdBy || Auth.currentUser()?.userId || '' : Auth.currentUser()?.userId || '', name, mobile, city, site,
      siteAddress: address || city,
      requirement: value('lead-req-v2'), source: value('lead-source-v2'),
      latitude: document.getElementById('new-lead-v2')?.dataset.latitude || '',
      longitude: document.getElementById('new-lead-v2')?.dataset.longitude || '',
      followUpDate: value('lead-followup-v2'), nextAction: value('lead-next-action-v2'), owner: selectedOwner?.name || value('lead-owner-v2'),
      liftType: value('lead-lift-v2'), capacity: value('lead-capacity-v2'), stops: Number(value('lead-stops-v2')) || 0, doors: '',
      customFields: {}, status: editingLeadId ? Store.get('leads', editingLeadId)?.status || 'New' : 'New'
    };
    if (editingLeadId) {
      const previous = Store.get('leads', editingLeadId);
      const updated = Store.update('leads', editingLeadId, leadData);
      if (previous?.assignedTo !== updated.assignedTo) notifyLeadCreated(updated, selectedOwner);
      editingLeadId = null;
    } else {
      const created = Store.create('leads', leadData);
      notifyLeadCreated(created, selectedOwner);
    }
    const leadDialog = document.getElementById('new-lead-v2');
    if (leadDialog) {
      delete leadDialog.dataset.latitude;
      delete leadDialog.dataset.longitude;
      const locationStatus = document.getElementById('lead-location-status-v2');
      if (locationStatus) locationStatus.textContent = 'Location not detected';
    }
    form.reset();
    document.getElementById('lead-form-title').textContent = 'New Lead';
    document.getElementById('lead-form-submit').textContent = 'Save Lead';
    closeLeadModalV2();
    renderLeads();
  }

  function initializeLeadPage() {
    if (!document.getElementById('new-lead-form-v2')) return;
    window.saveLeadV2 = saveLeadToStore;
    window.resetLeadFormMode = () => {
      editingLeadId = null;
      document.getElementById('lead-form-title').textContent = 'New Lead';
      document.getElementById('lead-form-submit').textContent = 'Save Lead';
      const ownerSelect = document.getElementById('lead-owner-v2');
      const currentUser = Auth.currentUser();
      if (ownerSelect && currentUser && [...ownerSelect.options].some(option => option.value === currentUser.userId)) ownerSelect.value = currentUser.userId;
    };
    const ownerSelect = document.getElementById('lead-owner-v2');
    if (ownerSelect) {
      const salesUsers = Store.list('users').filter(user => user.role === 'Sales Executive');
      ownerSelect.innerHTML = salesUsers.map(user => `<option value="${escapeHtml(user.id)}">${escapeHtml(user.name)}</option>`).join('');
      const currentUser = Auth.currentUser();
      if (currentUser && salesUsers.some(user => user.id === currentUser.userId)) ownerSelect.value = currentUser.userId;
    }
    const form = document.getElementById('new-lead-form-v2');
    document.getElementById('lead-followup-form')?.addEventListener('submit', event => {
      event.preventDefault();
      const dialog = document.getElementById('lead-followup-dialog');
      const lead = Store.get('leads', dialog.dataset.leadId);
      if (!lead) return;
      const followUpDate = event.currentTarget.elements.date.value;
      const reason = event.currentTarget.elements.reason.value.trim();
      const followUps = [...(lead.followUps || []), { date: followUpDate, reason, createdBy: Auth.currentUser()?.userId || '', createdAt: new Date().toISOString() }]
        .sort((a, b) => b.date.localeCompare(a.date) || String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
      const latestFollowUp = followUps[0];
      Store.update('leads', lead.id, {
        status: event.currentTarget.elements.leadStatus.value,
        followUpDate: latestFollowUp.date,
        nextAction: latestFollowUp.reason,
        followUps
      });
      dialog.close();
      renderLeads();
    });
    renderLeads();
    const applyLeadFilters = () => {
      const query = (document.getElementById('lead-search-filter')?.value || '').trim().toLowerCase();
      const status = document.getElementById('lead-status-filter')?.value || '';
      const source = document.getElementById('lead-source-filter')?.value || '';
      const fromDate = document.getElementById('lead-date-filter')?.value || '';
      document.querySelectorAll('#leads-tbody tr[data-lead-id]').forEach(row => {
        const lead = Store.get('leads', row.dataset.leadId);
        if (!lead) return;
        const searchable = [lead.id, lead.name, lead.mobile, lead.city, lead.requirement].join(' ').toLowerCase();
        row.hidden = (query && !searchable.includes(query)) || (status && lead.status !== status) || (source && lead.source !== source) || (fromDate && (!lead.followUpDate || lead.followUpDate < fromDate));
      });
    };
    ['lead-search-filter','lead-status-filter','lead-source-filter','lead-date-filter'].forEach(id => document.getElementById(id)?.addEventListener('input', applyLeadFilters));
    document.getElementById('lead-filter-reset')?.addEventListener('click', () => {
      ['lead-search-filter','lead-status-filter','lead-source-filter','lead-date-filter'].forEach(id => { const field = document.getElementById(id); if (field) field.value = ''; });
      applyLeadFilters();
    });
    renderCrmDataTabs();
  }

  function renderCrmDataTabs() {
    const customers = document.querySelector('#crm-panel-customers tbody');
    if (customers) customers.innerHTML = Store.list('customers').map(customer => {
      const elevators = Store.list('elevators', item => item.customerId === customer.id);
      const activeAmc = Store.list('amcContracts', item => item.customerId === customer.id && item.status === 'Active').length;
      return `<tr><td class="px-gutter-lg py-gutter-md font-medium">${escapeHtml(customer.name)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(customer.city || '')}</td><td class="px-gutter-lg py-gutter-md">${elevators.length}</td><td class="px-gutter-lg py-gutter-md">${activeAmc ? 'Active' : 'No active AMC'}</td></tr>`;
    }).join('');
    if (customers && !customers.children.length) customers.innerHTML = '<tr><td colspan="4" class="px-gutter-lg py-gutter-xl text-center text-on-surface-muted">No customers yet.</td></tr>';
    const sites = document.querySelector('#crm-panel-sites tbody');
    if (sites) sites.innerHTML = Store.list('customers').map(customer => {
      const elevators = Store.list('elevators', item => item.customerId === customer.id);
      const names = elevators.map(item => item.id).join(', ') || '-';
      return `<tr><td class="px-gutter-lg py-gutter-md font-medium">${escapeHtml(customer.site || customer.name)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(customer.siteAddress || customer.city)}</td><td class="px-gutter-lg py-gutter-md">-</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(names)}</td></tr>`;
    }).join('');
    if (sites && !sites.children.length) sites.innerHTML = '<tr><td colspan="4" class="px-gutter-lg py-gutter-xl text-center text-on-surface-muted">No sites yet.</td></tr>';
    const elevatorsBody = document.querySelector('#crm-panel-elevators tbody');
    if (elevatorsBody) elevatorsBody.innerHTML = Store.list('elevators').map(elevator => `<tr class="cursor-pointer hover:bg-surface-subtle" data-elevator-id="${escapeHtml(elevator.id)}"><td class="px-gutter-lg py-gutter-md text-primary underline">${escapeHtml(elevator.id)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(elevator.site)}, ${escapeHtml(elevator.siteAddress)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(elevator.capacity || '')} ${escapeHtml(elevator.liftType || '')}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(elevator.status)}</td></tr>`).join('');
    if (elevatorsBody && !elevatorsBody.children.length) elevatorsBody.innerHTML = '<tr><td colspan="4" class="px-gutter-lg py-gutter-xl text-center text-on-surface-muted">No elevators yet.</td></tr>';
    elevatorsBody?.querySelectorAll('[data-elevator-id]').forEach(row => row.addEventListener('click', () => location.href = `elevator_detail_lft_0025_v2.html?id=${encodeURIComponent(row.dataset.elevatorId)}`));
  }

  function initializeLeadDetails() {
    if (!location.pathname.includes('lead_details_v2')) return;
    const lead = Store.get('leads', getPageParam('id')) || Store.listForUser('leads')[0];
    if (!lead) return;
    const main = document.querySelector('main');
    const heading = main.querySelector('h1');
    if (heading) heading.textContent = lead.name;
    const smallTitle = main.querySelector('main > div p');
    if (smallTitle) smallTitle.textContent = `Leads / ${lead.id}`;
    const cards = main.querySelectorAll(':scope > section.grid article');
    [lead.mobile, lead.city, lead.requirement, lead.estimatedValue ? formatMoney(lead.estimatedValue) : 'Not specified'].forEach((value, index) => {
      const output = cards[index]?.querySelector('p:last-child');
      if (output && value) output.textContent = value;
    });
    const setDetail = (id, value) => { const element = document.getElementById(id); if (element) element.textContent = value || '—'; };
    setDetail('lead-detail-address', lead.siteAddress || lead.site || lead.city);
    setDetail('lead-detail-floors', lead.stops ? `G + ${Math.max(Number(lead.stops) - 1, 0)} (${lead.stops} Stops)` : 'Not specified');
    setDetail('lead-detail-lift', [lead.capacity, lead.liftType].filter(Boolean).join(' ') || 'Not specified');
    setDetail('lead-detail-source', lead.source || 'Not specified');
    const owner = Store.get('users', lead.assignedTo);
    const ownerName = owner?.name || lead.owner || 'Unassigned';
    setDetail('lead-detail-owner', ownerName);
    const orderedFollowUps = (lead.followUps || []).slice().sort((a, b) => b.date.localeCompare(a.date) || String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    const latestFollowUp = orderedFollowUps[0] || (lead.followUpDate || lead.nextAction ? { date: lead.followUpDate || '', reason: lead.nextAction || '', status: 'Next' } : null);
    setDetail('lead-detail-owner-meta', `${owner?.role || 'Sales owner'}${latestFollowUp?.date ? ` · Next follow-up ${latestFollowUp.date}` : ''}`);
    setDetail('lead-detail-owner-note', latestFollowUp?.reason || 'No follow-up note added.');
    const createQuote = [...main.querySelectorAll('a')].find(a => a.textContent.includes('Create Quotation'));
    if (createQuote) createQuote.href = `quotations_v2.html?leadId=${encodeURIComponent(lead.id)}#new`;
    const status = main.querySelector('h1')?.parentElement?.querySelector('span');
    if (status) {
      if (!document.getElementById('lead-status-v3')) {
        const select = document.createElement('select');
        select.id = 'lead-status-v3';
        select.className = 'rounded border border-border px-2 py-1 bg-surface font-caption text-caption-sm';
        select.setAttribute('aria-label', 'Lead status');
        select.innerHTML = ['New','Follow-up','Interested','Negotiation','Converted','Lost'].map(value => `<option>${value}</option>`).join('');
        status.replaceWith(select);
        select.addEventListener('change', () => {
          const updated = Store.update('leads', lead.id, { status: select.value });
          if (updated && status) status.textContent = updated.status;
        });
      }
      document.getElementById('lead-status-v3').value = lead.status;
    }
    const followups = document.getElementById('lead-followups-content');
    if (followups) {
      const followUpHistory = orderedFollowUps.length ? orderedFollowUps : (latestFollowUp ? [latestFollowUp] : []);
      followups.innerHTML = followUpHistory.length
        ? followUpHistory.map(item => {
          const date = item.date ? new Date(`${item.date}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : 'No date set';
          const author = Store.get('users', item.createdBy)?.name || 'Unknown user';
          return `<div class="flex items-center justify-between gap-gutter-md py-gutter-sm border-b border-border"><div><p class="font-body text-body-md font-medium">${escapeHtml(item.reason || 'Follow-up')}</p><p class="font-caption text-caption-sm text-on-surface-muted">${escapeHtml(date)} · Added by ${escapeHtml(author)}</p></div></div>`;
        }).join('')
        : '<p class="font-caption text-caption-sm text-on-surface-muted">No follow-up added yet.</p>';
    }
    const custom = document.getElementById('lead-custom-detail');
    if (custom) {
      const saved = Store.list('leads').find(item => item.id === lead.id)?.customFields || {};
      custom.innerHTML = Object.entries(saved).map(([label, value]) =>
        `<div class="flex justify-between py-gutter-xs border-b border-border"><dt class="font-caption text-caption-sm text-on-surface-muted">${escapeHtml(label)}</dt><dd class="font-body text-body-md">${escapeHtml(value || '—')}</dd></div>`
      ).join('');
    }
  }

  function quoteStatusControl(form) {
    if (!form || form.querySelector('#quote-status-v3')) return;
    const container = document.createElement('div');
    container.innerHTML = `<label class="block font-caption text-caption-sm mb-gutter-xs" for="quote-status-v3">Status</label>
      <select id="quote-status-v3" class="w-full rounded border border-border px-gutter-md py-gutter-sm font-body text-body-md">
        <option>Draft</option><option>Sent</option><option>Negotiation</option><option>Approved</option><option>Rejected</option>
      </select>
      <label class="block font-caption text-caption-sm mt-gutter-md mb-gutter-xs" for="quote-remarks-v3">Follow-up remarks</label>
      <textarea id="quote-remarks-v3" rows="2" class="w-full rounded border border-border px-gutter-md py-gutter-sm font-body text-body-md"></textarea>
      <div class="grid grid-cols-2 gap-gutter-md mt-gutter-md"><label class="text-caption-sm">Advance received<input id="quote-advance-v3" type="number" min="0" value="0" class="mt-1 w-full rounded border-border"></label><label class="text-caption-sm">Target handover<input id="quote-target-v3" type="date" class="mt-1 w-full rounded border-border"></label></div>`;
    form.querySelector('#quote-amount-v2')?.parentElement?.after(container);
  }

  let quotationPdfUrl = '';
  function downloadQuotationPdf(quote) {
    if (!quote) return;
    const lines = [
      'LIFTCARE QUOTATION', '', `Quote No: ${quote.id} ${quote.version || 'v1'}`,
      `Customer: ${quote.customer || ''}`, `Site: ${quote.site || ''}`,
      `Lift Type: ${quote.liftType || ''}`, `Capacity: ${quote.capacity || '-'}`,
      `Floors / Stops: ${quote.floors || quote.stops || '-'}`, `Quantity: ${quote.quantity || 1}`,
      `Status: ${quote.status || 'Draft'}`, `Amount: ${formatMoney(quote.final || quote.basic || 0)}`,
      '', 'Technical Specifications', ...(quote.technicalSpecs || []).filter(Boolean),
      '', 'Terms', quote.terms || quote.followUpRemarks || 'As discussed.'
    ];
    const escapePdf = value => String(value).normalize('NFKD').replace(/[^\x20-\x7E]/g, '').replace(/([\\()])/g, '\\$1');
    const commands = ['BT', '/F1 11 Tf', '50 790 Td'];
    lines.forEach((line, index) => { if (index) commands.push('0 -18 Td'); commands.push(`(${escapePdf(line)}) Tj`); });
    commands.push('ET');
    const stream = commands.join('\n');
    const objects = [
      '<< /Type /Catalog /Pages 2 0 R >>',
      '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
      '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 842] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
      '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
    ];
    let pdf = '%PDF-1.4\n'; const offsets = [0];
    objects.forEach((object, index) => { offsets.push(pdf.length); pdf += `${index + 1} 0 obj\n${object}\nendobj\n`; });
    const xref = pdf.length; pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
    offsets.slice(1).forEach(offset => { pdf += `${String(offset).padStart(10, '0')} 00000 n \n`; });
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
    if (quotationPdfUrl) URL.revokeObjectURL(quotationPdfUrl);
    quotationPdfUrl = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' }));
    const dialog = document.getElementById('quote-pdf-preview');
    const customerTitle = (quote.customer || 'Customer').toLowerCase().replace(/\b\p{L}/gu, character => character.toUpperCase());
    document.getElementById('quote-pdf-title').textContent = `${customerTitle} · ${quote.id} ${quote.version || 'v1'}`;
    document.getElementById('quote-pdf-frame').src = quotationPdfUrl;
    document.getElementById('quote-pdf-close').onclick = () => dialog.close();
    dialog.showModal();
  }

  function shareQuotationWhatsApp(quote) {
    if (!quote) return;
    const message = `Hello ${quote.customer || ''}, please find quotation ${quote.id} (${quote.version || 'v1'}). Site: ${quote.site || '-'}; Lift: ${quote.liftType || '-'}; Amount: ${formatMoney(quote.final || quote.basic || 0)}. Thank you.`;
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener');
  }

  function renderQuotes() {
    const tbody = document.getElementById('quotes-tbody');
    if (!tbody) return;
    const query = (document.getElementById('quote-search-filter')?.value || '').trim().toLowerCase();
    const statusFilter = document.getElementById('quote-status-filter')?.value || '';
    const liftFilter = document.getElementById('quote-lift-filter')?.value || '';
    const quotes = Store.listForUser('quotations').sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const liftSelect = document.getElementById('quote-lift-filter');
    if (liftSelect) {
      const previousLift = liftSelect.value;
      const liftTypes = [...new Set(quotes.map(quote => quote.liftType).filter(Boolean))].sort();
      liftSelect.innerHTML = '<option value="">All lift types</option>' + liftTypes.map(type => `<option value="${escapeHtml(type)}">${escapeHtml(type)}</option>`).join('');
      liftSelect.value = liftTypes.includes(previousLift) ? previousLift : '';
    }
    const visibleQuotes = quotes.filter(quote => (!statusFilter || quote.status === statusFilter) && (!liftFilter || quote.liftType === liftFilter) && [quote.id, quote.version, quote.customer, quote.site, quote.liftType, quote.final, formatMoney(quote.final || quote.basic || 0), quote.status].join(' ').toLowerCase().includes(query));
    tbody.innerHTML = visibleQuotes.map(quote => {
      const orderAction = quote.status === 'Approved'
        ? quote.projectId
          ? `<button type="button" data-open-project="${escapeHtml(quote.projectId)}" class="px-gutter-sm py-gutter-xs rounded border border-border text-primary font-caption text-caption-sm">Open Project</button>`
          : `<button type="button" data-convert-order="${escapeHtml(quote.id)}" class="px-gutter-sm py-gutter-xs rounded bg-primary text-on-primary font-caption text-caption-sm">Convert to Project</button>`
        : '';
      return `<tr data-quote-id="${escapeHtml(quote.id)}" class="cursor-pointer hover:bg-surface-subtle">
        <td class="px-gutter-lg py-gutter-md font-body text-body-md text-primary font-medium tabular-nums">${escapeHtml(quote.id)} <span class="text-on-surface-muted">${escapeHtml(quote.version || 'v1')}</span></td>
        <td class="px-gutter-lg py-gutter-md font-body text-body-md">${escapeHtml(quote.customer)}</td>
        <td class="max-w-0 truncate px-gutter-md py-gutter-md font-body text-body-md text-on-surface-muted" title="${escapeHtml(quote.site)}">${escapeHtml(quote.site)}</td>
        <td class="px-gutter-lg py-gutter-md font-body text-body-md">${escapeHtml(quote.liftType)}</td>
        <td class="px-gutter-lg py-gutter-md font-body text-body-md tabular-nums">${formatMoney(quote.final)}</td>
        <td class="px-gutter-lg py-gutter-md"><select aria-label="Quotation status" data-quote-status="${escapeHtml(quote.id)}" class="rounded border border-border px-2 py-1 bg-surface text-body-md">${['Draft','Sent','Negotiation','Approved','Rejected'].map(status => `<option ${quote.status === status ? 'selected' : ''}>${status}</option>`).join('')}</select><div class="mt-1">${orderAction}</div></td>
        <td class="px-gutter-lg py-gutter-md"><div class="flex items-center gap-2"><button type="button" data-quote-pdf="${escapeHtml(quote.id)}" title="Download quotation PDF" aria-label="Download ${escapeHtml(quote.id)} PDF" class="rounded border border-border px-2 py-1 text-primary"><span class="material-symbols-outlined text-[18px]">picture_as_pdf</span></button><button type="button" data-quote-whatsapp="${escapeHtml(quote.id)}" title="Share quotation on WhatsApp" aria-label="Share ${escapeHtml(quote.id)} on WhatsApp" class="rounded border border-border px-2 py-1 text-status-success-text"><span class="material-symbols-outlined text-[18px]">chat</span></button></div></td>
      </tr>`;
    }).join('');
    tbody.querySelectorAll('tr[data-quote-id]').forEach(row => row.addEventListener('click', event => {
      if (!event.target.closest('button,select')) location.href = `quotation_editor_v2.html?id=${encodeURIComponent(row.dataset.quoteId)}`;
    }));
    tbody.querySelectorAll('[data-quote-status]').forEach(select => select.addEventListener('change', () => {
      Store.update('quotations', select.dataset.quoteStatus, { status: select.value });
      renderQuotes();
    }));
    tbody.querySelectorAll('[data-convert-order]').forEach(button => button.addEventListener('click', event => {
      event.stopPropagation();
      convertQuotationToOrder(button.dataset.convertOrder);
    }));
    tbody.querySelectorAll('[data-open-project]').forEach(button => button.addEventListener('click', event => {
      event.stopPropagation();
      location.href = `project_detail_v2.html?id=${encodeURIComponent(button.dataset.openProject)}`;
    }));
    document.getElementById('quote-search-filter')?.removeEventListener('input', renderQuotes);
    document.getElementById('quote-search-filter')?.addEventListener('input', renderQuotes);
    ['quote-status-filter','quote-lift-filter'].forEach(id => document.getElementById(id)?.addEventListener('change', renderQuotes));
    tbody.querySelectorAll('[data-quote-pdf]').forEach(button => button.addEventListener('click', event => {
      event.stopPropagation();
      downloadQuotationPdf(Store.get('quotations', button.dataset.quotePdf));
    }));
    tbody.querySelectorAll('[data-quote-whatsapp]').forEach(button => button.addEventListener('click', event => {
      event.stopPropagation();
      shareQuotationWhatsApp(Store.get('quotations', button.dataset.quoteWhatsapp));
    }));
    const summary = [...document.querySelectorAll('main section.grid article')];
    const update = (label, value) => {
      const card = summary.find(item => item.querySelector('p')?.textContent.trim() === label);
      if (card) card.querySelector('.font-title').textContent = value;
    };
    const total = quotes.reduce((sum, item) => sum + Number(item.final || item.basic || 0), 0);
    update('Total Quoted', formatMoney(total));
    update('Accepted', String(quotes.filter(item => ['Approved', 'Accepted'].includes(item.status)).length));
    update('Pending Approval', String(quotes.filter(item => ['Draft', 'Sent', 'Negotiation'].includes(item.status)).length));
  }

  function fillQuoteFromCustomer(customer) {
    if (!customer) return;
    const relatedLead = Store.list('leads', item => item.customerId === customer.id || item.name === customer.name)
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))[0];
    const elevator = Store.list('elevators', item => item.customerId === customer.id)[0];
    const site = relatedLead?.siteAddress || relatedLead?.site || elevator?.siteAddress || elevator?.site || customer.siteAddress || customer.city || '';
    document.getElementById('quote-site-v2').value = site;
    const liftType = relatedLead?.liftType || elevator?.liftType || '';
    const liftSelect = document.getElementById('quote-lift-v2');
    if (liftSelect && liftType) {
      const normalized = liftType.toLowerCase().replace(/[^a-z0-9]/g, '');
      const option = [...liftSelect.options].find(item => item.textContent.toLowerCase().replace(/[^a-z0-9]/g, '').includes(normalized))
        || [...liftSelect.options].find(item => normalized.includes(item.textContent.toLowerCase().replace(/[^a-z0-9]/g, '')));
      if (option) liftSelect.value = option.value;
    }
    const stops = relatedLead?.stops || elevator?.stops || 0;
    document.getElementById('quote-floors-v2').value = stops ? `G + ${Math.max(Number(stops) - 1, 0)}` : '';
    document.getElementById('quote-cap-v2').value = relatedLead?.capacity || elevator?.capacity || '';
  }

  function populateQuotationCustomers() {
    const select = document.getElementById('quote-customer-v2');
    if (!select) return;
    select.innerHTML = '<option value="">Select customer</option>' + Store.list('customers')
      .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')))
      .map(customer => `<option value="${escapeHtml(customer.id)}">${escapeHtml(customer.name)}</option>`).join('');
    select.onchange = () => {
      const customer = Store.get('customers', select.value);
      document.getElementById('quote-site-v2').value = '';
      document.getElementById('quote-floors-v2').value = '';
      document.getElementById('quote-cap-v2').value = '';
      const lift = document.getElementById('quote-lift-v2');
      if (lift?.options.length) lift.value = lift.options[0].value;
      if (customer) fillQuoteFromCustomer(customer);
    };
  }

  function prefillQuoteFromLead(lead) {
    if (!lead) return;
    const customer = Store.get('customers', lead.customerId) || Store.list('customers', item => item.name === (lead.customer || lead.name))[0];
    const customerSelect = document.getElementById('quote-customer-v2');
    if (customerSelect && customer) {
      customerSelect.value = customer.id;
      customerSelect.disabled = true;
    }
    if (customer) fillQuoteFromCustomer(customer);
    else {
      document.getElementById('quote-site-v2').value = lead.siteAddress || lead.site || lead.city || '';
      document.getElementById('quote-floors-v2').value = lead.stops ? `G + ${Number(lead.stops) - 1}` : '';
      document.getElementById('quote-cap-v2').value = lead.capacity || '';
    }
    if (customer && (lead.siteAddress || lead.site || lead.city)) document.getElementById('quote-site-v2').value = lead.siteAddress || lead.site || lead.city;
    const liftSelect = document.getElementById('quote-lift-v2');
    if (liftSelect && lead.liftType) {
      const normalized = lead.liftType.toLowerCase().replace(/[^a-z0-9]/g, '');
      const option = [...liftSelect.options].find(item => item.textContent.toLowerCase().replace(/[^a-z0-9]/g, '').includes(normalized))
        || [...liftSelect.options].find(item => normalized.includes(item.textContent.toLowerCase().replace(/[^a-z0-9]/g, '')));
      if (option) liftSelect.value = option.value;
    }
    if (lead.stops) document.getElementById('quote-floors-v2').value = `G + ${Number(lead.stops) - 1}`;
    if (lead.capacity) document.getElementById('quote-cap-v2').value = lead.capacity;
    document.getElementById('quote-status-v3').value = 'Draft';
  }

  function saveQuoteToStore() {
    const form = document.getElementById('new-quote-form-v2');
    const leadId = getPageParam('leadId');
    const lead = leadId ? Store.get('leads', leadId) : null;
    const customerSelect = document.getElementById('quote-customer-v2');
    const customer = Store.get('customers', customerSelect.value);
    const customerName = customer?.name || '';
    const previous = Store.list('quotations', quote => quote.leadId === leadId);
    const amount = Number(String(document.getElementById('quote-amount-v2').value).replace(/[^\d.-]/g, '')) || 0;
    const status = document.getElementById('quote-status-v3')?.value || 'Draft';
    const quote = Store.create('quotations', {
      version: `v${previous.length + 1}`, leadId: lead?.id || '', customerId: customer?.id || '',
      customer: customerName, site: document.getElementById('quote-site-v2').value.trim(),
      liftType: document.getElementById('quote-lift-v2').value,
      floors: document.getElementById('quote-floors-v2').value,
      stops: lead?.stops || parseInt(document.getElementById('quote-floors-v2').value, 10) || 0,
      capacity: document.getElementById('quote-cap-v2').value,
      quantity: Number(document.getElementById('quote-qty-v2').value) || 1,
      basic: amount, discount: 0, gst: 0, final: amount, status,
      followUpRemarks: document.getElementById('quote-remarks-v3')?.value || '',
      advanceReceived: Number(document.getElementById('quote-advance-v3')?.value) || 0,
      targetHandoverDate: document.getElementById('quote-target-v3')?.value || '', doors: lead?.doors || ''
    });
    if (lead) Store.update('leads', lead.id, { quotationId: quote.id, status: ['Converted', 'Lost'].includes(lead.status) ? lead.status : 'Negotiation' });
    form.reset();
    document.getElementById('new-quote-v2').close();
    renderQuotes();
  }

  function initializeQuotations() {
    const form = document.getElementById('new-quote-form-v2');
    if (!form) return;
    quoteStatusControl(form);
    populateQuotationCustomers();
    initializeProjectConversionDialog();
    window.saveQuoteV2 = saveQuoteToStore;
    renderQuotes();
    const lead = getPageParam('leadId') ? Store.get('leads', getPageParam('leadId')) : null;
    if (lead) prefillQuoteFromLead(lead);
    const detailedEditor = document.querySelector('#new-quote-v2 a[href*="quotation_editor_v2"]');
    if (detailedEditor && lead) detailedEditor.href = `quotation_editor_v2.html?leadId=${encodeURIComponent(lead.id)}`;
    if (location.hash === '#new') document.getElementById('new-quote-v2').showModal();
  }

  function convertQuotationToOrder(quoteId) {
    const quote = Store.get('quotations', quoteId);
    if (!quote || quote.status !== 'Approved') return;
    if (quote.projectId) {
      location.href = `project_detail_v2.html?id=${encodeURIComponent(quote.projectId)}`;
      return;
    }
    const dialog = document.getElementById('convert-project-dialog');
    if (!dialog) return;
    dialog.dataset.quoteId = quote.id;
    document.getElementById('convert-quote-summary').textContent = `${quote.id} ${quote.version || 'v1'} · ${quote.customer} · ${quote.liftType} · ${formatMoney(quote.final)}`;
    dialog.dataset.quoteAmount = String(Number(quote.final || 0));
    const employees = document.getElementById('convert-employee-select');
    employees.innerHTML = '<option value="">Select an employee to assign...</option>' + Store.list('users').map(user => `<option value="${escapeHtml(user.id)}">${escapeHtml(user.name)} (${escapeHtml(user.role)})</option>`).join('');
    document.getElementById('convert-employees-list').innerHTML = '';
    dialog.dataset.employeeIds = '[]';
    fillConvertContractorSelect('');
    document.getElementById('convert-new-contractor-budget').value = '';
    document.getElementById('convert-contractors-list').innerHTML = '';
    dialog.dataset.assignments = '[]';
    document.getElementById('convert-quote-total').textContent = formatMoney(quote.final);
    document.getElementById('convert-contractor-total').textContent = formatMoney(0);
    const remaining = document.getElementById('convert-remaining');
    remaining.textContent = `Remaining: ${formatMoney(quote.final)}`;
    remaining.className = 'ml-2 rounded-full bg-status-success-bg px-2 py-1 text-status-success-text';
    dialog.showModal();
  }

  function createProjectFromApprovedQuote(quoteId, contractor) {
    const quote = Store.get('quotations', quoteId);
    if (!quote || quote.status !== 'Approved' || !contractor) return;
    if (quote.projectId) {
      location.href = `project_detail_v2.html?id=${encodeURIComponent(quote.projectId)}`;
      return;
    }
    const target = quote.targetHandoverDate || new Date(Date.now() + 120 * 86400000).toISOString().slice(0, 10);
    const order = Store.create('orders', {
      leadId: quote.leadId, quotationId: quote.id, customerId: quote.customerId,
      customer: quote.customer, site: quote.site, siteAddress: quote.site,
      liftType: quote.liftType, capacity: quote.capacity, stops: quote.stops,
      doors: quote.doors || '', finalValue: quote.final,
      advanceReceived: Number(quote.advanceReceived) || 0, targetHandoverDate: target,
      contractorId: contractor.id, contractorName: contractor.name, contractors: contractor.assignments || [], assignedEmployeeIds: contractor.employeeIds || [], status: 'Confirmed', projectId: ''
    });
    const project = Store.create('projects', {
      name: `${quote.customer} - ${quote.liftType || 'Elevator'}`,
      customerId: quote.customerId, customer: quote.customer, site: quote.site,
      siteAddress: quote.site, contractorId: contractor.id, contractorName: contractor.name, contractors: contractor.assignments || [], assignedEmployeeIds: contractor.employeeIds || [], projectManager: (contractor.employeeNames || [])[0] || 'Amit Kulkarni',
      leadId: quote.leadId, quotationId: quote.id, orderId: order.id,
      liftType: quote.liftType, capacity: quote.capacity, stops: quote.stops,
      doors: quote.doors || '', finalValue: quote.final,
      advanceReceived: Number(quote.advanceReceived) || 0,
      targetHandoverDate: target, plannedStart: new Date().toISOString().slice(0, 10),
      plannedEnd: target, actualStart: '', actualEnd: '', status: 'Planned'
    });
    Store.update('orders', order.id, { projectId: project.id });
    Store.update('quotations', quote.id, { orderId: order.id, projectId: project.id });
    if (quote.leadId) Store.update('leads', quote.leadId, { orderId: order.id, projectId: project.id, status: 'Converted' });
    location.href = `project_detail_v2.html?id=${encodeURIComponent(project.id)}`;
  }

  function fillConvertContractorSelect(selectedId) {
    const select = document.getElementById('convert-contractor-select');
    if (!select) return;
    const contractors = Store.list('contractors')
      .sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
    select.innerHTML = '<option value="">Select contractor...</option>'
      + contractors.map(item => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.name)}${item.category ? ` (${escapeHtml(item.category)})` : ''}</option>`).join('')
      + '<option value="__new__">+ New Contractor...</option>';
    select.value = contractors.some(item => item.id === selectedId) ? selectedId : '';
    select.dataset.contractorCount = String(contractors.length);
  }

  function initializeNewContractorDialog() {
    const dialog = document.getElementById('new-contractor-dialog');
    const form = document.getElementById('new-contractor-form');
    const fieldsList = document.getElementById('nc-fields-list');
    if (!dialog || !form || !fieldsList) return;
    const fieldRows = () => [...fieldsList.querySelectorAll('[data-nc-field-row]')];
    document.getElementById('nc-add-field').addEventListener('click', () => {
      const row = document.createElement('div');
      row.className = 'flex gap-2';
      row.dataset.ncFieldRow = '1';
      row.innerHTML = '<input data-nc-field-name type="text" placeholder="Name (e.g. GST No)" aria-label="Field name" class="h-10 w-2/5 rounded-lg border border-border px-3 text-sm"><input data-nc-field-value type="text" placeholder="Value" aria-label="Field value" class="h-10 flex-1 rounded-lg border border-border px-3 text-sm"><button type="button" data-nc-remove-field aria-label="Remove field" class="h-10 w-10 shrink-0 rounded-lg border border-border text-on-surface-muted">×</button>';
      row.querySelector('[data-nc-remove-field]').addEventListener('click', () => row.remove());
      fieldsList.append(row);
      row.querySelector('[data-nc-field-name]').focus();
    });
    document.getElementById('nc-cancel').addEventListener('click', () => dialog.close());
    document.getElementById('new-contractor-close').addEventListener('click', () => dialog.close());
    form.addEventListener('submit', event => {
      event.preventDefault();
      const name = document.getElementById('nc-name').value.trim();
      if (!name) return;
      const customFields = {};
      fieldRows().forEach(row => {
        const key = row.querySelector('[data-nc-field-name]').value.trim();
        const value = row.querySelector('[data-nc-field-value]').value.trim();
        if (key) customFields[key] = value;
      });
      const contractor = Store.create('contractors', {
        name,
        mobile: document.getElementById('nc-mobile').value.trim(),
        address: document.getElementById('nc-address').value.trim(),
        category: document.getElementById('nc-category').value,
        customFields
      });
      form.reset();
      fieldsList.innerHTML = '';
      dialog.close();
      fillConvertContractorSelect(contractor.id);
      const budget = document.getElementById('convert-new-contractor-budget');
      if (budget) budget.focus();
    });
  }

  function initializeProjectConversionDialog() {
    const dialog = document.getElementById('convert-project-dialog');
    const form = document.getElementById('convert-project-form');
    const select = document.getElementById('convert-contractor-select');
    if (!dialog || !form || !select) return;
    initializeNewContractorDialog();
    const employeeSelect = document.getElementById('convert-employee-select');
    select.addEventListener('change', () => {
      if (select.value === '__new__') {
        select.value = '';
        document.getElementById('new-contractor-dialog').showModal();
      } else if (select.value) {
        document.getElementById('convert-new-contractor-category').value = Store.get('contractors', select.value)?.category || 'Installation';
      }
    });
    const assignments = () => JSON.parse(dialog.dataset.assignments || '[]');
    const updateBudget = () => {
      const total = assignments().reduce((sum, item) => sum + Number(item.budget || 0), 0);
      const quoteAmount = Number(dialog.dataset.quoteAmount || 0);
      document.getElementById('convert-contractor-total').textContent = formatMoney(total);
      const remaining = document.getElementById('convert-remaining');
      const balance = quoteAmount - total;
      remaining.textContent = `${balance >= 0 ? 'Remaining' : 'Over budget'}: ${formatMoney(Math.abs(balance))}`;
      remaining.className = `ml-2 rounded-full px-2 py-1 ${balance >= 0 ? 'bg-status-success-bg text-status-success-text' : 'bg-status-danger-bg text-status-danger-text'}`;
    };
    const renderAssignments = () => {
      const rows = assignments();
      document.getElementById('convert-contractors-list').innerHTML = rows.length ? rows.map((item, index) => `<div class="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3 py-2"><div class="flex min-w-0 flex-1 items-center gap-2"><span class="truncate text-sm font-medium">${escapeHtml(item.name)}</span><span class="shrink-0 rounded-md bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-on-surface-muted">${escapeHtml(item.category || 'Other')}</span></div><div class="flex shrink-0 items-center gap-2"><div class="relative"><span class="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-on-surface-muted">₹</span><input data-contractor-budget="${escapeHtml(item.id)}" type="number" min="0" step="500" value="${Number(item.budget || 0)}" aria-label="Budget for ${escapeHtml(item.name)}" class="h-8 w-28 rounded-md border border-border py-1 pl-6 pr-2 text-sm tabular-nums"></div><button type="button" data-remove-contractor="${escapeHtml(item.id)}" data-index="${index}" class="px-2 text-on-surface-muted" aria-label="Remove ${escapeHtml(item.name)}">×</button></div></div>`).join('') : '<div class="rounded-lg border border-dashed border-border p-3 text-center text-xs text-on-surface-muted">No contractors added yet. Select or enter a contractor above.</div>';
      document.querySelectorAll('[data-contractor-budget]').forEach(input => input.addEventListener('input', () => { const rows = assignments(); const row = rows.find(item => item.id === input.dataset.contractorBudget); if (row) row.budget = Number(input.value) || 0; dialog.dataset.assignments = JSON.stringify(rows); updateBudget(); }));
      document.querySelectorAll('[data-remove-contractor]').forEach(button => button.addEventListener('click', () => { const rows = assignments(); rows.splice(Number(button.dataset.index), 1); dialog.dataset.assignments = JSON.stringify(rows); renderAssignments(); }));
      updateBudget();
    };
    document.getElementById('convert-employee-add').addEventListener('click', () => {
      if (!employeeSelect.value) return;
      const user = Store.get('users', employeeSelect.value); const ids = JSON.parse(dialog.dataset.employeeIds || '[]');
      if (!ids.includes(user.id)) ids.push(user.id);
      dialog.dataset.employeeIds = JSON.stringify(ids); employeeSelect.value = '';
      document.getElementById('convert-employees-list').innerHTML = ids.map(id => { const person = Store.get('users', id); return `<span class="rounded-full bg-surface-subtle px-3 py-1 font-caption text-caption-sm">${escapeHtml(person?.name || '')} <button type="button" data-remove-employee="${escapeHtml(id)}" aria-label="Remove employee">×</button></span>`; }).join('');
      document.querySelectorAll('[data-remove-employee]').forEach(button => button.addEventListener('click', () => { dialog.dataset.employeeIds = JSON.stringify(JSON.parse(dialog.dataset.employeeIds || '[]').filter(id => id !== button.dataset.removeEmployee)); button.closest('span').remove(); }));
    });
    document.getElementById('convert-contractor-add').addEventListener('click', () => {
      const category = document.getElementById('convert-new-contractor-category').value;
      const budgetInput = document.getElementById('convert-new-contractor-budget');
      const existing = select.value && select.value !== '__new__' ? Store.get('contractors', select.value) : null;
      if (!existing) { select.focus(); return; }
      const rows = assignments();
      if (!rows.some(row => row.id === existing.id)) rows.push({ id: existing.id, name: existing.name, category, budget: Number(budgetInput.value) || 0, phone: existing.mobile || existing.phone || '', address: existing.address || '' });
      budgetInput.value = '';
      select.value = '';
      dialog.dataset.assignments = JSON.stringify(rows); renderAssignments();
    });
    document.getElementById('convert-project-close').addEventListener('click', () => dialog.close());
    document.getElementById('convert-project-cancel').addEventListener('click', () => dialog.close());
    form.addEventListener('submit', event => {
      event.preventDefault();
      const quoteId = dialog.dataset.quoteId;
      const rows = assignments(); if (!rows.length) { select.focus(); return; }
      const contractors = rows.map(item => {
        const contractor = Store.get('contractors', item.id) || Store.create('contractors', { name: item.name, category: item.category, phone: item.phone, address: item.address });
        return { ...item, id: contractor.id };
      });
      const employeeIds = JSON.parse(dialog.dataset.employeeIds || '[]');
      const contractor = { ...contractors[0], assignments: contractors, employeeIds, employeeNames: employeeIds.map(id => Store.get('users', id)?.name).filter(Boolean) };
      dialog.close();
      createProjectFromApprovedQuote(quoteId, contractor);
    });
  }

  function initializeQuotationEditor() {
    if (!location.pathname.includes('quotation_editor_v2')) return;
    const quoteId = getPageParam('id');
    const quote = quoteId ? Store.get('quotations', quoteId) : null;
    const leadId = getPageParam('leadId');
    const lead = !quote && leadId ? Store.get('leads', leadId) : null;
    const leadCustomer = lead ? Store.get('customers', lead.customerId) : null;
    const main = document.querySelector('main');
    if ((quote || lead) && main) {
      const heading = main.querySelector('h1');
      if (heading) heading.textContent = quote ? `Detailed Quotation Editor - ${quote.id} ${quote.version || 'v1'}` : `Detailed Quotation Editor - New Quote for ${leadCustomer?.name || lead.name}`;
      const fields = main.querySelectorAll('article input[type="text"]');
      const defaults = quote
        ? [quote.customer, quote.site, `${quote.capacity || ''} ${quote.liftType || ''}`, quote.floors || `Stops: ${quote.stops || ''}`, '', '']
        : [leadCustomer?.name || lead.name, lead.siteAddress || lead.site || leadCustomer?.siteAddress || lead.city, `${lead.capacity || ''} ${lead.liftType || ''}`, `Stops: ${lead.stops || ''}`, lead.doors || '', ''];
      defaults.forEach((value, index) => { if (fields[index] && value) fields[index].value = quote?.technicalSpecs?.[index] || value; });
      const terms = main.querySelector('textarea');
      if (terms && quote?.terms) terms.value = quote.terms;
      const assign = (id, value) => { const input = document.getElementById(id); if (input && value != null) input.value = value; };
      assign('q-basic', quote?.basic || 0); assign('q-disc', quote?.discount || 0); assign('q-gst', quote?.gst ?? 18);
      if (typeof window.calcQuoteTotal === 'function') window.calcQuoteTotal();
    }
    const pricing = main?.querySelector('article:last-child');
    if (pricing && !document.getElementById('quote-editor-status-v3')) {
      const block = document.createElement('div');
      block.innerHTML = `<label class="block font-caption text-caption-sm mb-gutter-xs" for="quote-editor-status-v3">Quotation Status</label><select id="quote-editor-status-v3" class="w-full rounded border border-border px-gutter-md py-gutter-sm font-body text-body-md"><option>Draft</option><option>Sent</option><option>Negotiation</option><option>Approved</option><option>Rejected</option></select><label class="block font-caption text-caption-sm mt-gutter-md mb-gutter-xs" for="quote-editor-remarks-v3">Follow-up remarks</label><textarea id="quote-editor-remarks-v3" rows="2" class="w-full rounded border border-border px-gutter-md py-gutter-sm font-body text-body-md"></textarea>`;
      pricing.querySelector('h2')?.after(block);
      document.getElementById('quote-editor-status-v3').value = quote?.status || 'Draft';
      document.getElementById('quote-editor-remarks-v3').value = quote?.followUpRemarks || '';
    }
    const save = [...(main?.querySelectorAll('button') || [])].find(button => button.textContent.includes('Save Quotation'));
    if (save && (quote || lead)) {
      save.onclick = null;
      save.addEventListener('click', event => {
      event.preventDefault();
      const basic = Number(document.getElementById('q-basic').value) || 0;
      const discount = Number(document.getElementById('q-disc').value) || 0;
      const gst = Number(document.getElementById('q-gst').value) || 0;
      const net = Math.max(0, basic - discount);
      const final = Math.round(net * (1 + gst / 100));
      const fields = [...main.querySelectorAll('article input[type="text"]')].map(input => input.value);
      const terms = main.querySelector('textarea')?.value || '';
      const currentLeadId = quote?.leadId || lead?.id || '';
      const priorVersions = Store.list('quotations', item => currentLeadId ? item.leadId === currentLeadId : false);
      const { id, createdAt, updatedAt, createdBy, ...versionData } = quote || {};
      const customerName = quote?.customer || leadCustomer?.name || lead?.name || fields[0] || '';
      const customer = quote?.customerId ? Store.get('customers', quote.customerId) : lead?.customerId ? Store.get('customers', lead.customerId) : null;
      const quoteData = {
        ...versionData,
        leadId: currentLeadId, customerId: quote?.customerId || lead?.customerId || '',
        customer: customer?.name || customerName, site: quote?.site || lead?.siteAddress || lead?.site || fields[1],
        liftType: quote?.liftType || lead?.liftType || fields[2],
        capacity: quote?.capacity || lead?.capacity || '', stops: quote?.stops || lead?.stops || 0,
        doors: quote?.doors || lead?.doors || '',
        version: quote?.version || `v${priorVersions.length + 1}`,
        basic, discount, gst, final,
        status: document.getElementById('quote-editor-status-v3').value,
        followUpRemarks: document.getElementById('quote-editor-remarks-v3').value,
        technicalSpecs: fields, terms
      };
      const revised = quote ? Store.update('quotations', quote.id, quoteData) : Store.create('quotations', quoteData);
      if (currentLeadId) {
        const currentLead = Store.get('leads', currentLeadId);
        Store.update('leads', currentLeadId, { quotationId: revised.id, status: ['Converted', 'Lost'].includes(currentLead?.status) ? currentLead.status : 'Negotiation' });
      }
      location.href = 'quotations_v2.html';
      });
    }
  }

  const MILESTONE_SECTIONS = {
    'Site readiness': 'C', 'Material dispatch': 'D', 'Material received': 'D',
    'Guide rail': 'F', 'Machine': 'F', 'Car & counterweight': 'F', 'Door': 'F',
    'Electrical': 'G', 'Wiring': 'G', 'Testing & commissioning': 'H',
    'Statutory inspection': 'I', 'Final handover': 'I'
  };

  function projectChecklist(projectId, sectionId) {
    return Store.list('checklistItems', item => item.projectId === projectId && (!sectionId || item.sectionId === sectionId));
  }

  function sectionPercent(projectId, sectionId) {
    const items = projectChecklist(projectId, sectionId);
    return items.length ? Math.round(items.filter(item => item.done).length * 100 / items.length) : 0;
  }

  function updateProjectMilestones(projectId) {
    Store.list('milestones', item => item.projectId === projectId).forEach(milestone => {
      const percent = sectionPercent(projectId, MILESTONE_SECTIONS[milestone.name] || milestone.sectionId);
      const completed = percent === 100;
      const delayed = !completed && milestone.plannedDate && milestone.plannedDate < new Date().toISOString().slice(0, 10);
      const status = delayed ? 'Delayed' : completed ? 'Done' : percent ? 'In progress' : 'Pending';
      if (milestone.status !== status) Store.update('milestones', milestone.id, { status });
    });
  }

  function renderProjectOverview(project) {
    const assignedEngineers = (project.assignedEmployeeIds || [])
      .map(id => Store.get('users', id)?.name)
      .filter(Boolean);
    const assignedContractors = (project.contractors || [])
      .map(item => typeof item === 'string' ? Store.get('contractors', item)?.name || item : item?.name || Store.get('contractors', item?.id)?.name)
      .filter(Boolean);
    const primaryContractor = project.contractorName || Store.get('contractors', project.contractorId)?.name;
    if (primaryContractor && !assignedContractors.includes(primaryContractor)) assignedContractors.unshift(primaryContractor);
    const supervisor = project.supervisorId ? Store.get('users', project.supervisorId)?.name : '';
    const advanceReceived = Number(project.advanceReceived) || 0;
    const orderValue = Number(project.finalValue) || 0;
    const fields = [
      ['Company', 'VTS LiftCare'], ['Customer', project.customer || Store.get('customers', project.customerId)?.name], ['Site Address', project.siteAddress || project.site],
      ['Project Manager', project.projectManager],
      ['Assigned Contractor(s)', assignedContractors.join(', ') || 'Not assigned'],
      ['Lift Type / Capacity', `${project.liftType || '-'}${project.capacity ? ` / ${project.capacity}` : ''}`],
      ['No. of Stops', project.stops],
      ['Assigned Engineer', assignedEngineers.join(', ') || supervisor || 'Not assigned'],
      ['Target Handover', project.targetHandoverDate], ['Order Value', formatMoney(orderValue)],
      ['Advance Received', formatMoney(advanceReceived)], ['Balance Due', formatMoney(Math.max(0, orderValue - advanceReceived))]
    ];
    document.getElementById('overview-fields').innerHTML = Array.from({ length: Math.ceil(fields.length / 4) }, (_, rowIndex) => {
      const row = fields.slice(rowIndex * 4, rowIndex * 4 + 4);
      return `<div class="grid grid-cols-1 gap-x-gutter-md sm:grid-cols-2 md:grid-cols-4">${row.map(([label, value]) =>
        `<div class="min-w-0 py-gutter-md sm:px-gutter-sm"><dt class="text-caption-sm uppercase tracking-wide text-on-surface-muted">${escapeHtml(label)}</dt><dd class="mt-1 break-words font-medium">${escapeHtml(value || '-')}</dd></div>`
      ).join('')}</div>`;
    }).join('');
    const items = projectChecklist(project.id);
    const percent = items.length ? Math.round(items.filter(item => item.done).length * 100 / items.length) : 0;
    document.getElementById('overall-progress').textContent = `${percent}%`;
    document.getElementById('overall-progress-bar').style.width = `${percent}%`;
    const progressStatus = document.getElementById('overview-progress-status');
    progressStatus.textContent = project.status === 'Handed over' ? 'Handed over' : ['Ongoing', 'In progress', 'Confirmed'].includes(project.status) ? 'Active' : project.status;
    const progressStatusStyle = project.status === 'Delayed' ? 'border-rose-200 bg-rose-50 text-rose-700' : project.status === 'Planned' ? 'border-amber-200 bg-amber-50 text-amber-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700';
    progressStatus.className = `rounded-full border px-2.5 py-1 text-caption-sm font-medium ${progressStatusStyle}`;
    document.getElementById('planned-actual-dates').textContent = `Planned: ${project.plannedStart || '-'} to ${project.plannedEnd || project.targetHandoverDate || '-'} · Actual: ${project.actualStart || '-'} to ${project.actualEnd || '-'}`;
    const links = [
      ['Lead', project.leadId, project.leadId ? `lead_details_v2.html?id=${encodeURIComponent(project.leadId)}` : ''],
      ['Quotation', project.quotationId, project.quotationId ? `quotation_editor_v2.html?id=${encodeURIComponent(project.quotationId)}` : ''],
      ['Order', project.orderId, ''], ['Elevator', project.elevatorId, project.elevatorId ? `elevator_detail_lft_0025_v2.html?id=${encodeURIComponent(project.elevatorId)}` : ''],
      ['AMC', project.amcContractId, project.amcContractId ? `amc_v2.html?projectId=${encodeURIComponent(project.id)}` : '']
    ];
    document.getElementById('linked-records').innerHTML = links.map(([label, id, href]) =>
      id ? `<a class="text-primary underline" href="${href || '#'}">${escapeHtml(label)} ${escapeHtml(id)}</a>` : `<span class="text-on-surface-muted">${escapeHtml(label)} -</span>`
    ).join('');
    const status = document.getElementById('project-status');
    status.textContent = project.status;
    status.className = `px-gutter-md py-gutter-xs rounded-full text-caption-sm ${project.status === 'Handed over' ? 'bg-status-success-bg text-status-success-text' : project.status === 'Delayed' ? 'bg-status-danger-bg text-status-danger-text' : 'bg-status-info-bg text-status-info-text'}`;
    const canHandover = sectionPercent(project.id, 'H') === 100 && sectionPercent(project.id, 'I') === 100 && project.status !== 'Handed over';
    document.getElementById('handover-button').disabled = !canHandover;
  }

  function renderChecklist(project) {
    const container = document.getElementById('checklist-sections');
    const template = globalThis.LiftCareChecklistTemplate || [];
    const expandedSections = new Set([...container.querySelectorAll('details[open]')].map(details => details.dataset.sectionId));
    container.innerHTML = template.map((section, sectionIndex) => {
      const items = projectChecklist(project.id, section.id).sort((a, b) => a.order - b.order);
      const done = items.filter(item => item.done).length;
      return `<details data-section-id="${section.id}" class="bg-surface border border-border rounded-md overflow-hidden" ${sectionIndex === 0 || expandedSections.has(section.id) ? 'open' : ''}>
        <summary class="cursor-pointer list-none p-gutter-lg flex justify-between items-center"><span class="font-medium">${section.id}. ${escapeHtml(section.title)}</span><span class="text-caption-sm text-on-surface-muted">${done}/${items.length} · ${items.length ? Math.round(done * 100 / items.length) : 0}%</span></summary>
        <div class="h-1 bg-border"><div class="h-full bg-primary" style="width:${items.length ? Math.round(done * 100 / items.length) : 0}%"></div></div>
        <div class="divide-y divide-border">${items.map(item => `<div class="p-gutter-md space-y-2" data-checklist-row="${escapeHtml(item.id)}">
          <div class="check-row">
            <label class="flex items-center gap-gutter-sm"><input data-field="done" type="checkbox" ${item.done ? 'checked' : ''} class="rounded border-border text-primary"><span class="text-body-md">${escapeHtml(item.title)}</span></label>
            <label class="text-caption-sm">Planned<input data-field="plannedDate" type="date" value="${escapeHtml(item.plannedDate)}" class="mt-1 w-full rounded border-border px-2 py-1"></label>
            <label class="text-caption-sm">Actual<input data-field="actualDate" type="date" value="${escapeHtml(item.actualDate)}" class="mt-1 w-full rounded border-border px-2 py-1"></label>
            <label class="text-caption-sm">Initials<input data-field="initials" value="${escapeHtml(item.initials)}" maxlength="6" class="mt-1 w-full rounded border-border px-2 py-1"></label>
            <label class="text-caption-sm">Status<select data-field="status" class="mt-1 w-full rounded border-border px-2 py-1"><option ${item.status === 'Pending' ? 'selected' : ''}>Pending</option><option ${item.status === 'In progress' ? 'selected' : ''}>In progress</option><option ${item.status === 'Done' ? 'selected' : ''}>Done</option></select></label>
          </div>
          <div class="check-meta">
            <label class="text-caption-sm">Photo name<input data-field="photoName" value="${escapeHtml(item.photoName)}" placeholder="photo-01.jpg" class="mt-1 w-full rounded border-border px-2 py-1"></label>
            <label class="text-caption-sm col-span-2">Remark<input data-field="remark" value="${escapeHtml(item.remark)}" class="mt-1 w-full rounded border-border px-2 py-1"></label>
          </div>
        </div>`).join('')}</div>
      </details>`;
    }).join('');
    container.querySelectorAll('[data-checklist-row] [data-field]').forEach(control => control.addEventListener('change', () => {
      const row = control.closest('[data-checklist-row]');
      const itemId = row.dataset.checklistRow;
      const values = {};
      row.querySelectorAll('[data-field]').forEach(field => { values[field.dataset.field] = field.type === 'checkbox' ? field.checked : field.value; });
      if (values.done) {
        values.status = 'Done';
        values.actualDate = values.actualDate || new Date().toISOString().slice(0, 10);
      } else if (values.status === 'Done') values.status = 'In progress';
      Store.update('checklistItems', itemId, values);
      updateProjectMilestones(project.id);
      renderProject(project.id);
    }));
  }

  function renderDailyReports(project) {
    const list = Store.list('dailyReports', item => item.projectId === project.id).sort((a, b) => b.date.localeCompare(a.date));
    document.getElementById('daily-report-list').innerHTML = list.map(report => `<article class="bg-surface border border-border rounded-md p-gutter-lg">
      <header class="flex justify-between gap-gutter-md"><strong>${escapeHtml(report.date)} · ${escapeHtml(report.location)}</strong><span>${Number(report.progress) || 0}%</span></header>
      <p class="text-caption-sm text-on-surface-muted mt-2">${escapeHtml(report.contractorName || 'No contractor')} · ${escapeHtml(report.supervisor)} · ${escapeHtml(report.team)}</p>
      <p class="mt-2"><strong>Planned:</strong> ${escapeHtml(report.plannedActivity)}</p><p><strong>Completed:</strong> ${escapeHtml(report.actualWork)}</p>
      <p><strong>Pending / delay:</strong> ${escapeHtml(report.pendingWork)}</p><p><strong>Materials:</strong> ${escapeHtml(report.materials)}</p>
      <p><strong>Photos:</strong> ${escapeHtml(report.photoRefs)}</p><p><strong>Remarks:</strong> ${escapeHtml(report.remarks)}</p><p><strong>Next day:</strong> ${escapeHtml(report.nextPlan)}</p>
    </article>`).join('') || '<p class="text-caption-sm text-on-surface-muted">No daily reports recorded.</p>';
  }

  function ensureProjectAdvancePayment(project) {
    const advance = Number(project.advanceReceived) || 0;
    if (advance <= 0) return;
    const received = Store.list('payments', item => item.projectId === project.id && item.type !== 'Contractor' && ['Received', 'Paid'].includes(item.status))
      .reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const unlistedAdvance = Math.max(0, advance - received);
    if (unlistedAdvance <= 0) return;
    Store.create('payments', {
      projectId: project.id, customerId: project.customerId, type: 'Customer', contractor: '',
      milestone: 'Project advance', amount: unlistedAdvance, paymentDate: '-', paymentMode: '',
      status: 'Received', remarks: 'Advance recorded on project; original payment details were not stored'
    });
  }

  function renderPayments(project) {
    ensureProjectAdvancePayment(project);
    const payments = Store.list('payments', item => item.projectId === project.id);
    const total = Number(project.finalValue) || 0;
    const collected = payments.filter(item => item.type !== 'Contractor' && ['Received', 'Paid'].includes(item.status)).reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const receivedTotal = Math.max(collected, Number(project.advanceReceived) || 0);
    const customerDue = Math.max(0, total - receivedTotal);
    const collectionPercent = total > 0 ? Math.min(100, Math.round(receivedTotal * 100 / total)) : 0;
    const contractorPayments = payments.filter(item => item.type === 'Contractor');
    const paidStatuses = ['Paid', 'Received'];
    const paidTotal = contractorPayments.filter(item => paidStatuses.includes(item.status)).reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const contractorAssignments = (project.contractors || []).map(item => {
      const record = typeof item === 'string' ? Store.get('contractors', item) : item;
      return record ? { id: record.id || '', name: record.name || Store.get('contractors', record.id)?.name || 'Contractor', budget: Number(record.budget) || 0 } : null;
    }).filter(Boolean);
    const primaryName = project.contractorName || Store.get('contractors', project.contractorId)?.name;
    if (!contractorAssignments.length && primaryName) contractorAssignments.push({ id: project.contractorId || '', name: primaryName, budget: 0 });
    contractorPayments.forEach(payment => {
      const name = payment.contractor || Store.get('contractors', payment.contractorId)?.name || 'Unassigned contractor';
      if (!contractorAssignments.some(item => item.name === name)) contractorAssignments.push({ id: payment.contractorId || '', name, budget: 0 });
    });
    const dueTotal = contractorAssignments.reduce((sum, contractor) => {
      const rows = contractorPayments.filter(payment => (payment.contractor || Store.get('contractors', payment.contractorId)?.name || '') === contractor.name);
      const paid = rows.filter(payment => paidStatuses.includes(payment.status)).reduce((amount, payment) => amount + Number(payment.amount || 0), 0);
      const scheduledDue = rows.filter(payment => !paidStatuses.includes(payment.status)).reduce((amount, payment) => amount + Number(payment.amount || 0), 0);
      return sum + (contractor.budget > 0 ? Math.max(0, contractor.budget - paid) : scheduledDue);
    }, 0);
    const contractorBudget = contractorAssignments.reduce((sum, item) => sum + item.budget, 0);
    const committedTotal = contractorPayments.reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const contractorActuals = contractorAssignments.map(contractor => ({
      contractor,
      committed: contractorPayments.filter(payment => (payment.contractor || Store.get('contractors', payment.contractorId)?.name || '') === contractor.name).reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
    }));
    const overallOverrun = contractorActuals.reduce((sum, item) => sum + (item.contractor.budget > 0 ? Math.max(0, item.committed - item.contractor.budget) : 0), 0);
    const margin = total - Math.max(contractorBudget, committedTotal);
    const marginPercent = total > 0 ? Math.round(margin * 100 / total) : 0;
    const overdue = payments.filter(item => !['Received', 'Paid'].includes(item.status) && item.dueDate && item.dueDate < new Date().toISOString().slice(0, 10)).length;
    const spendPercent = contractorBudget > 0 ? Math.min(100, Math.round(committedTotal * 100 / contractorBudget)) : 0;
    const health = overallOverrun > 0 || overdue > 0 || margin < 0 ? 'At Risk' : 'Healthy';
    document.getElementById('kpiProjectValue').textContent = formatMoney(total);
    document.getElementById('kpiCustReceived').textContent = formatMoney(receivedTotal);
    document.getElementById('kpiCustDue').textContent = formatMoney(customerDue);
    document.getElementById('collectionPctBadge').textContent = `${collectionPercent}% collected`;
    document.getElementById('collectionBar').style.width = `${collectionPercent}%`;
    document.getElementById('kpiTotalBudget').textContent = formatMoney(contractorBudget);
    document.getElementById('kpiContPaid').textContent = formatMoney(paidTotal);
    document.getElementById('kpiContDue').textContent = formatMoney(dueTotal);
    document.getElementById('contractorSpendBar').style.width = `${spendPercent}%`;
    const overBudgetBadge = document.getElementById('kpiOverBudgetBadge');
    overBudgetBadge.textContent = `Over Budget: ${formatMoney(overallOverrun)}`;
    overBudgetBadge.className = `rounded-full border px-2 py-0.5 text-caption-sm font-semibold ${overallOverrun ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`;
    document.getElementById('kpiMargin').textContent = formatMoney(margin);
    document.getElementById('kpiMargin').className = `mt-0.5 text-base font-bold tabular-nums ${margin < 0 ? 'text-rose-700' : 'text-emerald-700'}`;
    document.getElementById('kpiOverdue').textContent = String(overdue);
    document.getElementById('kpiOverdue').className = `mt-0.5 text-base font-bold tabular-nums ${overdue ? 'text-rose-700' : ''}`;
    document.getElementById('marginPercentNote').textContent = `${marginPercent}% estimated gross margin after contractor allocation`;
    const healthBadge = document.getElementById('projectHealthBadge');
    healthBadge.textContent = health;
    healthBadge.className = `rounded-full border px-2 py-0.5 text-caption-sm font-semibold ${health === 'Healthy' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-rose-200 bg-rose-50 text-rose-700'}`;
    const paymentForSelect = document.getElementById('payment-for-select');
    const currentValue = paymentForSelect.value;
    const customerName = project.customer || Store.get('customers', project.customerId)?.name || 'Customer';
    paymentForSelect.innerHTML = `<option value="customer">Customer — ${escapeHtml(customerName)}</option><optgroup label="Contractors">`
      + contractorAssignments.map(item => `<option value="contractor:${escapeHtml(encodeURIComponent(item.name))}">${escapeHtml(item.name)}</option>`).join('')
      + '</optgroup><option value="new">+ Add New Name</option>';
    if ([...paymentForSelect.options].some(option => option.value === currentValue)) paymentForSelect.value = currentValue;

    const contractorFilter = document.getElementById('payment-contractor-filter');
    const selectedContractor = contractorFilter.value;
    contractorFilter.innerHTML = '<option value="">All contractors</option><option value="customer">Customer</option>'
      + contractorAssignments.map(item => `<option value="contractor:${escapeHtml(encodeURIComponent(item.name))}">${escapeHtml(item.name)}</option>`).join('');
    if ([...contractorFilter.options].some(option => option.value === selectedContractor)) contractorFilter.value = selectedContractor;
    const searchTerm = document.getElementById('payment-history-search').value.trim().toLowerCase();
    const modeFilter = document.getElementById('payment-mode-filter').value;
    const contractorFilterValue = contractorFilter.value;
    const historyRows = payments.map(item => {
      const contractorName = item.contractor || Store.get('contractors', item.contractorId)?.name || '';
      const isContractorPayment = item.type === 'Contractor';
      const payee = isContractorPayment ? contractorName || 'Unassigned contractor' : `Customer — ${customerName}`;
      const date = item.paymentDate || item.dueDate || String(item.createdAt || item.updatedAt || '').slice(0, 10) || '-';
      return { item, payee, date, isContractorPayment };
    }).filter(({ item, payee, date, isContractorPayment }) => {
      const matchesSearch = !searchTerm || [payee, item.amount, date, item.paymentMode, item.remarks, item.status].some(value => String(value || '').toLowerCase().includes(searchTerm));
      const matchesMode = !modeFilter || item.paymentMode === modeFilter;
      const matchesContractor = !contractorFilterValue || (contractorFilterValue === 'customer' ? !isContractorPayment : `contractor:${encodeURIComponent(payee)}` === contractorFilterValue);
      return matchesSearch && matchesMode && matchesContractor;
    }).sort((a, b) => b.date.localeCompare(a.date));
    document.getElementById('payment-rows').innerHTML = historyRows.map(({ item, payee, date }) => {
      const statusTone = ['Received', 'Paid'].includes(item.status) ? 'text-emerald-700' : 'text-amber-700';
      return `<tr class="border-t border-border hover:bg-slate-50/60"><td class="px-gutter-md py-gutter-md font-medium">${escapeHtml(payee)}</td><td class="px-gutter-md py-gutter-md text-right tabular-nums">${formatMoney(item.amount)}</td><td class="px-gutter-md py-gutter-md">${escapeHtml(date)}</td><td class="px-gutter-md py-gutter-md">${escapeHtml(item.paymentMode || '-')}</td><td class="px-gutter-md py-gutter-md">${escapeHtml(item.remarks || '-')}</td><td class="px-gutter-md py-gutter-md font-medium ${statusTone}">${escapeHtml(item.status || 'Pending')}</td></tr>`;
    }).join('') || '<tr><td class="p-gutter-md text-center text-on-surface-muted" colspan="6">No payments match these filters.</td></tr>';
    const totalPaid = historyRows.filter(({ item }) => item.status === 'Paid' || (item.type !== 'Contractor' && item.status === 'Received')).reduce((sum, { item }) => sum + Number(item.amount || 0), 0);
    document.getElementById('payment-history-total').innerHTML = `<tr><td class="px-gutter-md py-gutter-md font-semibold" colspan="5">Total Received / Paid (${historyRows.length} shown)</td><td class="px-gutter-md py-gutter-md text-right font-bold tabular-nums text-emerald-700">${formatMoney(totalPaid)}</td></tr>`;
    document.getElementById('payment-modal-project').textContent = `${project.id} · ${project.name || project.customer || 'Installation Project'}`;
  }

  function renderAudit(project) {
    const rows = Store.list('auditLog', entry => entry.recordId === project.id || entry.id === project.id || entry.after?.projectId === project.id || entry.before?.projectId === project.id).sort((a,b) => (b.at || b.createdAt).localeCompare(a.at || a.createdAt));
    document.getElementById('audit-rows').innerHTML = rows.map(entry => `<tr class="border-t border-border"><td class="p-gutter-md">${new Date(entry.createdAt).toLocaleString()}</td><td class="p-gutter-md">${escapeHtml(entry.createdBy)}</td><td class="p-gutter-md">${escapeHtml(entry.action)}</td><td class="p-gutter-md">${escapeHtml(entry.entity)} / ${escapeHtml(entry.recordId)}</td></tr>`).join('') || '<tr><td class="p-gutter-md" colspan="4">No audit records yet.</td></tr>';
  }

  function renderProject(projectId) {
    const project = Store.get('projects', projectId);
    if (!project) return;
    updateProjectMilestones(projectId);
    const current = Store.get('projects', projectId);
    document.title = `${current.id} - Project Detail - LiftCare`;
    document.getElementById('project-title').textContent = `${current.id} · ${current.name || current.customer || 'Installation Project'}`;
    document.getElementById('project-subtitle').textContent = `${current.customer || ''} · ${current.site || ''}`;
    renderProjectOverview(current);
    const projectContractorSelect = document.getElementById('project-contractor-select');
    if (projectContractorSelect) {
      const selectedContractor = projectContractorSelect.value;
      const contractors = Store.list('contractors').slice().sort((a, b) => a.name.localeCompare(b.name));
      projectContractorSelect.replaceChildren(new Option('Choose contractor...', ''), ...contractors.map(item => new Option(item.name, item.id)));
      if (contractors.some(item => item.id === selectedContractor)) projectContractorSelect.value = selectedContractor;
    }
    const reportContractorSelect = document.querySelector('#daily-report-form [name="contractorId"]');
    if (reportContractorSelect) {
      const selectedContractor = reportContractorSelect.value;
      const contractors = Store.list('contractors').slice().sort((a, b) => a.name.localeCompare(b.name));
      reportContractorSelect.replaceChildren(new Option('Select contractor', ''), ...contractors.map(item => new Option(item.name, item.id)));
      if (contractors.some(item => item.id === selectedContractor)) reportContractorSelect.value = selectedContractor;
    }
    renderChecklist(current);
    renderDailyReports(current);
    renderPayments(current);
    renderAudit(current);
  }

  function initializeProjectDetail() {
    const container = document.getElementById('checklist-sections');
    if (!container) return;
    const projectId = getPageParam('id');
    const project = Store.get('projects', projectId);
    if (!project) {
      document.getElementById('project-title').textContent = 'Project not found';
      return;
    }
    document.querySelectorAll('.project-tab').forEach(button => button.addEventListener('click', () => {
      document.querySelectorAll('.project-tab').forEach(tab => tab.setAttribute('aria-selected', String(tab === button)));
      document.querySelectorAll('.project-panel').forEach(panel => panel.classList.toggle('hidden', panel.id !== `panel-${button.dataset.tab}`));
    }));
    const projectContractorForm = document.getElementById('project-contractor-form');
    projectContractorForm.addEventListener('submit', event => {
      event.preventDefault();
      const latestProject = Store.get('projects', projectId);
      const name = document.getElementById('project-contractor-new').value.trim();
      const contractorSelect = document.getElementById('project-contractor-select');
      let contractor = name
        ? Store.list('contractors', item => item.name.toLowerCase() === name.toLowerCase())[0] || Store.create('contractors', { name, category: 'Installation' })
        : Store.get('contractors', contractorSelect.value);
      if (!contractor) {
        document.getElementById('project-contractor-feedback').textContent = 'Choose an existing contractor or enter a new name.';
        return;
      }
      const assignments = Array.isArray(latestProject.contractors) ? latestProject.contractors.slice() : [];
      const alreadyAssigned = assignments.some(item => {
        const assignedName = typeof item === 'string' ? Store.get('contractors', item)?.name || item : item?.name || Store.get('contractors', item?.id)?.name;
        return assignedName?.toLowerCase() === contractor.name.toLowerCase();
      }) || latestProject.contractorId === contractor.id || latestProject.contractorName?.toLowerCase() === contractor.name.toLowerCase();
      if (!alreadyAssigned) {
        assignments.push({ id: contractor.id, name: contractor.name, category: contractor.category || 'Installation', budget: 0 });
        Store.update('projects', projectId, { contractors: assignments });
      }
      projectContractorForm.reset();
      document.getElementById('project-contractor-feedback').textContent = alreadyAssigned ? `${contractor.name} is already assigned to this project.` : `${contractor.name} assigned to this project.`;
      renderProject(projectId);
    });
    renderProject(projectId);
    window.addEventListener('storage', event => {
      if (!event.key || ['liftcare_v3_payments', 'liftcare_v3_projects', 'liftcare_v3_contractors'].includes(event.key)) {
        renderProject(projectId);
      }
    });

    const contractorSelect = document.querySelector('#daily-report-form [name="contractorId"]');
    contractorSelect.innerHTML = '<option value="">Select contractor</option>' + Store.list('contractors').map(item => `<option value="${escapeHtml(item.id)}">${escapeHtml(item.name)}</option>`).join('');
    contractorSelect.value = project.contractorId || '';
    const reportForm = document.getElementById('daily-report-form');
    reportForm.elements.date.value = new Date().toISOString().slice(0, 10);
    reportForm.addEventListener('submit', event => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(reportForm).entries());
      const contractor = Store.get('contractors', values.contractorId);
      const existing = Store.list('dailyReports', item => item.projectId === projectId && item.date === values.date)[0];
      const report = {
        projectId, site: project.site, customerId: project.customerId, date: values.date,
        contractorId: values.contractorId, contractorName: contractor?.name || '',
        supervisor: values.supervisor, location: values.location, team: values.team,
        progress: Number(values.progress) || 0, plannedActivity: values.plannedActivity,
        actualWork: values.actualWork, pendingWork: values.pendingWork,
        materials: values.materials, photoRefs: values.photoRefs, remarks: values.remarks,
        nextPlan: values.nextPlan
      };
      if (existing) Store.update('dailyReports', existing.id, report);
      else Store.create('dailyReports', report);
      reportForm.reset();
      reportForm.elements.date.value = new Date().toISOString().slice(0, 10);
      reportForm.elements.supervisor.value = project.projectManager || 'Amit Kulkarni';
      renderDailyReports(Store.get('projects', projectId));
    });

    const paymentForm = document.getElementById('payment-form');
    const paymentModal = document.getElementById('paymentModal');
    const paymentForSelect = document.getElementById('payment-for-select');
    const newPayeeWrap = document.getElementById('new-payee-wrap');
    const newPayeeInput = document.getElementById('pay-new-name');
    const updatePaymentTypeFields = () => {
      const contractorPayment = paymentForSelect.value !== 'customer';
      const isNewPayee = paymentForSelect.value === 'new';
      newPayeeWrap.classList.toggle('hidden', !isNewPayee);
      newPayeeInput.required = isNewPayee;
      const status = paymentForm.elements.status;
      const currentStatus = status.value;
      status.innerHTML = contractorPayment ? '<option>Pending</option><option>Paid</option>' : '<option>Pending</option><option>Received</option>';
      status.value = [...status.options].some(option => option.value === currentStatus) ? currentStatus : contractorPayment ? 'Paid' : 'Received';
    };
    paymentForSelect.addEventListener('change', updatePaymentTypeFields);
    updatePaymentTypeFields();
    document.getElementById('add-payment-button').addEventListener('click', () => {
      paymentForm.elements.paymentDate.value = new Date().toISOString().slice(0, 10);
      if (!paymentModal.open) paymentModal.showModal();
      paymentForSelect.focus();
    });
    const closePaymentModal = () => { if (paymentModal.open) paymentModal.close(); };
    document.getElementById('payment-modal-close').addEventListener('click', closePaymentModal);
    document.getElementById('payment-modal-cancel').addEventListener('click', closePaymentModal);
    paymentModal.addEventListener('click', event => { if (event.target === paymentModal) closePaymentModal(); });
    document.getElementById('pay-mode-select').addEventListener('change', event => {
      const remarks = document.getElementById('pay-remarks');
      remarks.placeholder = event.target.value === 'Online / UPI' ? 'UTR / Transaction ID or note...' : event.target.value === 'Cheque' ? 'Cheque No. & Bank name...' : 'Receipt no. or cash note...';
    });
    document.getElementById('payment-history-search').addEventListener('input', () => renderPayments(Store.get('projects', projectId)));
    document.getElementById('payment-mode-filter').addEventListener('change', () => renderPayments(Store.get('projects', projectId)));
    document.getElementById('payment-contractor-filter').addEventListener('change', () => renderPayments(Store.get('projects', projectId)));
    document.getElementById('reset-payment-filters').addEventListener('click', () => {
      document.getElementById('payment-history-search').value = '';
      document.getElementById('payment-mode-filter').value = '';
      document.getElementById('payment-contractor-filter').value = '';
      renderPayments(Store.get('projects', projectId));
    });
    paymentForm.addEventListener('submit', event => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(paymentForm).entries());
      const { paymentFor, payNewName, ...paymentValues } = values;
      const type = paymentFor === 'customer' ? 'Customer' : 'Contractor';
      let contractor = '';
      let contractorId = '';
      if (paymentFor.startsWith('contractor:')) {
        contractor = decodeURIComponent(paymentFor.slice('contractor:'.length));
        contractorId = Store.list('contractors', item => item.name === contractor)[0]?.id || '';
      } else if (paymentFor === 'new') {
        contractor = payNewName.trim();
        let record = Store.list('contractors', item => item.name.toLowerCase() === contractor.toLowerCase())[0];
        if (!record) record = Store.create('contractors', { name: contractor, category: 'Installation' });
        contractor = record.name;
        contractorId = record.id;
        const latestProject = Store.get('projects', projectId);
        const assignments = Array.isArray(latestProject.contractors) ? latestProject.contractors.slice() : [];
        if (!assignments.some(item => (typeof item === 'string' ? Store.get('contractors', item)?.name : item?.name || Store.get('contractors', item?.id)?.name)?.toLowerCase() === contractor.toLowerCase())) {
          assignments.push({ id: contractorId, name: contractor, budget: 0 });
          Store.update('projects', projectId, { contractors: assignments });
        }
      }
      const payment = Store.create('payments', { ...paymentValues, type, contractor, contractorId, projectId, customerId: project.customerId, amount: Number(values.amount) || 0 });
      if (payment.type !== 'Contractor' && ['Received', 'Paid'].includes(payment.status)) {
        const received = Store.list('payments', item => item.projectId === projectId && item.type !== 'Contractor' && ['Received','Paid'].includes(item.status))
          .reduce((sum, item) => sum + Number(item.amount || 0), 0);
        Store.update('projects', projectId, { advanceReceived: Math.max(Number(project.advanceReceived) || 0, received) });
      }
      closePaymentModal();
      paymentForm.reset();
      paymentForSelect.value = 'customer';
      updatePaymentTypeFields();
      renderProject(projectId);
    });

    document.getElementById('handover-button').addEventListener('click', () => {
      const latest = Store.get('projects', projectId);
      if (sectionPercent(projectId, 'H') < 100 || sectionPercent(projectId, 'I') < 100 || latest.status === 'Handed over') return;
      const elevator = Store.create('elevators', {
        id: latest.elevatorId || undefined, customerId: latest.customerId, projectId,
        site: latest.site, siteAddress: latest.siteAddress, liftType: latest.liftType,
        capacity: latest.capacity, stops: latest.stops, doors: latest.doors,
        status: 'Active', handoverDate: new Date().toISOString().slice(0, 10)
      });
      const amc = Store.create('amcContracts', {
        customerId: latest.customerId, projectId, elevatorId: elevator.id,
        customer: latest.customer, status: 'Draft', startDate: new Date().toISOString().slice(0, 10),
        endDate: '', pmFrequency: 'Monthly', amcType: 'Comprehensive', amount: 0
      });
      Store.update('projects', projectId, {
        status: 'Handed over', actualEnd: new Date().toISOString().slice(0, 10),
        elevatorId: elevator.id, amcContractId: amc.id
      });
      renderProject(projectId);
    });
  }

  function getProjectProgress(projectId) {
    const items = projectChecklist(projectId);
    return items.length ? Math.round(items.filter(item => item.done).length * 100 / items.length) : 0;
  }

  function getProjectStatus(project) {
    if (project.status === 'Handed over') return 'Handed over';
    const target = project.targetHandoverDate || project.plannedEnd;
    if (target && target < new Date().toISOString().slice(0, 10)) return 'Delayed';
    if (Store.list('milestones', item => item.projectId === project.id && item.status === 'Delayed').length) return 'At risk';
    if (getProjectProgress(project.id) > 0) return 'Ongoing';
    return project.status === 'Planned' ? 'Planned' : 'Ongoing';
  }

  function renderProjectsList() {
    const tbody = document.getElementById('proj-tbody');
    if (!tbody) return;
    const projects = Store.listForUser('projects').sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const completedProjects = projects.filter(project => getProjectStatus(project) === 'Handed over').length;
    const ongoingProjects = projects.filter(project => getProjectStatus(project) !== 'Handed over').length;
    const totalKpi = document.getElementById('projects-kpi-total');
    const ongoingKpi = document.getElementById('projects-kpi-ongoing');
    const completedKpi = document.getElementById('projects-kpi-completed');
    if (totalKpi) totalKpi.textContent = String(projects.length);
    if (ongoingKpi) ongoingKpi.textContent = String(ongoingProjects);
    if (completedKpi) completedKpi.textContent = String(completedProjects);
    tbody.innerHTML = projects.map(project => {
      const progress = getProjectProgress(project.id);
      const status = getProjectStatus(project);
      return `<tr data-project-id="${escapeHtml(project.id)}" data-status="${escapeHtml(status)}" class="cursor-pointer hover:bg-surface-subtle">
        <td class="px-gutter-lg py-gutter-md text-primary font-medium">${escapeHtml(project.id)}</td>
        <td class="px-gutter-lg py-gutter-md">${escapeHtml(project.customer)}</td>
        <td class="px-gutter-lg py-gutter-md">${escapeHtml(project.site)}</td>
        <td class="px-gutter-lg py-gutter-md">${escapeHtml(project.projectManager)}</td>
        <td class="px-gutter-lg py-gutter-md"><div class="flex items-center gap-gutter-sm"><div class="w-24 h-2 bg-border rounded-full overflow-hidden"><div class="h-full bg-primary" style="width:${progress}%"></div></div><span class="text-caption-sm">${progress}%</span></div></td>
        <td class="px-gutter-lg py-gutter-md">${escapeHtml(status)}</td>
        <td class="px-gutter-lg py-gutter-md">${escapeHtml(project.targetHandoverDate || project.plannedEnd || '-')}</td>
      </tr>`;
    }).join('');
    tbody.querySelectorAll('tr[data-project-id]').forEach(row => row.addEventListener('click', () => {
      location.href = `project_detail_v2.html?id=${encodeURIComponent(row.dataset.projectId)}`;
    }));
    const projectRows = [...tbody.querySelectorAll('tr[data-project-id]')];
    const setOptions = (selectId, label, values) => {
      const select = document.getElementById(selectId);
      if (!select) return;
      const selected = select.value;
      select.replaceChildren(new Option(label, ''), ...[...new Set(values.filter(Boolean))].sort().map(value => new Option(value, value)));
      if ([...select.options].some(option => option.value === selected)) select.value = selected;
    };
    setOptions('proj-manager-filter', 'All managers', projectRows.map(row => row.cells[3]?.textContent.trim()));
    setOptions('proj-status-filter', 'All statuses', projectRows.map(row => row.dataset.status));
    if (typeof window.applyProjectFilters === 'function') window.applyProjectFilters();
    const quoteSelect = document.getElementById('proj-quote-v2');
    if (quoteSelect && quoteSelect.options.length <= 1) {
      Store.list('quotations', quote => quote.status === 'Approved').forEach(quote => {
        const option = document.createElement('option');
        option.value = quote.id;
        option.textContent = `${quote.id} - ${quote.customer} - ${formatMoney(quote.final)}`;
        quoteSelect.append(option);
      });
      quoteSelect.addEventListener('change', () => {
        const quote = Store.get('quotations', quoteSelect.value);
        if (!quote) return;
        document.getElementById('proj-cust-v2').value = quote.customer;
        document.getElementById('proj-name-v2').value = `${quote.customer} - ${quote.liftType || 'Installation'}`;
        document.getElementById('proj-site-v3').value = quote.site || '';
        document.getElementById('proj-start-v2').value = new Date().toISOString().slice(0, 10);
      });
    }
  }

  function saveManualProject() {
    const form = document.getElementById('new-proj-form-v2');
    const quote = Store.get('quotations', document.getElementById('proj-quote-v2').value);
    const customerName = document.getElementById('proj-cust-v2').value.trim();
    const site = quote?.site || document.getElementById('proj-site-v3').value.trim();
    const customer = quote?.customerId ? Store.get('customers', quote.customerId) : findOrCreateCustomer({ name: customerName, site: site || customerName, siteAddress: site });
    const start = document.getElementById('proj-start-v2').value;
    const end = document.getElementById('proj-end-v2').value;
    const project = Store.create('projects', {
      name: document.getElementById('proj-name-v2').value.trim(),
      customer: customerName,
      customerId: customer?.id || '', site, siteAddress: site,
      projectManager: Store.getRole() === 'Project Manager' ? 'Current User' : 'Amit Kulkarni',
      leadId: quote?.leadId || '', quotationId: quote?.id || '', orderId: quote?.orderId || '',
      liftType: quote?.liftType || '', capacity: quote?.capacity || '', stops: quote?.stops || 0,
      doors: quote?.doors || '', finalValue: quote?.final || 0,
      advanceReceived: quote?.advanceReceived || 0, targetHandoverDate: end,
      plannedStart: start, plannedEnd: end, status: 'Planned'
    });
    if (quote) Store.update('quotations', quote.id, { projectId: project.id });
    form.reset();
    document.getElementById('new-proj-v2').close();
    renderProjectsList();
  }

  function renderModernizations() {
    const tbody = document.getElementById('mod-tbody');
    if (!tbody) return;
    const rows = Store.list('modernizations').slice().reverse();
    if (!rows.length) {
      tbody.innerHTML = '<tr><td colspan="6" class="px-gutter-lg py-gutter-xl text-center font-body text-body-md text-on-surface-muted">No modernization records yet. Use “New Modernization” to add one.</td></tr>';
      return;
    }
    const statusClasses = {
      'Site Assessment': 'bg-status-warning-bg text-status-warning-text',
      'In Progress': 'bg-status-info-bg text-status-info-text',
      Completed: 'bg-status-success-bg text-status-success-text'
    };
    tbody.innerHTML = rows.map(item => `<tr>
      <td class="px-gutter-lg py-gutter-md font-body text-body-md text-primary font-medium tabular-nums">${escapeHtml(item.id)}</td>
      <td class="px-gutter-lg py-gutter-md font-body text-body-md">${escapeHtml(item.customer)}</td>
      <td class="px-gutter-lg py-gutter-md font-body text-body-md text-primary tabular-nums">${escapeHtml(item.elevatorId)}</td>
      <td class="px-gutter-lg py-gutter-md font-body text-body-md">${escapeHtml(item.requirement)}</td>
      <td class="px-gutter-lg py-gutter-md font-body text-body-md tabular-nums">${item.budget ? `₹ ${escapeHtml(Number(item.budget).toLocaleString('en-IN'))}` : '—'}</td>
      <td class="px-gutter-lg py-gutter-md"><span class="px-gutter-sm py-gutter-xs rounded-full ${statusClasses[item.status] || 'bg-surface-subtle text-on-surface-muted'} font-caption text-caption-sm">${escapeHtml(item.status)}</span></td>
    </tr>`).join('');
    const modRows = [...tbody.querySelectorAll('tr')].filter(row => row.cells.length >= 6);
    const modStatusFilter = document.getElementById('mod-status-filter');
    if (modStatusFilter) {
      const selected = modStatusFilter.value;
      const values = [...new Set(modRows.map(row => row.cells[5]?.textContent.trim()).filter(Boolean))].sort();
      modStatusFilter.replaceChildren(new Option('All statuses', ''), ...values.map(value => new Option(value, value)));
      if (values.includes(selected)) modStatusFilter.value = selected;
    }
    if (typeof window.applyModernizationFilters === 'function') window.applyModernizationFilters();
  }

  function saveModernization() {
    const form = document.getElementById('new-mod-form-v2');
    if (!form?.reportValidity()) return;
    const customer = document.getElementById('mod-cust-v2').value.trim();
    const elevatorId = document.getElementById('mod-elev-v2').value.trim();
    const requirement = document.getElementById('mod-req-v2').value.trim();
    const budget = Number(String(document.getElementById('mod-budget-v2').value).replace(/[₹,\s]/g, '')) || 0;
    const status = document.getElementById('mod-status-v2').value;
    Store.create('modernizations', { customer, elevatorId, requirement, budget, status });
    form.reset();
    document.getElementById('new-mod-v2').close();
    renderModernizations();
  }

  function initializeProjectsList() {
    if (!document.getElementById('proj-tbody')) return;
    window.saveProjV2 = saveManualProject;
    window.saveModV2 = saveModernization;
    renderProjectsList();
    renderModernizations();
    document.querySelectorAll('.proj-tab').forEach(button => {
      const label = button.textContent.trim();
      if (label === 'In Progress') button.textContent = 'Ongoing';
      if (label === 'Done') button.textContent = 'Handed over';
    });
  }

  function redirectLegacyProjectForm() {
    if (location.pathname.includes('new_project_v2')) location.replace('projects_v2.html');
  }

  function renderAmcModule() {
    const body = document.getElementById('amc-tbody');
    if (!body) return;
    body.innerHTML = Store.list('amcContracts').map(contract => {
      const end = contract.endDate || 'To be set';
      return `<tr data-status="${escapeHtml(contract.status)}">
        <td class="px-gutter-lg py-gutter-md text-primary font-medium">${escapeHtml(contract.id)}</td>
        <td class="px-gutter-lg py-gutter-md">${escapeHtml(contract.customer)}</td>
        <td class="px-gutter-lg py-gutter-md"><a class="text-primary underline" href="elevator_detail_lft_0025_v2.html?id=${encodeURIComponent(contract.elevatorId)}">${escapeHtml(contract.elevatorId || '-')}</a></td>
        <td class="px-gutter-lg py-gutter-md">${escapeHtml(contract.amcType)} · ${escapeHtml(contract.pmFrequency)}</td>
        <td class="px-gutter-lg py-gutter-md">${escapeHtml(end)}</td>
        <td class="px-gutter-lg py-gutter-md">${formatMoney(contract.amount)}</td>
        <td class="px-gutter-lg py-gutter-md">${escapeHtml(contract.status)}</td>
      </tr>`;
    }).join('');
    const amcRows = [...body.querySelectorAll('tr')];
    const typeFilter = document.getElementById('amc-type-filter');
    const statusFilter = document.getElementById('amc-status-filter');
    [[typeFilter, 'All types', row => row.cells[3]?.textContent.trim().split(' · ')[0]], [statusFilter, 'All statuses', row => row.dataset.status]].forEach(([select, label, valueForRow]) => {
      if (!select) return;
      const selected = select.value;
      const values = [...new Set(amcRows.map(valueForRow).filter(Boolean))].sort();
      select.replaceChildren(new Option(label, ''), ...values.map(value => new Option(value, value)));
      if (values.includes(selected)) select.value = selected;
    });
    if (typeof window.applyAmcFilters === 'function') window.applyAmcFilters();
    const scheduleBody = document.querySelector('#panel-schedule tbody');
    if (scheduleBody) scheduleBody.innerHTML = Store.list('pmVisits').map(visit => {
      const elevator = Store.get('elevators', visit.elevatorId);
      return `<tr><td class="px-gutter-lg py-gutter-md">${escapeHtml(visit.date)}</td><td class="px-gutter-lg py-gutter-md"><a class="text-primary" href="elevator_detail_lft_0025_v2.html?id=${encodeURIComponent(visit.elevatorId)}">${escapeHtml(visit.elevatorId)}</a></td><td class="px-gutter-lg py-gutter-md">${escapeHtml(elevator?.site || '')}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(visit.technician || '')}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(visit.status)}</td></tr>`;
    }).join('');
    if (typeof window.applyAmcTableFilters === 'function') window.applyAmcTableFilters('schedule');
    const visitsBody = document.querySelector('#panel-visits tbody');
    if (visitsBody) visitsBody.innerHTML = Store.list('pmVisits').slice().reverse().map(visit => `<tr data-status="${escapeHtml(visit.status)}"><td class="px-gutter-lg py-gutter-md text-primary">${escapeHtml(visit.id)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(visit.date)}</td><td class="px-gutter-lg py-gutter-md"><a href="elevator_detail_lft_0025_v2.html?id=${encodeURIComponent(visit.elevatorId)}">${escapeHtml(visit.elevatorId)}</a></td><td class="px-gutter-lg py-gutter-md">${escapeHtml(visit.technician)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(visit.remarks || visit.status)}</td></tr>`).join('');
    if (typeof window.applyAmcTableFilters === 'function') window.applyAmcTableFilters('visits');
    const active = Store.list('amcContracts', item => item.status === 'Active').length;
    const due = Store.list('amcContracts', item => item.endDate && item.endDate <= new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)).length;
    const completed = Store.list('pmVisits', item => item.status === 'Completed').length;
    const totalVisits = Store.list('pmVisits').length;
    const values = { 'Active AMC': active, 'Renewals Due': due, 'PM Compliance (Month)': `${totalVisits ? Math.round(completed * 100 / totalVisits) : 0}%` };
    document.querySelectorAll('main article').forEach(article => {
      const label = article.querySelector('p')?.textContent.trim();
      if (Object.hasOwn(values, label)) article.querySelector('.font-title').textContent = values[label];
    });
  }

  function saveAmcToStore(values) {
    const elevator = Store.get('elevators', values.elevatorId) || Store.list('elevators', item => item.id === values.elevatorId)[0];
    const customer = values.customerId ? Store.get('customers', values.customerId) : Store.list('customers', item => item.name === values.customer)[0];
    const contract = Store.create('amcContracts', {
      customerId: customer?.id || '', projectId: values.projectId || '', elevatorId: values.elevatorId,
      customer: values.customer || customer?.name || '', startDate: values.startDate,
      endDate: values.endDate, pmFrequency: values.pmFrequency || 'Monthly',
      amcType: values.amcType || 'Comprehensive', amount: Number(values.amount) || 0,
      status: values.status || 'Active'
    });
    const step = contract.pmFrequency === 'Quarterly' ? 3 : contract.pmFrequency === 'Bi-Monthly' ? 2 : 1;
    const start = new Date(`${contract.startDate}T12:00:00`);
    for (let month = 0; month < 12; month += step) {
      const date = new Date(start);
      date.setMonth(date.getMonth() + month);
      Store.create('pmVisits', {
        amcContractId: contract.id, elevatorId: contract.elevatorId,
        customerId: contract.customerId, date: date.toISOString().slice(0, 10),
        technician: 'Rohan Patil', status: 'Scheduled', remarks: ''
      });
    }
    if (elevator && contract.status !== 'Draft') Store.update('elevators', elevator.id, { amcContractId: contract.id });
    renderAmcModule();
    return contract;
  }

  function prefillAmc(projectId, customerId) {
    const project = projectId ? Store.get('projects', projectId) : null;
    const customerRecord = customerId ? Store.get('customers', customerId) : null;
    if (!project && !customerRecord) return;
    const customerInput = document.getElementById('amc-customer-v2');
    const elevatorInput = document.getElementById('amc-elev-v2');
    if (customerInput) customerInput.value = project?.customer || customerRecord?.name || '';
    if (elevatorInput) elevatorInput.value = project?.elevatorId || Store.list('elevators', item => item.projectId === project?.id || item.customerId === customerRecord?.id)[0]?.id || '';
    document.getElementById('amc-start-v2').value = project?.actualEnd || project?.targetHandoverDate || new Date().toISOString().slice(0, 10);
    document.getElementById('amc-end-v2').value = new Date(Date.now() + 365 * 86400000).toISOString().slice(0, 10);
  }

  function initializeAmcPage() {
    const form = document.getElementById('new-amc-form-v2');
    if (!form) return;
    window.saveAmcV2 = () => {
      saveAmcToStore({
        customer: document.getElementById('amc-customer-v2').value.trim(),
        elevatorId: document.getElementById('amc-elev-v2').value.trim(),
        startDate: document.getElementById('amc-start-v2').value,
        endDate: document.getElementById('amc-end-v2').value,
        pmFrequency: document.getElementById('amc-freq-v2').value,
        amcType: document.getElementById('amc-type-v2').value,
        amount: document.getElementById('amc-amt-v2').value,
        projectId: getPageParam('projectId') || ''
      });
      form.reset();
      closeAmcModalV2();
    };
    renderAmcModule();
    const projectId = getPageParam('projectId');
    const customerId = getPageParam('customerId');
    if (projectId || customerId) {
      const open = document.querySelector('main > div button[onclick*="new-amc-v2"]');
      if (open) open.addEventListener('click', () => prefillAmc(projectId, customerId));
      if (location.hash === '#new') setTimeout(() => { prefillAmc(projectId, customerId); document.getElementById('new-amc-v2').showModal(); }, 120);
    }
  }

  function initializeStandaloneAmc() {
    if (!location.pathname.includes('new_amc_contract_v2')) return;
    const form = document.querySelector('main form');
    if (!form) return;
    const selects = form.querySelectorAll('select');
    const inputs = form.querySelectorAll('input[type="date"], input[type="number"]');
    const project = getPageParam('projectId') ? Store.get('projects', getPageParam('projectId')) : null;
    const customer = project ? Store.get('customers', project.customerId) : (getPageParam('customerId') ? Store.get('customers', getPageParam('customerId')) : null);
    const elevator = project?.elevatorId || Store.list('elevators', item => item.customerId === customer?.id)[0]?.id;
    if (project || customer) {
      [[selects[0], project?.customer || customer?.name], [selects[1], elevator]].forEach(([select, value]) => {
        if (!value) return;
        if (![...select.options].some(option => option.value === value)) select.add(new Option(value, value));
        select.value = value;
      });
    }
    form.onsubmit = event => {
      event.preventDefault();
      saveAmcToStore({ customer: selects[0].value, elevatorId: selects[1].value,
        startDate: inputs[0].value, endDate: inputs[1].value, amount: inputs[2].value,
        pmFrequency: selects[2].value.startsWith('Quarterly') ? 'Quarterly' : 'Monthly', amcType: 'Comprehensive',
        projectId: project?.id || '', customerId: customer?.id || '' });
      location.href = 'amc_v2.html';
    };
  }

  function renderTickets() {
    const tbody = document.getElementById('brk-tbody');
    if (!tbody) return;
    tbody.innerHTML = Store.listForUser('tickets').map(ticket => {
      const elevator = Store.get('elevators', ticket.elevatorId);
      const status = ticket.status === 'Completed' || ticket.status === 'Resolved' ? 'Done' : ticket.status === 'Open' ? 'Pending' : ticket.status;
      return `<tr data-ticket-id="${escapeHtml(ticket.id)}" data-status="${escapeHtml(status)}" data-priority="${escapeHtml(ticket.priority || 'Normal')}" data-assignment="${ticket.technician && ticket.technician !== 'Unassigned' ? 'Assigned' : 'Unassigned'}">
        <td class="px-gutter-lg py-gutter-md text-primary font-medium">${escapeHtml(ticket.id)}</td>
        <td class="px-gutter-lg py-gutter-md"><a class="text-primary underline" href="elevator_detail_lft_0025_v2.html?id=${encodeURIComponent(ticket.elevatorId)}">${escapeHtml(ticket.elevatorId)}</a></td>
        <td class="px-gutter-lg py-gutter-md">${escapeHtml(ticket.description)}</td>
        <td class="px-gutter-lg py-gutter-md">${ticket.passengerTrapped ? 'Yes' : 'No'}</td>
        <td class="px-gutter-lg py-gutter-md">${escapeHtml(ticket.priority)}</td>
        <td class="px-gutter-lg py-gutter-md">${escapeHtml(ticket.technician || 'Unassigned')}</td>
        <td class="px-gutter-lg py-gutter-md">${escapeHtml(status)}</td>
      </tr>`;
    }).join('');
    tbody.querySelectorAll('tr[data-ticket-id]').forEach(row => row.addEventListener('dblclick', () => {
      location.href = `technician_app_today_v2.html?ticketId=${encodeURIComponent(row.dataset.ticketId)}`;
    }));
    const active = Store.listForUser('tickets').filter(ticket => !['Completed','Resolved'].includes(ticket.status));
    const jobs = document.querySelector('#jobs-tbody');
    if (jobs) jobs.innerHTML = active.map(ticket => `<tr data-ticket-id="${escapeHtml(ticket.id)}" data-type="Breakdown" data-status="${escapeHtml(ticket.status === 'Open' || ticket.status === 'In Progress' ? 'On Site' : ticket.status === 'Resolved' ? 'Completed' : ticket.status)}" data-assignment="${ticket.technician && ticket.technician !== 'Unassigned' ? 'Assigned' : 'Unassigned'}" class="cursor-pointer hover:bg-surface-subtle">
      <td class="px-gutter-lg py-gutter-md text-primary">${escapeHtml(ticket.id)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(ticket.technician || 'Unassigned')}</td>
      <td class="px-gutter-lg py-gutter-md">Breakdown</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(ticket.elevatorId)}</td>
      <td class="px-gutter-lg py-gutter-md">${escapeHtml(ticket.startedAt ? new Date(ticket.startedAt).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}) : 'Not checked in')} · ${(ticket.partsUsed || []).map(part => escapeHtml(part.name)).join(', ')}</td>
      <td class="px-gutter-lg py-gutter-md">${escapeHtml(ticket.status)}</td></tr>`).join('');
    jobs?.querySelectorAll('tr[data-ticket-id]').forEach(row => row.addEventListener('click', () => location.href = `technician_app_today_v2.html?ticketId=${encodeURIComponent(row.dataset.ticketId)}`));
    if (typeof window.applyBrkFilters === 'function') window.applyBrkFilters();
    if (typeof window.applyJobFilters === 'function') window.applyJobFilters();
    const open = Store.listForUser('tickets').filter(item => !['Completed','Resolved'].includes(item.status));
    const emergencies = open.filter(item => item.passengerTrapped || item.priority === 'Emergency').length;
    const today = new Date().toISOString().slice(0, 10);
    const doneToday = Store.listForUser('tickets').filter(item => ['Completed','Resolved'].includes(item.status) && item.completedAt?.slice(0,10) === today).length;
    const values = { 'Open Tickets': open.length, 'Emergency / Trapped': emergencies, 'Resolved Today': doneToday };
    document.querySelectorAll('main article').forEach(article => {
      const label = article.querySelector('p')?.textContent.trim();
      if (Object.hasOwn(values, label)) article.querySelector('.font-title').textContent = values[label];
    });
  }

  function saveTicketToStore(values) {
    const elevator = Store.get('elevators', values.elevatorId);
    if (!elevator) {
      window.alert(`Elevator ${values.elevatorId} was not found. Select an elevator from the list.`);
      return null;
    }
    const ticket = Store.create('tickets', {
      elevatorId: values.elevatorId, customerId: elevator?.customerId || '',
      technician: values.technician, status: 'Open', priority: values.priority,
      passengerTrapped: Boolean(values.passengerTrapped), description: values.description,
      callerContact: values.callerContact || '', partsUsed: [], rootCause: '',
      startedAt: '', completedAt: ''
    });
    renderTickets();
    return ticket;
  }

  function initializeBreakdowns() {
    const form = document.getElementById('new-brk-form-v2');
    if (!form) return;
    window.saveBrkV2 = () => {
      saveTicketToStore({
        elevatorId: document.getElementById('brk-elev-v2').value.trim(),
        passengerTrapped: document.getElementById('brk-trap-v2').value === 'Yes',
        description: document.getElementById('brk-comp-v2').value.trim(),
        priority: document.getElementById('brk-prio-v2').value,
        technician: document.getElementById('brk-tech-v2').value,
        callerContact: document.getElementById('brk-tel-v2').value.trim()
      });
      form.reset();
      closeBrkModalV2();
    };
    renderTickets();
  }

  function initializeStandaloneTicket() {
    if (!location.pathname.includes('new_breakdown_ticket_v2')) return;
    const form = document.querySelector('main form');
    if (!form) return;
    const elevatorSelect = form.elements.namedItem('elevatorId');
    elevatorSelect.replaceChildren(...Store.list('elevators').map(elevator => {
      const option = document.createElement('option');
      option.value = elevator.id;
      option.textContent = `${elevator.id} — ${elevator.site || 'Site not recorded'}`;
      return option;
    }));
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = new FormData(form);
      const ticket = saveTicketToStore({
        elevatorId: data.get('elevatorId'),
        priority: data.get('priority'),
        description: data.get('description').trim(),
        callerContact: data.get('callerContact').trim(),
        technician: data.get('technician'),
        passengerTrapped: data.get('passengerTrapped') === 'true'
      });
      if (!ticket) return;
      location.href = 'breakdowns_v2.html';
    });
  }

  function renderElevator(elevator) {
    const header = document.querySelector('header h1');
    if (header) header.textContent = `${elevator.id} — ${elevator.site || ''}`;
    const overview = document.getElementById('v2-overview');
    const fields = [
      ['Installation Date', elevator.installationDate || 'Not recorded'],
      ['Controller', elevator.controller || 'Not recorded'],
      ['Technician', elevator.technician || 'Rohan Patil'],
      ['Project', elevator.projectId || 'Not linked']
    ];
    if (overview) overview.querySelector('tbody').innerHTML = fields.map(([label, value]) => `<tr><td class="px-gutter-lg py-gutter-md text-on-surface-muted">${escapeHtml(label)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(value)}</td></tr>`).join('');
    const contracts = Store.list('amcContracts', item => item.elevatorId === elevator.id);
    document.getElementById('v2-amc').querySelector('tbody').innerHTML = contracts.map(item => `<tr><td class="px-gutter-lg py-gutter-md text-primary">${escapeHtml(item.id)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(item.startDate)} - ${escapeHtml(item.endDate || 'Open')}</td><td class="px-gutter-lg py-gutter-md">${formatMoney(item.amount)} · ${escapeHtml(item.status)}</td></tr>`).join('') || '<tr><td class="p-gutter-md">No AMC contract linked</td></tr>';
    const visits = Store.list('pmVisits', item => item.elevatorId === elevator.id);
    document.getElementById('v2-pm').querySelector('tbody').innerHTML = visits.map(item => `<tr><td class="px-gutter-lg py-gutter-md">${escapeHtml(item.date)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(item.technician)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(item.status)} ${escapeHtml(item.remarks)}</td></tr>`).join('') || '<tr><td class="p-gutter-md">No PM visits linked</td></tr>';
    const tickets = Store.list('tickets', item => item.elevatorId === elevator.id);
    document.getElementById('v2-breakdowns').querySelector('tbody').innerHTML = tickets.map(item => `<tr><td class="px-gutter-lg py-gutter-md text-primary">${escapeHtml(item.id)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(item.description)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(item.status)}</td></tr>`).join('') || '<tr><td class="p-gutter-md">No breakdowns linked</td></tr>';
    const parts = tickets.flatMap(ticket => (ticket.partsUsed || []).map(part => ({ ...part, ticketId: ticket.id })));
    document.getElementById('v2-parts').querySelector('tbody').innerHTML = parts.map(part => `<tr><td class="px-gutter-lg py-gutter-md">${escapeHtml(part.name)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(part.ticketId)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(part.quantity)}</td></tr>`).join('') || '<tr><td class="p-gutter-md">No parts recorded</td></tr>';
  }

  function initializeElevatorDetail() {
    if (!location.pathname.includes('elevator_detail_lft_0025_v2')) return;
    const id = getPageParam('id') || 'LFT-0025';
    const elevator = Store.get('elevators', id);
    if (!elevator) return;
    renderElevator(elevator);
    const summary = document.querySelector('main > section');
    if (summary) {
      const values = [elevator.id, elevator.site, elevator.liftType, elevator.capacity, `G + ${Math.max(0, Number(elevator.stops || 1) - 1)}`, Store.list('amcContracts', item => item.elevatorId === id).some(item => item.status === 'Active') ? 'Active' : 'No active AMC'];
      summary.querySelectorAll('div').forEach((block, index) => {
        const output = block.querySelector('p:last-child, span');
        if (output && values[index]) output.textContent = values[index];
      });
    }
  }

  function initializeTechnicianToday() {
    if (!location.pathname.includes('technician_app_today_v2')) return;
    const ticketId = getPageParam('ticketId');
    const tickets = Store.list('tickets', item => !['Completed','Resolved'].includes(item.status));
    const jobs = document.querySelector('main section');
    if (!jobs) return;
    const current = ticketId ? Store.get('tickets', ticketId) : null;
    const show = current ? [current] : tickets;
    jobs.querySelector('h1').textContent = 'Today\'s Jobs';
    jobs.querySelectorAll('a').forEach(link => link.remove());
    show.forEach(ticket => {
      const elevator = Store.get('elevators', ticket.elevatorId);
      const link = document.createElement('a');
      link.href = `technician_app_complete_job_v2.html?ticketId=${encodeURIComponent(ticket.id)}`;
      link.className = 'block bg-surface border border-border rounded-md p-gutter-lg shadow-sm space-y-gutter-sm';
      link.innerHTML = `<div class="flex items-center justify-between"><span class="px-gutter-sm py-gutter-xs rounded-full bg-status-danger-bg text-status-danger-text text-caption-sm">Breakdown</span><span class="px-gutter-sm py-gutter-xs rounded-full bg-status-warning-bg text-status-warning-text text-caption-sm">${escapeHtml(ticket.status)}</span></div><p class="font-body text-body-md font-medium">${escapeHtml(elevator?.site || ticket.elevatorId)} (${escapeHtml(ticket.elevatorId)})</p><p class="font-caption text-caption-sm text-on-surface-muted">${escapeHtml(ticket.description)}</p>`;
      jobs.append(link);
    });
  }

  function initializeTechnicianComplete() {
    if (!location.pathname.includes('technician_app_complete_job_v2')) return;
    const ticket = Store.get('tickets', getPageParam('ticketId')) || Store.list('tickets')[0];
    if (!ticket) return;
    const elevator = Store.get('elevators', ticket.elevatorId);
    const title = document.querySelector('header h1');
    if (title?.nextElementSibling) title.nextElementSibling.textContent = `${ticket.elevatorId} · ${elevator?.site || ''}`;
    const main = document.querySelector('main');
    const section = main.querySelectorAll('section')[1];
    if (section && !document.getElementById('ticket-root-cause-v3')) {
      const inputs = document.createElement('div');
      inputs.innerHTML = `<label class="block text-caption-sm">Root Cause<input id="ticket-root-cause-v3" value="${escapeHtml(ticket.rootCause || '')}" class="mt-1 w-full rounded border-border"></label><label class="block text-caption-sm mt-3">Parts Used<input id="ticket-parts-v3" value="${escapeHtml((ticket.partsUsed || []).map(part => `${part.name}:${part.quantity}`).join(', '))}" placeholder="ARD Battery:1, Sensor:1" class="mt-1 w-full rounded border-border"></label>`;
      section.append(inputs);
    }
    if (!ticket.startedAt) Store.update('tickets', ticket.id, { startedAt: new Date().toISOString(), status: 'In Progress' });
    const complete = [...main.querySelectorAll('a')].find(link => link.textContent.includes('Complete Job'));
    if (complete) {
      complete.href = `technician_app_today_v2.html?ticketId=${encodeURIComponent(ticket.id)}`;
      complete.addEventListener('click', event => {
        event.preventDefault();
        const checklist = [...main.querySelectorAll('input[type="checkbox"]')].map((input, index) => ({ index, done: input.checked, label: input.parentElement.textContent.trim() }));
        const parts = (document.getElementById('ticket-parts-v3').value || '').split(',').map(value => value.trim()).filter(Boolean).map(value => {
          const [name, quantity] = value.split(':');
          return { name: name.trim(), quantity: Number(quantity) || 1 };
        });
        Store.update('tickets', ticket.id, {
          status: 'Completed', completedAt: new Date().toISOString(),
          rootCause: document.getElementById('ticket-root-cause-v3').value,
          remarks: document.getElementById('v2-remarks').value, checklist, partsUsed: parts
        });
        location.href = complete.href;
      });
    }
  }

  function renderInventory() {
    const itemsBody = document.getElementById('inv-tbody');
    const txnBody = document.getElementById('txn-tbody');
    if (!itemsBody || !txnBody) return;
    const items = Store.list('inventoryItems');
    const totalUnits = items.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
    const lowStock = items.filter(item => (Number(item.quantity) || 0) < 5).length;
    const warehouseCount = new Set(items.map(item => item.warehouse).filter(Boolean)).size;
    const setKpi = (id, value) => { const node = document.getElementById(id); if (node) node.textContent = value.toLocaleString(); };
    setKpi('inv-kpi-items', items.length);
    setKpi('inv-kpi-units', totalUnits);
    setKpi('inv-kpi-low', lowStock);
    setKpi('inv-kpi-warehouses', warehouseCount);
    itemsBody.innerHTML = items.map(item => `<tr data-item-id="${escapeHtml(item.id)}">
      <td class="px-gutter-lg py-gutter-md text-primary font-medium">${escapeHtml(item.name)}</td><td class="px-gutter-lg py-gutter-md text-on-surface-muted">${escapeHtml(item.category)}</td>
      <td class="px-gutter-lg py-gutter-md tabular-nums">${Number(item.quantity) || 0} ${escapeHtml(item.unit || 'pcs')}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(item.warehouse)}</td>
      <td class="px-gutter-lg py-gutter-md"><span class="px-gutter-sm py-gutter-xs rounded-full ${Number(item.quantity) < 5 ? 'bg-status-danger-bg text-status-danger-text' : 'bg-status-success-bg text-status-success-text'} text-caption-sm">${Number(item.quantity) < 5 ? 'Low Stock' : 'In Stock'}</span></td></tr>`).join('');
    txnBody.innerHTML = Store.list('stockTxns').slice().reverse().map(txn => `<tr><td class="px-gutter-lg py-gutter-md text-primary">${escapeHtml(txn.id)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(txn.itemName)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(txn.type)}</td><td class="px-gutter-lg py-gutter-md">${txn.quantity} ${escapeHtml(txn.unit || 'pcs')}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(txn.warehouse)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(txn.reference)}</td></tr>`).join('');
  }

  function initializeInventory() {
    const form = document.getElementById('new-inv-form-v2');
    if (!form) return;
    const itemSelect = document.getElementById('inv-item-v2');
    itemSelect.innerHTML = Store.list('inventoryItems').map(item => `<option value="${escapeHtml(item.id)}" data-cat="${escapeHtml(item.category)}" data-name="${escapeHtml(item.name)}">${escapeHtml(item.name)}</option>`).join('');
    window.syncInvCategory = () => {
      const selected = itemSelect.options[itemSelect.selectedIndex];
      document.getElementById('inv-cat-v2').value = selected?.dataset.cat || '';
    };
    window.saveInvV2 = () => {
      const item = Store.get('inventoryItems', itemSelect.value);
      const quantity = Number(document.getElementById('inv-qty-v2').value) || 0;
      const type = document.getElementById('inv-type-v2').value;
      if (!item || quantity <= 0) return;
      const updatedQuantity = Math.max(0, Number(item.quantity || 0) + (type === 'Stock In' ? quantity : -quantity));
      Store.update('inventoryItems', item.id, { quantity: updatedQuantity });
      Store.create('stockTxns', {
        itemId: item.id, itemName: item.name, category: item.category,
        type, quantity, unit: item.unit || 'pcs', warehouse: document.getElementById('inv-wh-v2').value,
        reference: document.getElementById('inv-ref-v2').value.trim() || 'Manual Entry'
      });
      form.reset();
      window.syncInvCategory();
      closeInvModalV2();
      renderInventory();
    };
    renderInventory();
  }

  function formatAttendanceDate(date) {
    return new Date(`${date}T12:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  function selectedEmployee() {
    const role = Store.getRole();
    return Store.list('employees', employee => employee.role === role)[0] || Store.get('employees', 'EMP-0003') || Store.list('employees')[0];
  }

  function renderAttendance() {
    const body = document.getElementById('att-tbody');
    if (!body) return;
    const employee = selectedEmployee();
    const rows = Store.list('attendance', item => item.employeeId === employee?.id).sort((a,b) => b.date.localeCompare(a.date));
    body.innerHTML = rows.map((record, index) => `<tr>
      <td class="px-gutter-lg py-gutter-md text-primary font-medium">${formatAttendanceDate(record.date)}</td>
      <td class="px-gutter-lg py-gutter-md">${escapeHtml(record.checkIn || '-')}</td>
      <td class="px-gutter-lg py-gutter-md ${index === 0 ? '' : 'text-on-surface-muted'}">${escapeHtml(record.checkOut || '—')}</td>
      <td class="px-gutter-lg py-gutter-md">${escapeHtml(record.hours || '—')}</td>
      <td class="px-gutter-lg py-gutter-md">${escapeHtml(record.status)}</td></tr>`).join('');
    const gps = document.getElementById('gps-status');
    if (gps) gps.textContent = rows[0]?.locationStatus || 'Location not requested';
    const employees = document.querySelector('#panel-employees tbody');
    if (employees) employees.innerHTML = Store.list('employees').map(item => `<tr><td class="px-gutter-lg py-gutter-md font-medium">${escapeHtml(item.name)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(item.role)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(item.zone)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(item.phone)}</td><td class="px-gutter-lg py-gutter-md">${item.id === employee?.id ? 'On Duty' : 'Scheduled'}</td></tr>`).join('');
    const assignments = document.querySelector('#panel-assignments tbody');
    if (assignments) assignments.innerHTML = Store.list('tickets', item => !['Completed','Resolved'].includes(item.status)).map(ticket => `<tr><td class="px-gutter-lg py-gutter-md">${escapeHtml(ticket.technician || 'Unassigned')}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(ticket.id)} · ${escapeHtml(ticket.description)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(ticket.elevatorId)}</td><td class="px-gutter-lg py-gutter-md">${escapeHtml(ticket.status)}</td></tr>`).join('');
  }

  function initializeAttendance() {
    if (!document.getElementById('att-tbody')) return;
    window.markAttendance = type => {
      const employee = selectedEmployee();
      const date = new Date().toISOString().slice(0, 10);
      let record = Store.list('attendance', item => item.employeeId === employee.id && item.date === date)[0];
      if (!record) record = Store.create('attendance', { employeeId: employee.id, date, checkIn: '', checkOut: '', hours: '', status: 'In Progress', locationStatus: 'Location not requested' });
      const timestamp = new Date();
      const time = timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const patch = type === 'Check In' ? { checkIn: time, status: 'In Progress' } : { checkOut: time, status: 'Present' };
      if (type === 'Check Out' && record.checkIn) {
        const [hourMinute, period] = record.checkIn.split(' ');
        const [hour, minute] = hourMinute.split(':').map(Number);
        const start = new Date(); start.setHours(period === 'PM' && hour < 12 ? hour + 12 : hour, minute, 0, 0);
        const elapsed = Math.max(0, Math.round((timestamp - start) / 60000));
        patch.hours = `${Math.floor(elapsed / 60)}h ${elapsed % 60}m`;
      }
      record = Store.update('attendance', record.id, patch);
      const setLocation = status => {
        Store.update('attendance', record.id, { locationStatus: status });
        renderAttendance();
      };
      const gps = document.getElementById('gps-status');
      if (!navigator.geolocation) {
        setLocation('Location unavailable');
      } else {
        gps.textContent = 'Requesting browser location...';
        navigator.geolocation.getCurrentPosition(
          () => setLocation('Location captured'),
          error => setLocation(error.code === 1 ? 'Permission denied' : 'Location unavailable'),
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
        );
      }
      renderAttendance();
    };
    renderAttendance();
  }

  function applyRoleVisibility() {
    document.querySelectorAll('[data-module]').forEach(link => {
      link.classList.toggle('hidden', !Auth.can(link.dataset.module, 'view'));
    });
    document.querySelectorAll('[data-action]').forEach(control => {
      const allowed = Auth.can(control.dataset.module || control.closest('[data-module]')?.dataset.module, control.dataset.action);
      control.hidden = !allowed;
      if ('disabled' in control) control.disabled = !allowed;
      control.setAttribute('aria-disabled', String(!allowed));
    });
    const pageModule = ({
      dashboard_v2: 'dashboard', leads_v2: 'leads', lead_details_v2: 'leads', quotations_v2: 'quotations', quotation_editor_v2: 'quotations',
      projects_v2: 'projects', project_detail_v2: 'projects', new_project_v2: 'projects', amc_v2: 'amc', new_amc_contract_v2: 'amc',
      breakdowns_v2: 'breakdowns', new_breakdown_ticket_v2: 'breakdowns', inventory_v2: 'inventory', attendance_v2: 'attendance_admin', my_home_v2: 'attendance_self', my_attendance_v2: 'attendance_self', my_leaves_v2: 'attendance_self', my_holidays_v2: 'attendance_self',
      reports_v2: 'reports', settings_custom_form_builder_v2: 'settings', technician_app_today_v2: 'technician_app', technician_app_complete_job_v2: 'technician_app'
    })[location.pathname.split('/').pop().replace('.html', '')];
    document.querySelectorAll('button, input[type="submit"], a').forEach(control => {
      if (control.dataset.action || !pageModule) return;
      const label = control.textContent.trim().toLowerCase();
      const action = /approve|handover/.test(label) ? 'approve' : /create|save|submit|add/.test(label) ? 'create' : /edit|update/.test(label) ? 'edit' : '';
      if (!action) return;
      const allowed = Auth.can(pageModule, action);
      control.hidden = !allowed;
      if ('disabled' in control) control.disabled = !allowed;
    });
  }

  function initializeRoleSwitcher() {
    const selector = document.getElementById('emp-role-select');
    if (!selector) return;
    const roleLabels = ['Admin','Sales','Accounts','Project Manager','Site Supervisor','Service Manager','Technician','HR'];
    selector.innerHTML = roleLabels.map(role => `<option value="${escapeHtml(role)}">${escapeHtml(role)}</option>`).join('');
    const originalSetRole = window.setEmpRole;
    let changingMode = false;
    const rolePanels = {
      'Project Manager': ['Project Manager — Orders, Sites & Milestones', 'projects_v2.html', 'View Project Portfolio'],
      'Site Supervisor': ['Site Supervisor — Checklist, Team & Daily Reports', 'projects_v2.html', 'Open Site Projects'],
      'Service Manager': ['Service Manager — Tickets, Technicians & PM', 'breakdowns_v2.html', 'Manage Service'],
      HR: ['HR — Employees, Attendance & Work Assignments', 'attendance_v2.html', 'Open Attendance']
    };
    window.setEmpRole = role => {
      if (changingMode) return originalSetRole?.(role);
      Store.setRole(role);
      if (role === 'Admin') {
        window.setDashMode('admin');
      } else {
        selector.value = role;
        changingMode = true;
        window.setDashMode('employee');
        changingMode = false;
        if (typeof originalSetRole === 'function') originalSetRole(role);
        if (rolePanels[role]) {
          const [heading, href, label] = rolePanels[role];
          const panel = document.getElementById('emp-role-panel');
          panel.querySelector('h2').textContent = heading;
          panel.querySelector('a').href = href;
          panel.querySelector('a').textContent = label;
        }
      }
      const note = document.getElementById('demo-role-notice');
      if (note) note.classList.remove('hidden');
      applyRoleVisibility();
    };
    document.getElementById('btn-mode-admin')?.addEventListener('click', () => Store.setRole('Admin'));
    document.getElementById('btn-mode-emp')?.addEventListener('click', () => {
      if (Store.getRole() === 'Admin') window.setEmpRole('Sales');
    });
    const currentRole = Store.getRole();
    if (roleLabels.includes(currentRole)) window.setEmpRole(currentRole);
    const notice = document.createElement('p');
    notice.id = 'demo-role-notice';
    notice.className = 'hidden text-caption-sm text-on-surface-muted';
    notice.textContent = 'Demo role view only. This is not an authorization or security boundary.';
    document.querySelector('#employee-dashboard > div')?.append(notice);
    applyRoleVisibility();
  }

  function dashboardMetrics() {
    const leads = Store.listForUser('leads');
    const quotations = Store.listForUser('quotations');
    const projects = Store.listForUser('projects');
    const activeAmcs = Store.list('amcContracts', item => item.status === 'Active');
    const tickets = Store.listForUser('tickets');
    const today = new Date().toISOString().slice(0, 10);
    const followUps = leads.filter(item => item.followUpDate && item.followUpDate <= today && !['Converted','Lost'].includes(item.status)).length;
    const activeProjects = projects.filter(item => item.status !== 'Handed over').length;
    const openTickets = tickets.filter(item => !['Completed','Resolved'].includes(item.status)).length;
    const duePm = Store.list('pmVisits', item => item.status !== 'Completed' && item.date <= new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10)).length;
    const revenue = projects.reduce((sum, item) => sum + Number(item.finalValue || 0), 0);
    const collections = projects.reduce((sum, item) => sum + Number(item.advanceReceived || 0), 0);
    const outstanding = Math.max(0, revenue - collections);
    const newLeads = leads.filter(item => item.status === 'New').length;
    const pendingQuotes = quotations.filter(item => ['Draft','Sent','Negotiation'].includes(item.status)).length;
    const approvedQuotes = quotations.filter(item => item.status === 'Approved').length;
    const sentQuotes = quotations.filter(item => item.status === 'Sent').length;
    const delayedProjects = projects.filter(item => getProjectStatus(item) === 'Delayed').length;
    const renewalsDue = Store.list('amcContracts', item => item.endDate && item.endDate <= new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)).length;
    const orders = Store.list('orders');
    const expenses = Store.list('payments', item => item.type === 'Contractor' && ['Paid','Received'].includes(item.status)).reduce((sum, item) => sum + Number(item.amount || 0), 0);
    return { leads, quotations, projects, activeAmcs, tickets, followUps, activeProjects, openTickets, duePm, revenue, collections, outstanding, newLeads, pendingQuotes, approvedQuotes, sentQuotes, delayedProjects, renewalsDue, orders, expenses };
  }

  function setMetricByLabel(root, label, value) {
    root.querySelectorAll('article, a').forEach(article => {
      if ((article.querySelector('p')?.textContent || '').trim() !== label) return;
      const output = article.querySelector('.font-title');
      if (output) output.textContent = value;
    });
  }

  function renderDashboardMetrics() {
    const root = document.getElementById('admin-dashboard');
    if (!root) return;
    const data = dashboardMetrics();
    setMetricByLabel(root, 'Total Leads', data.leads.length);
    setMetricByLabel(root, 'Pending Quotes', data.pendingQuotes);
    setMetricByLabel(root, 'Active Projects', data.activeProjects);
    setMetricByLabel(root, 'Active AMC', data.activeAmcs.length);
    setMetricByLabel(root, 'Open Breakdowns', data.openTickets);
    setMetricByLabel(root, 'PM Visits Due', data.duePm);
    const kpis = root.querySelector('[aria-label="Admin Summary KPIs"]');
    const extras = [];
    extras.forEach(([label, value]) => {
      let article = [...kpis.querySelectorAll('article')].find(item => item.dataset.storeMetric === label);
      if (!article) {
        article = document.createElement('article');
        article.dataset.storeMetric = label;
        article.className = 'bg-surface rounded-md border border-border p-gutter-lg';
        article.innerHTML = `<p class="font-caption text-caption-sm text-on-surface-muted">${escapeHtml(label)}</p><p class="font-title text-title-lg mt-gutter-xs"></p>`;
        kpis.append(article);
      }
      article.querySelector('.font-title').textContent = value;
    });
    const emergency = root.querySelector('a[href="breakdowns_v2.html"].rounded-full');
    if (emergency) emergency.textContent = `${data.tickets.filter(item => item.passengerTrapped && !['Completed','Resolved'].includes(item.status)).length} Emergency · LFT-0025`;
  }

  function renderReportsMetrics() {
    const main = document.querySelector('main');
    if (!main || !location.pathname.includes('reports_v2')) return;
    const data = dashboardMetrics();
    const summary = main.querySelector('section.grid');
    if (!summary) return;
    const values = [
      ['Lead Conversion', `${data.leads.length ? Math.round(data.leads.filter(item => item.status === 'Converted').length * 100 / data.leads.length) : 0}%`],
      ['AMC Renewal Rate', `${data.activeAmcs.length} Active`],
      ['Avg Breakdown SLA', `${data.openTickets} Open`],
      ['PM Compliance', `${data.duePm} Due Soon`]
    ];
    summary.querySelectorAll('article').forEach((article, index) => {
      if (values[index]) article.querySelector('.font-title').textContent = values[index][1];
    });
    let panel = document.getElementById('store-financial-summary');
    if (!panel) {
      panel = document.createElement('section');
      panel.id = 'store-financial-summary';
      panel.className = 'grid grid-cols-1 md:grid-cols-3 gap-gutter-lg';
      summary.after(panel);
    }
    panel.innerHTML = [['Revenue', formatMoney(data.revenue)],['Expenses',formatMoney(data.expenses)],['Collections / Outstanding',`${formatMoney(data.collections)} / ${formatMoney(data.outstanding)}`]].map(([label,value]) => `<article class="bg-surface border border-border rounded-md p-gutter-lg"><p class="text-caption-sm text-on-surface-muted">${label}</p><p class="font-title text-title-lg mt-gutter-xs">${value}</p></article>`).join('');
    const zoneRows = main.querySelectorAll('table tbody tr');
    zoneRows.forEach(row => {
      const zone = row.cells[0]?.textContent.trim();
      const elevators = Store.list('elevators', item => (item.siteAddress || item.site || '').includes(zone));
      const breakdowns = Store.list('tickets', item => elevators.some(elevator => elevator.id === item.elevatorId) && !['Completed','Resolved'].includes(item.status)).length;
      const visits = Store.list('pmVisits', item => elevators.some(elevator => elevator.id === item.elevatorId));
      const completedVisits = visits.filter(item => item.status === 'Completed').length;
      if (row.cells[1]) row.cells[1].textContent = String(Store.list('amcContracts', item => item.status === 'Active' && elevators.some(elevator => elevator.id === item.elevatorId)).length);
      if (row.cells[2]) row.cells[2].textContent = `${visits.length ? Math.round(completedVisits * 100 / visits.length) : 0}%`;
      if (row.cells[3]) row.cells[3].textContent = String(breakdowns);
    });
  }

  function initializeAggregatesAndRoles() {
    renderDashboardMetrics();
    renderReportsMetrics();
    applyRoleVisibility();
    initializeRoleSwitcher();
    initializeSuperAdminReset();
  }

  function initializeSuperAdminReset() {
    const button = document.getElementById('superadmin-reset-button');
    if (!button || !['Admin', 'Super Admin'].includes(Auth.role())) return;
    button.classList.remove('hidden');
    button.addEventListener('click', () => {
      if (!window.confirm('Clear all demo business data and audit history? Login credentials will be preserved.')) return;
      Store.resetDemoData();
      window.alert('Demo data cleared. Login credentials were preserved.');
      window.location.reload();
    });
  }

  function applyUserDataFilters() {
    const user = Auth.currentUser();
    if (!user) return;
    if (user.role === 'Sales Executive') {
      document.querySelectorAll('[data-store-entity="leads"], [data-store-entity="quotations"]').forEach(root => root.dataset.filter = 'assignedTo');
    }
  }

  function renderNotifications() {
    const button = document.getElementById('notification-button');
    const menu = document.getElementById('notification-menu');
    if (!button || !menu) return;
    const items = Store.listForUser('notifications').sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    const unread = items.filter(item => !item.read).length;
    const badge = button.querySelector('.notification-count');
    if (badge) { badge.textContent = unread > 99 ? '99+' : String(unread); badge.hidden = unread === 0; }
    button.setAttribute('aria-label', unread ? `Open notifications, ${unread} unread` : 'Open notifications');
    const rows = items.length ? items.map(item => `<a href="${escapeHtml(item.href || 'dashboard_v2.html')}" data-notification-id="${escapeHtml(item.id)}" class="${item.read ? 'is-read' : 'is-unread'}"><span class="material-symbols-outlined">${item.relatedEntity === 'leads' ? 'groups' : 'notifications'}</span><span><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.message)}</small></span></a>`).join('') : '<p class="notification-empty">No notifications yet.</p>';
    menu.innerHTML = `<div class="notification-heading"><strong>Notifications</strong><button type="button" data-notifications-read-all ${unread ? '' : 'disabled'}>Mark all read</button></div>${rows}`;
  }

  function initializeNotifications() {
    let button = document.getElementById('notification-button');
    let menu = document.getElementById('notification-menu');
    if (!button || !menu) {
      const header = document.querySelector('body > div > div > header, body > div > header');
      if (!header) return;
      const wrap = document.createElement('div');
      wrap.className = 'notification-wrap';
      wrap.innerHTML = '<button id="notification-button" type="button" class="notification-button" aria-label="Open notifications" aria-expanded="false"><span class="material-symbols-outlined">notifications</span><span class="notification-count" hidden>0</span></button><div id="notification-menu" class="notification-menu" hidden></div>';
      const profile = header.querySelector('.auth-profile');
      if (profile?.nextSibling) header.insertBefore(wrap, profile.nextSibling);
      else header.append(wrap);
      button = wrap.querySelector('#notification-button');
      menu = wrap.querySelector('#notification-menu');
    }
    if (!button || !menu) return;
    renderNotifications();
    button.addEventListener('click', event => {
      event.stopPropagation();
      const open = menu.hidden;
      menu.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
    });
    menu.addEventListener('click', event => {
      const markAll = event.target.closest('[data-notifications-read-all]');
      if (markAll) {
        Store.listForUser('notifications').filter(item => !item.read).forEach(item => Store.update('notifications', item.id, { read: true, readAt: new Date().toISOString() }));
        renderNotifications();
        return;
      }
      const link = event.target.closest('[data-notification-id]');
      if (!link) return;
      event.preventDefault();
      const destination = link.getAttribute('href');
      const item = Store.get('notifications', link.dataset.notificationId);
      if (item && !item.read) Store.update('notifications', item.id, { read: true, readAt: new Date().toISOString() });
      renderNotifications();
      if (destination) window.setTimeout(() => { window.location.href = destination; }, 0);
    });
    document.addEventListener('click', event => {
      if (!event.target.closest('.notification-wrap')) {
        menu.hidden = true;
        button.setAttribute('aria-expanded', 'false');
      }
    });
    window.addEventListener('liftcare:notifications-updated', renderNotifications);
    window.addEventListener('storage', event => { if (!event.key || event.key === 'liftcare_v3_notifications') renderNotifications(); });
  }

  function initializeSidebarToggle() {
    const sidebar = document.querySelector('aside[aria-label="Primary sidebar"]');
    const header = document.querySelector('header');
    if (!sidebar || !header || document.querySelector('.sidebar-toggle')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'sidebar-toggle';
    button.setAttribute('aria-label', 'Collapse sidebar');
    button.innerHTML = '<span class="material-symbols-outlined">left_panel_close</span>';
    button.addEventListener('click', () => {
      const collapsed = document.body.classList.toggle('sidebar-collapsed');
      button.setAttribute('aria-label', collapsed ? 'Expand sidebar' : 'Collapse sidebar');
      button.innerHTML = `<span class="material-symbols-outlined">${collapsed ? 'left_panel_open' : 'left_panel_close'}</span>`;
    });
    header.insertBefore(button, header.firstElementChild);
  }

  function initializeHrmNavigation() {
    document.querySelectorAll('.hrm-nav-heading').forEach(button => {
      const links = document.getElementById(button.getAttribute('aria-controls'));
      if (!links) return;
      let expanded = false;
      try { expanded = localStorage.getItem('liftcare_hrm_menu_open') === 'true'; } catch (error) { /* Keep the menu collapsed if storage is unavailable. */ }
      const setExpanded = value => {
        button.setAttribute('aria-expanded', String(value));
        links.hidden = !value;
      };
      setExpanded(expanded);
      button.addEventListener('click', () => {
        expanded = button.getAttribute('aria-expanded') !== 'true';
        setExpanded(expanded);
        try { localStorage.setItem('liftcare_hrm_menu_open', String(expanded)); } catch (error) { /* Navigation still works without storage. */ }
      });
    });
  }

  function initializePageTransitionLoader() {
    if (!document.body || document.getElementById('page-transition-loader')) return;
    const loader = document.createElement('div');
    loader.id = 'page-transition-loader';
    loader.className = 'page-transition-loader';
    loader.hidden = true;
    loader.setAttribute('aria-label', 'Loading page');
    document.body.append(loader);
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const href = link.getAttribute('href') || '';
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('javascript:') || link.target === '_blank' || link.hasAttribute('download')) return;
      loader.hidden = false;
      event.preventDefault();
      window.setTimeout(() => { window.location.href = href; }, 500);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initializeNotifications();
    initializeSidebarToggle();
    initializeHrmNavigation();
    initializePageTransitionLoader();
    normalizeLinks();
    normalizeStandaloneActions();
    elevatorLinks();
    technicianRouting();
    hashActions();
    initializeLeadPage();
    initializeLeadDetails();
    initializeQuotations();
    initializeQuotationEditor();
    initializeProjectDetail();
    initializeProjectsList();
    redirectLegacyProjectForm();
    initializeAmcPage();
    initializeStandaloneAmc();
    initializeBreakdowns();
    initializeStandaloneTicket();
    initializeElevatorDetail();
    initializeTechnicianToday();
    initializeTechnicianComplete();
    initializeInventory();
    initializeAttendance();
    initializeAggregatesAndRoles();
    applyUserDataFilters();
  });
})();
