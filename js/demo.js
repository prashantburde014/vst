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

  // Project value for contractor percentages = quotation net amount before GST.
  function projectValue(project) {
    if (!project) return 0;
    const quote = project.quotationId ? Store.get('quotations', project.quotationId) : null;
    const net = Number(quote?.pricing?.net);
    if (Number.isFinite(net) && net > 0) return net;
    return Number(quote?.basic) || Number(project.finalValue) || 0;
  }

  function percentLabel(value) {
    const num = Number(value) || 0;
    return `${Number.isInteger(num) ? num : num.toFixed(1)}%`;
  }

  function effectiveAssignment(a, pv) { return (a && a.basis === 'percent' && pv > 0) ? { ...a, baseAmount: pv } : a; }

  // Terms line for the assigned list: "4% of ₹ 16,50,000 = ₹ 66,000" or "Full payment ₹ 25,000".
  function termsLine(a, pv) {
    const eff = effectiveAssignment(a, pv);
    if (eff.basis === 'percent') return `${percentLabel(eff.percent)} of ${inr(pv || eff.baseAmount)} = ${inr(contractorAmount(eff, pv))}`;
    return `Full payment ${inr(contractorAmount(a, pv))}`;
  }

  // Short terms for the Overview row: "4% = ₹ 66,000" or "₹ 25,000".
  function termsShort(a, pv) {
    const eff = effectiveAssignment(a, pv);
    if (eff.basis === 'percent') return `${percentLabel(eff.percent)} = ${inr(contractorAmount(eff, pv))}`;
    return inr(contractorAmount(a, pv));
  }

  // Normalized assignment objects from a project record (legacy string IDs and
  // budget-only objects are migrated on read, never written back silently).
  function projectAssignments(project) {
    return (project?.contractors || []).map(item => {
      if (typeof item === 'string') {
        const record = Store.get('contractors', item);
        return normalizeAssignment({ id: item, contractorId: item, name: record?.name || item, category: record?.category || '' });
      }
      const id = item?.contractorId || item?.id || '';
      const record = id ? Store.get('contractors', id) : null;
      /* id resolved above */
      return normalizeAssignment({ ...item, id, contractorId: id, name: item?.name || record?.name || 'Contractor', category: item?.category || record?.category || '' });
    });
  }

  function contractorPaymentsFor(projectId, contractorId, contractorName) {
    return Store.list('payments', item => item.projectId === projectId && item.type === 'Contractor' && (item.contractorId === contractorId || (!item.contractorId && contractorName && String(item.contractor || '').toLowerCase() === String(contractorName).toLowerCase())));
  }

  function showContractorFeedback(message, isError) {
    const feedback = document.getElementById('project-contractor-feedback');
    if (!feedback) return;
    feedback.textContent = message;
    feedback.className = isError ? 'text-sm text-rose-700' : 'text-sm text-emerald-700';
  }

  // Replace-or-push an assignment by contractorId through Store (audited), then re-render.
  function saveAssignment(project, a) {
    const pv = projectValue(project);
    const list = projectAssignments(project).map(item => ({ ...item }));
    const index = list.findIndex(item => (item.contractorId || item.id) === a.contractorId);
    const previous = index >= 0 ? { ...list[index] } : null;
    const record = { ...(previous || {}), ...a, id: a.contractorId, contractorId: a.contractorId };
    if (record.basis === 'percent') record.baseAmount = pv;
    record.amount = contractorAmount(record, pv);
    if (index >= 0) list[index] = record; else list.push(record);
    Store.update('projects', project.id, { contractors: list });
    if (previous && (previous.basis !== record.basis || Number(previous.percent || 0) !== Number(record.percent || 0) || Number(previous.fixedAmount || 0) !== Number(record.fixedAmount || 0) || Number(previous.amount || 0) !== Number(record.amount || 0))) {
      Store.audit('contractor-terms', 'projects', project.id, {
        before: { contractorId: a.contractorId, basis: previous.basis, percent: previous.percent, fixedAmount: previous.fixedAmount, amount: previous.amount },
        after: { contractorId: a.contractorId, basis: record.basis, percent: record.percent, fixedAmount: record.fixedAmount, amount: record.amount }
      });
    }
    /* pv computed at top */
    const total = list.reduce((sum, item) => sum + contractorAmount(effectiveAssignment(item, pv), pv), 0);
    if (total > pv) showContractorFeedback(`Contractor total ${inr(total)} exceeds the project value ${inr(pv)}.`, true);
    else showContractorFeedback(`${record.name || 'Contractor'} terms saved (${termsLine(record, pv)}).`);
    renderProject(project.id);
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

  function leadSourceOf(lead) {
    const source = String(lead?.leadSource || lead?.source || '').trim();
    return /^direct enquiry$/i.test(source) ? 'Direct Enquiry' : source;
  }

  function leadSourceDisplay(lead) {
    const source = leadSourceOf(lead) || 'Not specified';
    if (source === 'Other' && lead.leadSourceName) return `Other · ${lead.leadSourceName}`;
    if (source === 'Self Lead' && lead.leadGeneratedBy) {
      const employee = Store.get('employees', lead.leadGeneratedBy);
      const user = Store.get('users', lead.leadGeneratedBy);
      return `Self Lead · ${employee?.name || user?.name || lead.leadGeneratedBy}`;
    }
    return source;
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
        <td class="px-gutter-lg py-gutter-md font-body text-body-md text-on-surface-muted">${escapeHtml(leadSourceDisplay(lead))}</td>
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
      if (ownerSelect) ownerSelect.value = lead.assignedSalesperson || lead.assignedTo || '';
      const requirement = document.getElementById('lead-req-v2'); if (requirement) requirement.value = lead.requirement || '';
      const source = document.getElementById('lead-source-v2'); if (source) source.value = leadSourceOf(lead);
      const sourceName = document.getElementById('lead-source-name-v2'); if (sourceName) sourceName.value = lead.leadSourceName || '';
      const generatedBy = document.getElementById('lead-generated-by-v2');
      const generatedByManual = document.getElementById('lead-generated-by-manual-v2');
      if (generatedBy) {
        const savedGeneratedBy = String(lead.leadGeneratedBy || '');
        if (savedGeneratedBy && ![...generatedBy.options].some(option => option.value === savedGeneratedBy)) {
          const employee = Store.list('employees').find(item => item.name === savedGeneratedBy);
          const optionValue = employee?.id || savedGeneratedBy;
          if (![...generatedBy.options].some(option => option.value === optionValue)) generatedBy.add(new Option(savedGeneratedBy, optionValue));
          generatedBy.value = optionValue;
        } else generatedBy.value = savedGeneratedBy;
        if (generatedByManual) generatedByManual.value = savedGeneratedBy;
      }
      const stops = document.getElementById('lead-stops-v2'); if (stops) stops.value = lead.stops || '';
      const capacity = document.getElementById('lead-capacity-v2'); if (capacity) capacity.value = lead.capacity || '';
      const lift = document.getElementById('lead-lift-v2'); if (lift) lift.value = lead.liftType || '';
      updateLeadSourceFields();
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

  function updateLeadSourceFields() {
    const source = document.getElementById('lead-source-v2')?.value || '';
    const otherWrap = document.getElementById('lead-other-source-wrap');
    const sourceName = document.getElementById('lead-source-name-v2');
    const selfWrap = document.getElementById('lead-self-generated-wrap');
    const generatedBy = document.getElementById('lead-generated-by-v2');
    const manualName = document.getElementById('lead-generated-by-manual-v2');
    const showOther = source === 'Other';
    const showSelf = source === 'Self Lead';
    if (otherWrap) otherWrap.hidden = !showOther;
    if (sourceName) sourceName.required = showOther;
    if (selfWrap) selfWrap.hidden = !showSelf;
    if (generatedBy && manualName) {
      const useManual = generatedBy.hidden || generatedBy.value === '__custom__';
      generatedBy.required = showSelf && !useManual;
      manualName.required = showSelf && useManual;
      manualName.hidden = generatedBy.hidden ? false : !useManual;
    }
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
      requirement: value('lead-req-v2'),
      source: value('lead-source-v2'),
      leadSource: value('lead-source-v2'),
      leadSourceName: value('lead-source-v2') === 'Other' ? value('lead-source-name-v2') : '',
      leadGeneratedBy: (() => {
        if (value('lead-source-v2') !== 'Self Lead') return '';
        const select = document.getElementById('lead-generated-by-v2');
        const manual = value('lead-generated-by-manual-v2');
        return (select?.hidden || select?.value === '__custom__') ? titleCaseName(manual) : (select?.value || titleCaseName(manual));
      })(),
      assignedSalesperson: selectedOwner?.id || '',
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
    updateLeadSourceFields();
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
    const generatedBySelect = document.getElementById('lead-generated-by-v2');
    const generatedByManual = document.getElementById('lead-generated-by-manual-v2');
    const employees = Store.list('employees');
    // Custom "generated by" names saved on earlier leads reappear in the dropdown.
    const customGeneratedByNames = [...new Set(Store.list('leads')
      .map(lead => String(lead.leadGeneratedBy || '').trim())
      .filter(name => name && !employees.some(employee => employee.id === name || employee.name === name)))
      ].sort((a, b) => a.localeCompare(b));
    const titleCaseName = name => name.replace(/\S+/g, word => word ? word[0].toUpperCase() + word.slice(1) : word);
    if (generatedBySelect && generatedByManual) {
      generatedBySelect.hidden = !employees.length && !customGeneratedByNames.length;
      generatedByManual.hidden = !employees.length;
      generatedBySelect.innerHTML = (employees.length || customGeneratedByNames.length)
        ? '<option value="">Select employee</option>'
          + employees.map(employee => `<option value="${escapeHtml(employee.id)}">${escapeHtml(employee.name)}</option>`).join('')
          + customGeneratedByNames.map(name => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join('')
          + '<option value="__custom__">Other (enter name)</option>'
        : '';
      generatedByManual.placeholder = employees.length ? 'Enter custom name' : 'Employee directory unavailable. Enter name';
      generatedBySelect.addEventListener('change', () => {
        if (generatedBySelect.value === '__custom__') {
          generatedByManual.hidden = false;
          generatedByManual.required = true;
          generatedByManual.focus();
        } else {
          generatedByManual.hidden = !employees.length ? false : true;
          generatedByManual.required = !employees.length;
          if (employees.length) generatedByManual.value = '';
        }
      });
    }
    document.getElementById('lead-source-v2')?.addEventListener('change', updateLeadSourceFields);
    document.getElementById('new-lead-form-v2')?.addEventListener('reset', () => window.setTimeout(updateLeadSourceFields, 0));
    updateLeadSourceFields();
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
        row.hidden = (query && !searchable.includes(query)) || (status && lead.status !== status) || (source && leadSourceOf(lead) !== source) || (fromDate && (!lead.followUpDate || lead.followUpDate < fromDate));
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
    setDetail('lead-detail-source', leadSourceDisplay(lead));
    const owner = Store.get('users', lead.assignedSalesperson || lead.assignedTo);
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
      <div class="mt-gutter-md rounded border border-border bg-surface-subtle p-gutter-md text-caption-sm text-on-surface-muted">Advance and handover schedule are recorded during project execution.</div>`;
    form.querySelector('#quote-amount-v2')?.parentElement?.after(container);
  }

  function downloadQuotationPdf(quote) {
    if (!quote) return;
    const dialog = document.getElementById('quote-pdf-preview');
    const frame = document.getElementById('quote-pdf-frame');
    const title = document.getElementById('quote-pdf-title');
    if (!dialog || !frame || !title) return;
    title.textContent = `${quote.customer || 'Customer'} · ${quote.refNo || quote.id}`;
    const printButton = document.getElementById('quote-pdf-print');
    if (printButton) {
      printButton.disabled = true;
      printButton.title = 'Quotation is loading';
      printButton.dataset.quoteId = quote.id;
    }
    frame.src = `quotation_print_v2.html?id=${encodeURIComponent(quote.id)}&embedded=1`;
    if (!dialog.open) dialog.showModal();
    window.setTimeout(() => {
      if (dialog.open && printButton?.disabled) {
        printButton.disabled = false;
        printButton.title = 'Open the quotation print page to print or save as PDF';
      }
    }, 4000);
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
    tbody.innerHTML = visibleQuotes.length ? visibleQuotes.map(quote => {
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
    }).join('') : `<tr class="empty-state"><td colspan="7" class="px-gutter-lg py-10 text-center font-caption text-caption-sm text-on-surface-muted">${quotes.length ? 'No quotations match your filters.' : 'No quotations yet. Create a quotation to get started.'}</td></tr>`;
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
    const total = quotes.reduce((sum, item) => sum + Number(item.final || item.basic || 0), 0);
    const totalKpi = document.getElementById('quote-kpi-total');
    const approvedKpi = document.getElementById('quote-kpi-approved');
    const sentKpi = document.getElementById('quote-kpi-sent');
    if (totalKpi) totalKpi.textContent = formatMoney(total);
    if (approvedKpi) approvedKpi.textContent = String(quotes.filter(item => item.status === 'Approved').length);
    if (sentKpi) sentKpi.textContent = String(quotes.filter(item => ['Sent', 'Negotiation'].includes(item.status)).length);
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
    setQuoteFloorValue(stops);
    setQuoteCapacityValue(relatedLead?.capacity || elevator?.capacity || '');
    updateNewQuoteCalculationHints();
  }

  function setQuoteFloorValue(stops) {
    const floorSelect = document.getElementById('quote-floors-v2');
    const customInput = document.getElementById('quote-floors-custom-v2');
    if (!floorSelect) return;
    const designation = stops ? `G+${Math.max(Number(stops) - 1, 0)}` : '';
    if ([...floorSelect.options].some(option => option.value === designation)) floorSelect.value = designation;
    else if (designation) {
      floorSelect.value = '__custom__';
      if (customInput) customInput.value = designation;
    } else floorSelect.value = '';
    floorSelect.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function setQuoteCapacityValue(value) {
    const lift = document.getElementById('quote-lift-v2');
    const capacity = document.getElementById('quote-cap-v2');
    const capacityKg = document.getElementById('quote-cap-kg-v2');
    const number = String(value || '').match(/\d+(?:\.\d+)?/)?.[0] || '';
    if (/goods/i.test(lift?.value || '')) {
      if (capacityKg) capacityKg.value = number;
    } else if (capacity) capacity.value = number;
    lift?.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function updateNewQuoteCalculationHints() {
    const floorInput = document.getElementById('quote-floors-v2');
    const capacityInput = document.getElementById('quote-cap-v2');
    const liftInput = document.getElementById('quote-lift-v2');
    const floorHint = document.getElementById('q-floors-hint');
    const capacityHint = document.getElementById('q-capacity-hint');
    if (!floorInput || !capacityInput || !liftInput || !window.QuoteCalc) return;
    const floors = floorInput.value.trim();
    const stops = QuoteCalc.stopsFromFloors(floors);
    if (floorHint) floorHint.textContent = !floors ? '' : stops == null ? 'Format: G+4, G+10' : `→ ${stops} stops`;
    const capacity = capacityInput.value.trim();
    const goodsLift = /goods/i.test(liftInput.value);
    const capacityLabel = document.getElementById('quote-capacity-label-v2');
    if (capacityLabel) capacityLabel.textContent = goodsLift ? 'Capacity (kg)' : 'Capacity (persons)';
    const presetHint = document.getElementById('q-preset-hint');
    if (!capacity) {
      if (capacityHint) capacityHint.textContent = '';
      if (presetHint) presetHint.textContent = '';
      return;
    }
    const directKg = capacity.match(/^\s*(\d+(?:\.\d+)?)\s*(?:kg)?\s*$/i)?.[1];
    if (goodsLift) {
      if (capacityHint) capacityHint.textContent = directKg ? `→ ${Number(directKg).toLocaleString('en-IN')} kg` : 'Enter capacity directly in kg';
    } else {
      const personCount = capacity.match(/^\s*(\d+)\s*(?:pax|persons?)?\s*$/i)?.[1];
      const kg = personCount ? QuoteCalc.personsToKg(personCount) : null;
      if (capacityHint) capacityHint.textContent = kg == null ? '' : `→ ${kg} kg`;
    }
    const settings = Store.get('settings', 'settings') || {};
    const persons = capacity.match(/^\s*(\d+)\s*(?:pax|persons?)?\s*$/i)?.[1];
    const preset = !goodsLift && persons ? QuoteCalc.findPreset(liftInput.value, persons, settings.liftPresets) : null;
    if (presetHint) {
      if (goodsLift) presetHint.textContent = 'Preset missing: fill in Detailed Editor';
      else presetHint.textContent = preset
        ? `Preset: cabin ${preset.cabinWidthMm}x${preset.cabinDepthMm}x${preset.cabinHeightMm} mm · ${preset.motorKw} kW`
        : 'Preset missing: fill in Detailed Editor';
    }
  }

  function populateQuotationSpecOptions() {
    const settings = Store.get('settings', 'settings') || {};
    const specOptions = settings.specOptions || {};
    const lift = document.getElementById('quote-lift-v2');
    const current = lift?.value || '';
    if (lift) {
      const liftTypes = Array.isArray(specOptions.liftType) ? specOptions.liftType : [];
      lift.innerHTML = liftTypes.map(value => `<option value="${escapeHtml(value)}">${escapeHtml(value)}</option>`).join('');
      if (liftTypes.includes(current)) lift.value = current;
    }
    const datalist = document.getElementById('quote-capacity-options-v2');
    if (datalist) datalist.innerHTML = (Array.isArray(specOptions.passengerCapacity) ? specOptions.passengerCapacity : [])
      .map(value => `<option value="${escapeHtml(String(value).match(/\d+/)?.[0] || value)}">${escapeHtml(value)}</option>`).join('');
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
      else updateNewQuoteCalculationHints();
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
      setQuoteFloorValue(lead.stops);
      setQuoteCapacityValue(lead.capacity);
    }
    if (customer && (lead.siteAddress || lead.site || lead.city)) document.getElementById('quote-site-v2').value = lead.siteAddress || lead.site || lead.city;
    const liftSelect = document.getElementById('quote-lift-v2');
    if (liftSelect && lead.liftType) {
      const normalized = lead.liftType.toLowerCase().replace(/[^a-z0-9]/g, '');
      const option = [...liftSelect.options].find(item => item.textContent.toLowerCase().replace(/[^a-z0-9]/g, '').includes(normalized))
        || [...liftSelect.options].find(item => normalized.includes(item.textContent.toLowerCase().replace(/[^a-z0-9]/g, '')));
      if (option) liftSelect.value = option.value;
    }
    if (lead.stops) setQuoteFloorValue(lead.stops);
    if (lead.capacity) setQuoteCapacityValue(lead.capacity);
    document.getElementById('quote-status-v3').value = 'Draft';
    updateNewQuoteCalculationHints();
  }

  function saveQuoteV2({ openEditor = false, forceDraft = false } = {}) {
    if (!Auth.can('quotations', 'create')) return;
    const form = document.getElementById('new-quote-form-v2');
    if (!form?.reportValidity()) return;
    const leadId = getPageParam('leadId');
    const lead = leadId ? Store.get('leads', leadId) : null;
    const customerSelect = document.getElementById('quote-customer-v2');
    const customer = Store.get('customers', customerSelect.value);
    const customerName = customer?.name || '';
    const previous = Store.list('quotations', quote => quote.leadId === leadId);
    const amount = Number(String(document.getElementById('quote-amount-v2').value).replace(/,/g, '').trim()) || 0;
    const formValues = window.getQuoteFormValues?.();
    const floorSelect = document.getElementById('quote-floors-v2');
    const floorCustom = document.getElementById('quote-floors-custom-v2');
    const floorInput = formValues?.floors ?? (floorSelect.value === '__custom__' ? floorCustom.value : floorSelect.value);
    const normalizedFloors = String(floorInput).trim().toUpperCase();
    const calculatedStops = QuoteCalc.stopsFromFloors(normalizedFloors);
    const capacityInput = formValues ? String(formValues.capacity || '') : String(/goods/i.test(document.getElementById('quote-lift-v2').value)
      ? document.getElementById('quote-cap-kg-v2').value : document.getElementById('quote-cap-v2').value).trim();
    const goodsLift = formValues?.isGoods ?? /goods/i.test(document.getElementById('quote-lift-v2').value);
    const capacityNumber = capacityInput.match(/^\s*(\d+(?:\.\d+)?)\s*(?:kg)?\s*$/i)?.[1];
    const personNumber = goodsLift ? null : capacityInput.match(/^\s*(\d+)\s*(?:pax|persons?)?\s*$/i)?.[1];
    const persons = personNumber ? Number(personNumber) : null;
    const kg = goodsLift ? (capacityNumber ? Number(capacityNumber) : null) : (persons == null ? null : QuoteCalc.personsToKg(persons));
    const gstPct = 18;
    const finalAmount = Math.round(amount * (1 + gstPct / 100));
    const settings = Store.get('settings', 'settings') || {};
    const preset = !goodsLift && persons ? QuoteCalc.findPreset(document.getElementById('quote-lift-v2').value, persons, settings.liftPresets) : null;
    const specOptions = settings.specOptions || {};
    const capacityDatalist = document.getElementById('quote-capacity-options-v2');
    if (capacityDatalist && !goodsLift) {
      const configured = (Array.isArray(specOptions.passengerCapacity) ? specOptions.passengerCapacity : []).map(value => String(value).match(/\d+/)?.[0]).filter(Boolean);
      if (persons != null && !configured.includes(String(persons))) configured.push(String(persons));
      capacityDatalist.innerHTML = configured.map(value => `<option value="${escapeHtml(value)}"></option>`).join('');
    }
    const quoteId = Store.nextId('QT');
    const quoteNumber = String(quoteId.match(/QT-(\d+)/)?.[1] || '0001').padStart(4, '0');
    const now = new Date(); const valid = new Date(now.getTime() + 30 * 86400000);
    const qty = Number(document.getElementById('quote-qty-v2').value) || 1;
    const quote = Store.create('quotations', {
      id: quoteId,
      refNo: `VTS/NI/${now.getFullYear()}/Q${quoteNumber}`,
      validUntil: `${valid.getFullYear()}-${String(valid.getMonth() + 1).padStart(2, '0')}-${String(valid.getDate()).padStart(2, '0')}`,
      version: `v${previous.length + 1}`, leadId: lead?.id || '', customerId: customer?.id || '',
      customer: customerName, site: document.getElementById('quote-site-v2').value.trim(),
      liftType: document.getElementById('quote-lift-v2').value,
      floors: floorInput,
      stops: calculatedStops ?? '',
      capacity: goodsLift && capacityInput ? `${capacityInput} kg` : capacityInput,
      quantity: qty,
      basic: amount, discount: 0, gst: gstPct, final: finalAmount, status: 'Draft',
      followUpRemarks: document.getElementById('quote-remarks-v3')?.value || '', doors: lead?.doors || '',
      spec: {
        units: qty, persons: goodsLift ? '' : (persons ?? ''), kg: kg ?? '',
        passengerCapacity: goodsLift || persons == null ? '' : `${persons} persons`,
        floors: normalizedFloors, floorDesignation: normalizedFloors,
        stops: calculatedStops ?? '', openings: calculatedStops ?? '',
        ...(preset ? {
          cabinWidthMm: preset.cabinWidthMm, cabinDepthMm: preset.cabinDepthMm, cabinHeightMm: preset.cabinHeightMm,
          doorWidthMm: preset.doorWidthMm, doorHeightMm: preset.doorHeightMm,
          motorKw: preset.motorKw, speedMps: preset.speedMps,
          shaftWidthMm: preset.shaftWidthMm, shaftDepthMm: preset.shaftDepthMm,
          pitDepthMm: preset.pitDepthMm, overheadMm: preset.overheadMm, floorToFloorMm: preset.floorToFloorMm
        } : {}),
        autoFilled: { persons: !goodsLift && persons != null, kg: kg != null, stops: calculatedStops != null, openings: calculatedStops != null, preset: Boolean(preset) }
      },
      design: preset ? { cabinSize: `${preset.cabinWidthMm} × ${preset.cabinDepthMm} × ${preset.cabinHeightMm} mm`, doorClearWidthMm: `${preset.doorWidthMm} mm`, doorClearHeightMm: `${preset.doorHeightMm} mm` } : {},
      features: { safety: [], standard: [] },
      options: (settings.optionalFeatures || settings.quotationTemplate?.options || []).map(item => ({ ...item, selected: false })),
      pricing: { package: 'Standard', basePrice: amount / qty, qty, optionsTotal: 0, discount: 0, gstPct, net: amount, final: finalAmount, inWords: amountInWordsIndian(finalAmount) },
      terms: { payment: [], validityDays: 30, deliveryWeeks: 15, freeMaintMonths: 12, notes: [] }, revisions: []
    });
    if (lead) Store.update('leads', lead.id, { quotationId: quote.id, status: ['Converted', 'Lost'].includes(lead.status) ? lead.status : 'Negotiation' });
    form.reset();
    document.getElementById('new-quote-v2').close();
    renderQuotes();
    if (openEditor) location.href = `quotation_editor_v2.html?id=${encodeURIComponent(quote.id)}`;
  }

  function initializeQuotations() {
    const form = document.getElementById('new-quote-form-v2');
    if (!form) return;
    quoteStatusControl(form);
    const previewDialog = document.getElementById('quote-pdf-preview');
    document.getElementById('quote-pdf-close')?.addEventListener('click', () => previewDialog?.close());
    const printButton = document.getElementById('quote-pdf-print');
    const frameHasQuotation = frame => {
      try { return frame?.contentDocument?.querySelectorAll('#quotation-print-content .print-page').length >= 1; }
      catch (error) { return false; }
    };
    if (printButton) printButton.disabled = true;
    document.getElementById('quote-pdf-frame')?.addEventListener('load', () => {
      const frame = document.getElementById('quote-pdf-frame');
      const ready = frameHasQuotation(frame);
      if (printButton) {
        printButton.disabled = false;
        printButton.title = ready
          ? 'Open the browser print dialog to print or save as PDF'
          : 'Open the quotation print page to print or save as PDF';
      }
    });
    printButton?.addEventListener('click', () => {
      const frame = document.getElementById('quote-pdf-frame');
      if (printButton.disabled) return;
      const ready = frameHasQuotation(frame);
      if (!ready) {
        const url = new URL('quotation_print_v2.html', window.location.href);
        url.searchParams.set('id', printButton.dataset.quoteId || '');
        url.searchParams.set('print', '1');
        window.open(url.href, '_blank', 'noopener');
        return;
      }
      try {
        frame.contentWindow.focus();
        frame.contentWindow.print();
      } catch (error) {
        console.error('Could not open quotation print dialog.', error);
      }
    });
    populateQuotationCustomers();
    populateQuotationSpecOptions();
    ['quote-floors-v2', 'quote-cap-v2'].forEach(id => document.getElementById(id)?.addEventListener('input', updateNewQuoteCalculationHints));
    document.getElementById('quote-lift-v2')?.addEventListener('change', updateNewQuoteCalculationHints);
    document.querySelector('#new-quote-v2 .quotation-editor-link')?.addEventListener('click', event => {
      event.preventDefault();
      saveQuoteV2({ openEditor: true, forceDraft: true });
    });
    initializeProjectConversionDialog();
    window.saveQuoteV2 = saveQuoteV2;
    renderQuotes();
    const lead = getPageParam('leadId') ? Store.get('leads', getPageParam('leadId')) : null;
    if (lead) prefillQuoteFromLead(lead);
    updateNewQuoteCalculationHints();
    const detailedEditor = document.querySelector('#new-quote-v2 a[href*="quotation_editor_v2"]');
    if (detailedEditor && lead) detailedEditor.href = `quotation_editor_v2.html?leadId=${encodeURIComponent(lead.id)}`;
    if (location.hash === '#new' && !document.getElementById('new-quote-v2').open) document.getElementById('new-quote-v2').showModal();
  }

  function quotationNetValue(quote) {
    if (!quote) return 0;
    const net = Number(quote.pricing?.net);
    if (Number.isFinite(net) && net > 0) return net;
    return Number(quote.basic) || Number(quote.final) || 0;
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
    const quoteNet = quotationNetValue(quote);
    document.getElementById('convert-quote-summary').textContent = `${quote.id} ${quote.version || 'v1'} · ${quote.customer} · ${quote.liftType} · Net ${inr(quoteNet)} (Total ${formatMoney(quote.final)})`;
    dialog.dataset.quoteAmount = String(quoteNet);
    const employees = document.getElementById('convert-employee-select');
    employees.innerHTML = '<option value="">Select an employee to assign...</option>' + Store.list('users').map(user => `<option value="${escapeHtml(user.id)}">${escapeHtml(user.name)} (${escapeHtml(user.role)})</option>`).join('');
    document.getElementById('convert-employees-list').innerHTML = '';
    dialog.dataset.employeeIds = '[]';
    fillConvertContractorSelect('');
    const catSelect = document.getElementById('convert-new-contractor-category');
    if (catSelect) catSelect.value = 'Unloading';
    const basisSelect = document.getElementById('convert-basis');
    if (basisSelect) basisSelect.value = DEFAULT_BASIS[catSelect?.value] || 'fixed';
    const fixedInput = document.getElementById('convert-fixed');
    if (fixedInput) fixedInput.value = '';
    const percentInput = document.getElementById('convert-percent');
    if (percentInput) percentInput.value = '';
    const errBox = document.getElementById('convert-error');
    if (errBox) { errBox.textContent = ''; errBox.classList.add('hidden'); }
    if (convertTermsRefresh) convertTermsRefresh();
    document.getElementById('convert-contractors-list').innerHTML = '';
    dialog.dataset.assignments = '[]';
    document.getElementById('convert-quote-total').textContent = inr(quoteNet);
    document.getElementById('convert-contractor-total').textContent = inr(0);
    const remaining = document.getElementById('convert-remaining');
    remaining.textContent = `Remaining: ${inr(quoteNet)}`;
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
      doors: quote.doors || '', spec: quote.spec || {}, design: quote.design || {}, finalValue: quote.final,
      advanceReceived: Number(quote.advanceReceived) || 0, targetHandoverDate: target,
      contractorId: contractor.id, contractorName: contractor.name, contractors: contractor.assignments || [], assignedEmployeeIds: contractor.employeeIds || [], status: 'Confirmed', projectId: ''
    });
    const project = Store.create('projects', {
      name: `${quote.customer} - ${quote.liftType || 'Elevator'}`,
      customerId: quote.customerId, customer: quote.customer, site: quote.site,
      siteAddress: quote.site, contractorId: contractor.id, contractorName: contractor.name, contractors: contractor.assignments || [], assignedEmployeeIds: contractor.employeeIds || [], projectManager: (contractor.employeeNames || [])[0] || 'Amit Kulkarni',
      leadId: quote.leadId, quotationId: quote.id, orderId: order.id,
      liftType: quote.liftType, capacity: quote.capacity, stops: quote.stops,
      doors: quote.doors || '', spec: quote.spec || {}, design: quote.design || {}, features: quote.features || {}, finalValue: quote.final,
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
      const projectId = getPageParam('id');
      const project = projectId ? Store.get('projects', projectId) : null;
      const termsControls = document.getElementById('nc-basis') && project && document.getElementById('project-assigned-contractors');
      let terms = null;
      if (termsControls) {
        terms = readTerms('nc-', '', projectValue(project));
        const termsError = validateTerms(terms);
        if (termsError) {
          showContractorFeedback(termsError, true);
          return;
        }
      }
      const customFields = {};
      fieldRows().forEach(row => {
        const key = row.querySelector('[data-nc-field-name]').value.trim();
        const value = row.querySelector('[data-nc-field-value]').value.trim();
        if (key) customFields[key] = value;
      });
      const contractor = Store.list('contractors', item => item.name.toLowerCase() === name.toLowerCase())[0] || Store.create('contractors', {
        name,
        mobile: document.getElementById('nc-mobile').value.trim(),
        address: document.getElementById('nc-address').value.trim(),
        category: document.getElementById('nc-category').value,
        customFields
      });
      form.reset();
      fieldsList.innerHTML = '';
      if (ncFormTermsRefresh) ncFormTermsRefresh();
      dialog.close();
      fillConvertContractorSelect(contractor.id);
      if (terms) {
        terms.contractorId = contractor.id;
        terms.name = contractor.name;
        saveAssignment(project, terms);
        return;
      }
      const convertCat = document.getElementById('convert-new-contractor-category');
      const convertBasis = document.getElementById('convert-basis');
      if (convertCat && convertBasis) {
        convertCat.value = contractor.category || 'Other';
        convertBasis.value = DEFAULT_BASIS[convertCat.value] || 'fixed';
        if (convertTermsRefresh) convertTermsRefresh();
        const focusEl = convertBasis.value === 'percent' ? document.getElementById('convert-percent') : document.getElementById('convert-fixed');
        if (focusEl) focusEl.focus();
      }
      if (projectId && document.getElementById('project-assigned-contractors')) {
        const assignments = Array.isArray(project.contractors) ? project.contractors.slice() : [];
        const assigned = assignments.some(item => {
          const assignedName = typeof item === 'string' ? Store.get('contractors', item)?.name || item : item?.name || Store.get('contractors', item?.id)?.name;
          return assignedName?.toLowerCase() === contractor.name.toLowerCase();
        }) || project.contractorId === contractor.id || project.contractorName?.toLowerCase() === contractor.name.toLowerCase();
        if (!assigned) {
          assignments.push({ id: contractor.id, contractorId: contractor.id, name: contractor.name, category: contractor.category || 'Installation', basis: 'fixed', fixedAmount: 0, percent: 0, baseAmount: 0, amount: 0 });
          Store.update('projects', projectId, { contractors: assignments });
        }
        document.getElementById('project-contractor-feedback').textContent = assigned ? `${contractor.name} is already assigned to this project.` : `${contractor.name} added and assigned to this project.`;
        renderProject(projectId);
      }
    });
  }

  let ncFormTermsRefresh = null;
  let assignTermsRefresh = null;
  let convertTermsRefresh = null;

  function initializeProjectConversionDialog() {
    const dialog = document.getElementById('convert-project-dialog');
    const form = document.getElementById('convert-project-form');
    const select = document.getElementById('convert-contractor-select');
    if (!dialog || !form || !select) return;
    initializeNewContractorDialog();
    const employeeSelect = document.getElementById('convert-employee-select');
    const catSelect = document.getElementById('convert-new-contractor-category');
    const basisSelect = document.getElementById('convert-basis');
    const fixedWrap = document.getElementById('convert-fixed-wrap');
    const percentWrap = document.getElementById('convert-percent-wrap');
    const fixedInput = document.getElementById('convert-fixed');
    const percentInput = document.getElementById('convert-percent');
    const previewEl = document.getElementById('convert-preview');
    const errorEl = document.getElementById('convert-error');
    const getConvertQuoteNet = () => Number(dialog.dataset.quoteAmount || 0);
    const showConvertError = msg => {
      if (!errorEl) return;
      errorEl.textContent = msg || '';
      errorEl.classList.toggle('hidden', !msg);
    };
    convertTermsRefresh = () => {
      const isPercent = basisSelect.value === 'percent';
      fixedWrap.classList.toggle('hidden', isPercent);
      percentWrap.classList.toggle('hidden', !isPercent);
      const pv = getConvertQuoteNet();
      const amt = contractorAmount({ basis: basisSelect.value, fixedAmount: fixedInput.value, percent: percentInput.value }, pv);
      previewEl.textContent = isPercent ? `${percentInput.value || 0}% of ${inr(pv)} = ${inr(amt)}` : `Full payment: ${inr(amt)}`;
    };
    [basisSelect, fixedInput, percentInput].forEach(el => {
      el.addEventListener('input', convertTermsRefresh);
      el.addEventListener('change', convertTermsRefresh);
    });
    catSelect.addEventListener('change', () => {
      basisSelect.value = DEFAULT_BASIS[catSelect.value] || 'fixed';
      convertTermsRefresh();
    });
    convertTermsRefresh();
    select.addEventListener('change', () => {
      if (select.value === '__new__') {
        select.value = '';
        document.getElementById('new-contractor-dialog').showModal();
      } else if (select.value) {
        catSelect.value = Store.get('contractors', select.value)?.category || 'Other';
        basisSelect.value = DEFAULT_BASIS[catSelect.value] || 'fixed';
        convertTermsRefresh();
        showConvertError('');
      }
    });
    const assignments = () => JSON.parse(dialog.dataset.assignments || '[]');
    const updateBudget = () => {
      const quoteAmount = getConvertQuoteNet();
      const total = assignments().reduce((sum, item) => sum + contractorAmount(effectiveAssignment(item, quoteAmount), quoteAmount), 0);
      document.getElementById('convert-contractor-total').textContent = inr(total);
      const remaining = document.getElementById('convert-remaining');
      const balance = quoteAmount - total;
      remaining.textContent = `${balance >= 0 ? 'Remaining' : 'Over budget'}: ${inr(Math.abs(balance))}`;
      remaining.className = `ml-2 rounded-full px-2 py-1 ${balance >= 0 ? 'bg-status-success-bg text-status-success-text' : 'bg-status-danger-bg text-status-danger-text'}`;
    };
    const renderAssignments = () => {
      const rows = assignments();
      const quoteAmount = getConvertQuoteNet();
      document.getElementById('convert-contractors-list').innerHTML = rows.length ? rows.map((item, index) => `<div class="flex items-center justify-between gap-3 rounded-lg border border-border bg-surface px-3 py-2.5"><div class="min-w-0 flex-1"><div class="flex flex-wrap items-center gap-2"><span class="text-sm font-medium">${escapeHtml(item.name)}</span><span class="shrink-0 rounded-md bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-on-surface-muted">${escapeHtml(item.category || 'Other')}</span></div><p class="mt-0.5 text-caption-sm text-on-surface-muted tabular-nums">${escapeHtml(termsLine(item, quoteAmount))}</p></div><button type="button" data-remove-contractor="${escapeHtml(item.contractorId || item.id)}" data-index="${index}" class="shrink-0 rounded px-2 py-1 text-on-surface-muted hover:bg-surface-subtle" aria-label="Remove ${escapeHtml(item.name)}">×</button></div>`).join('') : '<div class="rounded-lg border border-dashed border-border p-3 text-center text-xs text-on-surface-muted">No contractors added yet. Select or enter a contractor above.</div>';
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
      const category = catSelect.value;
      const basis = basisSelect.value;
      const quoteNet = getConvertQuoteNet();
      const existing = select.value && select.value !== '__new__' ? Store.get('contractors', select.value) : null;
      if (!existing) { showConvertError('Select a contractor first.'); select.focus(); return; }
      const rows = assignments();
      if (rows.some(row => (row.contractorId || row.id) === existing.id)) {
        showConvertError(`${existing.name} is already added.`);
        return;
      }
      const entry = {
        id: existing.id,
        contractorId: existing.id,
        name: existing.name,
        category,
        basis,
        fixedAmount: basis === 'fixed' ? (Number(fixedInput.value) || 0) : 0,
        percent: basis === 'percent' ? (Number(percentInput.value) || 0) : 0,
        baseAmount: basis === 'percent' ? quoteNet : 0,
        phone: existing.mobile || existing.phone || '',
        address: existing.address || ''
      };
      const termsError = validateTerms(entry);
      if (termsError) { showConvertError(termsError); return; }
      entry.amount = contractorAmount(entry, quoteNet);
      showConvertError('');
      rows.push(entry);
      fixedInput.value = '';
      percentInput.value = '';
      select.value = '';
      convertTermsRefresh();
      dialog.dataset.assignments = JSON.stringify(rows);
      renderAssignments();
    });
    document.getElementById('convert-project-close').addEventListener('click', () => dialog.close());
    document.getElementById('convert-project-cancel').addEventListener('click', () => dialog.close());
    form.addEventListener('submit', event => {
      event.preventDefault();
      const quoteId = dialog.dataset.quoteId;
      const rows = assignments(); if (!rows.length) { showConvertError('Add at least one contractor before creating the project.'); select.focus(); return; }
      const quoteNet = getConvertQuoteNet();
      const contractors = rows.map(item => {
        const contractor = Store.get('contractors', item.contractorId || item.id) || Store.create('contractors', { name: item.name, category: item.category, phone: item.phone, address: item.address });
        const normalized = normalizeAssignment({ ...item, id: contractor.id, contractorId: contractor.id });
        normalized.amount = contractorAmount(effectiveAssignment(normalized, quoteNet), quoteNet);
        return normalized;
      });
      const employeeIds = JSON.parse(dialog.dataset.employeeIds || '[]');
      const contractor = { ...contractors[0], assignments: contractors, employeeIds, employeeNames: employeeIds.map(id => Store.get('users', id)?.name).filter(Boolean) };
      dialog.close();
      createProjectFromApprovedQuote(quoteId, contractor);
    });
  }

  const QUOTE_SPEC_FIELDS = {
    units: 'Unit Nos', persons: 'Persons', kg: 'Capacity (kg)', machinePosition: 'Machine position', passengerCapacity: 'Passenger capacity', weightKg: 'Capacity (kg)',
    floors: 'Floor designation', stops: 'Stops', openings: 'Openings', motorType: 'Motor type', motorCapacityKw: 'Motor capacity',
    driveControl: 'Drive / controller', speedMps: 'Speed', accessibility: 'Accessibility', operation: 'Operation', makeRoping: 'Make / roping',
    minimumFloorToFloorMm: 'Minimum floor-to-floor', overheadMm: 'Overhead', pitDepthMm: 'Pit depth', shaftWalls: 'Shaft walls',
    shaftAvailable: 'Shaft available', shaftWidthMm: 'Shaft width', shaftDepthMm: 'Shaft depth', travelM: 'Approx. travel'
  };
  const QUOTE_DESIGN_FIELDS = {
    cabinSize: 'Cabin clear size', cabinFinish: 'Cabin finish', rearPanels: 'Rear panels', sidePanels: 'Side panels', flooring: 'Flooring',
    falseCeiling: 'False ceiling', illumination: 'Lighting', ventilation: 'Ventilation', carOperatingPanel: 'Car operating panel',
    landingOperatingPanel: 'Landing operating panel', display: 'Displays', doorOperation: 'Door operation', doorClearWidthMm: 'Door clear width',
    doorClearHeightMm: 'Door clear height', doorFinish: 'Door finish', doorStyle: 'Door style'
  };

  function amountInWordsIndian(input) {
    const number = Math.max(0, Math.round(Number(input) || 0));
    if (!number) return 'Zero rupees only';
    const small = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
    const underThousand = value => {
      const parts = [];
      if (value >= 100) { parts.push(`${small[Math.floor(value / 100)]} Hundred`); value %= 100; }
      if (value >= 20) { parts.push(tens[Math.floor(value / 10)]); value %= 10; }
      if (value) parts.push(small[value]);
      return parts.join(' ');
    };
    let rest = number; const chunks = [];
    [['Crore', 10000000], ['Lakh', 100000], ['Thousand', 1000], ['', 1]].forEach(([label, size]) => {
      const part = Math.floor(rest / size); rest %= size;
      if (part) chunks.push(`${underThousand(part)}${label ? ` ${label}` : ''}`);
    });
    return `${chunks.join(' ')} rupees only`;
  }

  function quoteFieldMarkup(path, label, value, type = 'text', attributes = '') {
    const safePath = escapeHtml(path);
    const content = type === 'textarea'
      ? `<textarea data-quote-path="${safePath}" rows="2" class="w-full rounded border border-border px-gutter-md py-gutter-sm font-body text-body-md">${escapeHtml(value ?? '')}</textarea>`
      : `<input data-quote-path="${safePath}" type="${type}" value="${escapeHtml(value ?? '')}" ${attributes} class="w-full rounded border border-border px-gutter-md py-gutter-sm font-body text-body-md">`;
    return `<label class="block font-caption text-caption-sm">${escapeHtml(label)}${content}</label>`;
  }

  function renderQuoteChecklists(root, quote, key, defaults) {
    const values = quote.features?.[key] || defaults.map(name => ({ name, selected: true }));
    root.innerHTML = values.map((item, index) => `<label class="flex items-center gap-gutter-sm rounded border border-border p-gutter-sm font-body text-body-md"><input type="checkbox" data-feature-group="${key}" data-feature-index="${index}" ${item.selected ? 'checked' : ''} class="rounded border-border text-primary"><span>${escapeHtml(item.name)}</span></label>`).join('');
  }

  function updateQuotePreview() {
    const valueAt = path => document.querySelector(`[data-quote-path="${path}"]`)?.value;
    const qty = Math.max(1, Number(valueAt('pricing.qty')) || 1);
    const base = Math.max(0, Number(valueAt('pricing.basePrice')) || 0);
    const discount = Math.max(0, Number(valueAt('pricing.discount')) || 0);
    const gst = Math.max(0, Number(valueAt('pricing.gstPct')) || 0);
    const options = [...document.querySelectorAll('[data-option-price]')].reduce((sum, input) => {
      const checkbox = document.querySelector(`[data-option-index="${input.dataset.optionPrice}"]`);
      return sum + (checkbox?.checked ? (Number(input.value) || 0) : 0);
    }, 0);
    const net = Math.max(0, base * qty + options - discount);
    const final = Math.round(net * (1 + gst / 100));
    const money = value => `₹ ${Number(value).toLocaleString('en-IN')}`;
    ['q-preview-base', 'q-preview-options', 'q-preview-net', 'q-preview-final'].forEach((id, index) => {
      const node = document.getElementById(id);
      if (node) node.textContent = money([base * qty, options, net, final][index]);
    });
    const words = amountInWordsIndian(final);
    const wordNode = document.getElementById('q-preview-words'); if (wordNode) wordNode.textContent = words;
    const customer = document.getElementById('qe-customer')?.value || 'Customer';
    const lift = document.getElementById('qe-lift-type')?.value || 'Lift';
    const preview = document.getElementById('q-preview-summary');
    if (preview) preview.textContent = `${customer} · ${lift} · Qty ${qty}`;
  }
  window.calcQuoteTotal = updateQuotePreview;

  function initializeQuotationEditor() {
    if (!location.pathname.includes('quotation_editor_v2')) return;
    const quoteId = getPageParam('id');
    const quote = quoteId ? Store.get('quotations', quoteId) : null;
    const leadId = getPageParam('leadId');
    const lead = !quote && leadId ? Store.get('leads', leadId) : null;
    const leadCustomer = lead ? Store.get('customers', lead.customerId) : null;
    const content = document.getElementById('quotation-editor-content');
    if (!content || (quoteId && !quote)) return;
    const editorSettings = Store.get('settings', 'settings') || {};
    const template = editorSettings.quotationTemplate || {};
    const configuredLiftTypes = Array.isArray(editorSettings.specOptions?.liftType) ? editorSettings.specOptions.liftType : [];
    const configuredPresets = Array.isArray(editorSettings.liftPresets) ? editorSettings.liftPresets : [];
    const current = quote || {
      customer: leadCustomer?.name || lead?.name || '', customerId: lead?.customerId || '', site: lead?.siteAddress || lead?.site || '',
      liftType: lead?.liftType || configuredLiftTypes[0] || '', capacity: lead?.capacity || '8 Pax', floors: lead?.stops ? `G+${Number(lead.stops) - 1}` : 'G+4',
      stops: lead?.stops || 5, doors: lead?.doors || '', spec: {}, design: {}, features: {}, options: template.options || [],
      pricing: { package: 'Standard', basePrice: 0, qty: 1, optionsTotal: 0, discount: 0, gstPct: 18 },
      terms: { payment: template.paymentTerms || [], validityDays: 30, deliveryWeeks: 15, freeMaintMonths: 12, notes: template.notes || [] }, status: 'Draft'
    };
    const price = current.pricing || { basePrice: current.basic || 0, qty: current.quantity || 1, discount: current.discount || 0, gstPct: current.gst ?? 18 };
    const savedSpec = current.spec || {};
    const isGoodsLift = /goods/i.test(current.liftType || '');
    const floorDesignation = String(savedSpec.floorDesignation ?? savedSpec.floors ?? current.floors ?? '');
    const parsedPersons = isGoodsLift ? '' : (Number(String(savedSpec.persons ?? savedSpec.passengerCapacity ?? current.capacity ?? '').match(/^\s*(\d+)/)?.[1]) || '');
    const computedStops = QuoteCalc.stopsFromFloors(floorDesignation);
    const calculatedKg = isGoodsLift
      ? Number(String(current.capacity || '').match(/\d+(?:\.\d+)?/)?.[0]) || ''
      : (parsedPersons ? QuoteCalc.personsToKg(parsedPersons) : '');
    const savedKg = savedSpec.kg ?? savedSpec.weightKg;
    const shownKg = savedKg !== undefined && savedKg !== '' ? savedKg : calculatedKg;
    const savedStops = savedSpec.stops;
    const shownStops = savedStops !== undefined && savedStops !== '' ? savedStops : (computedStops ?? current.stops ?? '');
    const savedOpenings = savedSpec.openings;
    const shownOpenings = savedOpenings !== undefined && savedOpenings !== '' ? savedOpenings : (computedStops ?? shownStops);
    const differs = (saved, calculated) => saved !== undefined && saved !== '' && (calculated === '' || Number(saved) !== Number(calculated));
    const manualAttr = (saved, calculated) => differs(saved, calculated) ? 'data-manual="1"' : '';
    const heading = document.getElementById('quotation-editor-title');
    const quoteNumber = current.refNo || 'Assigned on save';
    const revision = (current.revisions || []).length;
    if (heading) heading.textContent = quote ? `${quoteNumber} · ${current.status === 'Sent' ? `Revision R${revision + 1}` : revision ? `Revision R${revision}` : current.version || 'Original'}` : 'New Lift Quotation';
    const derivedSpecKeys = new Set(['persons', 'kg', 'weightKg', 'floors', 'floorDesignation', 'stops', 'openings']);
    derivedSpecKeys.add('passengerCapacity');
    const specMarkup = Object.entries(QUOTE_SPEC_FIELDS).filter(([key]) => !derivedSpecKeys.has(key)).map(([key, label]) => quoteFieldMarkup(`spec.${key}`, label, current.spec?.[key] ?? '', ['units'].includes(key) ? 'number' : 'text')).join('');
    const designMarkup = Object.entries(QUOTE_DESIGN_FIELDS).map(([key, label]) => quoteFieldMarkup(`design.${key}`, label, current.design?.[key] ?? '', 'text')).join('');
    const options = (current.options?.length ? current.options : template.options || []).map((item, index) => `<div class="grid grid-cols-[1fr_150px_auto] items-center gap-gutter-md rounded border border-border p-gutter-md"><span class="font-body text-body-md">${escapeHtml(item.name)}</span><label class="font-caption text-caption-sm">Price<input data-option-price="${index}" type="number" min="0" value="${Number(item.price || 0)}" class="mt-gutter-xs w-full rounded border border-border px-gutter-md py-gutter-sm"></label><label class="flex items-center gap-gutter-sm font-caption text-caption-sm"><input type="checkbox" data-option-index="${index}" ${item.selected ? 'checked' : ''} class="rounded border-border text-primary">Include</label></div>`).join('');
    const paymentRows = (current.terms?.payment || template.paymentTerms || []).map((item, index) => `<div class="grid grid-cols-[130px_1fr] gap-gutter-md">${quoteFieldMarkup(`terms.payment.${index}.percent`, 'Payment %', item.percent, 'number')}${quoteFieldMarkup(`terms.payment.${index}.description`, 'Milestone', item.description)}</div>`).join('');
    const today = new Date(); const valid = current.validUntil || new Date(today.getTime() + 30 * 86400000).toISOString().slice(0, 10);
    const quoteNo = current.refNo || `VTS/NI/${today.getFullYear()}/Q${String((Number(Store.get('settings', 'settings')?.counters?.QT) || 0) + 1).padStart(4, '0')}`;
    content.innerHTML = `
      <section class="rounded-md border border-border bg-surface p-gutter-xl shadow-sm space-y-gutter-lg"><div class="flex flex-wrap items-center justify-between gap-gutter-md"><div><h2 class="font-body text-body-md font-semibold">Customer and quotation</h2><p class="font-caption text-caption-sm text-on-surface-muted">${escapeHtml(quoteNo)} · Valid until ${escapeHtml(valid)}</p></div><select id="qe-status" class="rounded border border-border px-gutter-md py-gutter-sm"><option>Draft</option><option>Sent</option><option>Negotiation</option><option>Approved</option><option>Rejected</option></select></div><div class="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">${quoteFieldMarkup('customer','Customer',current.customer)}${quoteFieldMarkup('site','Site / location',current.site)}<label class="block font-caption text-caption-sm">Lift type<select id="qe-lift-type" data-quote-path="liftType" class="w-full rounded border border-border px-gutter-md py-gutter-sm">${configuredLiftTypes.map(type => `<option value="${escapeHtml(type)}" ${String(current.liftType) === String(type) ? 'selected' : ''}>${escapeHtml(type)}</option>`).join('')}</select></label>${quoteFieldMarkup('spec.persons','Persons',parsedPersons,'number',manualAttr(savedSpec.persons, parsedPersons))}${quoteFieldMarkup('spec.kg','Capacity (kg)',shownKg,'number',manualAttr(savedKg, calculatedKg))}${quoteFieldMarkup('spec.floorDesignation','Floor designation',floorDesignation,'text')}${quoteFieldMarkup('spec.stops','Stops',shownStops,'number',manualAttr(savedStops, computedStops))}${quoteFieldMarkup('spec.openings','Openings',shownOpenings,'number',manualAttr(savedOpenings, computedStops))}${quoteFieldMarkup('doors','Door configuration',current.doors || current.design?.doorOperation)}${quoteFieldMarkup('pricing.qty','Quantity',price.qty || 1,'number')}</div><label class="block font-caption text-caption-sm">Lift preset<select id="qe-preset" class="mt-gutter-xs w-full md:w-96 rounded border border-border px-gutter-md py-gutter-sm"><option value="">Choose preset to auto-fill</option>${configuredPresets.map((preset, index) => `<option value="${index}">${escapeHtml(preset.name || `${preset.liftType} · ${preset.persons} persons`)}</option>`).join('')}</select></label></section>
      <section class="rounded-md border border-border bg-surface p-gutter-xl shadow-sm space-y-gutter-md"><div><h2 class="font-body text-body-md font-semibold">Specification</h2><p class="font-caption text-caption-sm text-on-surface-muted">Technical and site dimensions from the specification sheet.</p></div><div class="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">${specMarkup}</div></section>
      <section class="rounded-md border border-border bg-surface p-gutter-xl shadow-sm space-y-gutter-md"><div><h2 class="font-body text-body-md font-semibold">Design and Doors</h2><p class="font-caption text-caption-sm text-on-surface-muted">Cabin, operating panel, display and door finishes.</p></div><div class="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">${designMarkup}</div></section>
      <section class="rounded-md border border-border bg-surface p-gutter-xl shadow-sm space-y-gutter-lg"><h2 class="font-body text-body-md font-semibold">Features</h2><div><h3 class="font-caption text-caption-sm mb-gutter-sm">Safety features</h3><div id="qe-safety" class="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm"></div></div><div><h3 class="font-caption text-caption-sm mb-gutter-sm">Standard features</h3><div id="qe-standard" class="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm"></div></div><div class="space-y-gutter-sm"><h3 class="font-caption text-caption-sm">Optional features</h3>${options}</div></section>
      <section class="rounded-md border border-border bg-surface p-gutter-xl shadow-sm space-y-gutter-lg"><h2 class="font-body text-body-md font-semibold">Pricing and Terms</h2><div class="grid grid-cols-1 md:grid-cols-4 gap-gutter-md"><label class="block font-caption text-caption-sm">Package<select id="q-package" class="mt-gutter-xs w-full rounded border border-border px-gutter-md py-gutter-sm"><option>Standard</option><option>Classic</option><option>Premium</option></select></label>${quoteFieldMarkup('pricing.basePrice','Base price per unit (₹)',price.basePrice || 0,'number')}${quoteFieldMarkup('pricing.discount','Discount (₹)',price.discount || 0,'number')}${quoteFieldMarkup('pricing.gstPct','GST (%)',price.gstPct ?? 18,'number')}${quoteFieldMarkup('terms.validityDays','Validity (days)',current.terms?.validityDays ?? 30,'number')}${quoteFieldMarkup('terms.deliveryWeeks','Delivery (weeks)',current.terms?.deliveryWeeks ?? 15,'number')}${quoteFieldMarkup('terms.freeMaintMonths','Free maintenance (months)',current.terms?.freeMaintMonths ?? 12,'number')}</div><div class="space-y-gutter-md"><h3 class="font-caption text-caption-sm">Payment milestones</h3>${paymentRows}</div>${quoteFieldMarkup('terms.notesText','Additional conditions (one per line)',(current.terms?.notes || []).join('\n'),'textarea')}${quoteFieldMarkup('followUpRemarks','Internal follow-up remarks',current.followUpRemarks || '','textarea')}</section>
      <section class="rounded-md border border-border bg-surface p-gutter-xl shadow-sm space-y-gutter-md"><h2 class="font-body text-body-md font-semibold">Preview</h2><p id="q-preview-summary" class="font-caption text-caption-sm text-on-surface-muted"></p><div class="grid grid-cols-2 md:grid-cols-4 gap-gutter-md"><div><p class="font-caption text-caption-sm text-on-surface-muted">Base total</p><strong id="q-preview-base"></strong></div><div><p class="font-caption text-caption-sm text-on-surface-muted">Options</p><strong id="q-preview-options"></strong></div><div><p class="font-caption text-caption-sm text-on-surface-muted">Net before GST</p><strong id="q-preview-net"></strong></div><div><p class="font-caption text-caption-sm text-on-surface-muted">Final with GST</p><strong id="q-preview-final" class="text-primary"></strong></div></div><p class="rounded bg-surface-subtle p-gutter-md font-caption text-caption-sm">Amount in words: <strong id="q-preview-words"></strong></p><a id="qe-print-link" class="inline-flex text-primary underline" href="#">Open print preview</a></section>`;
    const status = document.getElementById('qe-status'); status.value = current.status || 'Draft';
    document.getElementById('q-package').value = price.package || 'Standard';
    const featureDefaults = template.safety || [];
    const standardDefaults = template.standard || [];
    renderQuoteChecklists(document.getElementById('qe-safety'), current, 'safety', featureDefaults);
    renderQuoteChecklists(document.getElementById('qe-standard'), current, 'standard', standardDefaults);
    document.getElementById('qe-print-link').href = quote ? `quotation_print_v2.html?id=${encodeURIComponent(quote.id)}` : '#';
    const mergePreset = (presetIndex, floors) => {
      const preset = configuredPresets[Number(presetIndex)];
      if (!preset) return;
      const floorText = floors || 'G+4';
      const stops = QuoteCalc.stopsFromFloors(floorText);
      const set = (selector, value) => { const node = content.querySelector(selector); if (node && value != null) node.value = value; };
      const setAutomatic = (path, value) => {
        const node = content.querySelector(`[data-quote-path="${path}"]`);
        if (node && node.dataset.manual !== '1') node.value = value ?? '';
      };
      setAutomatic('spec.floorDesignation', floorText);
      setAutomatic('spec.stops', stops);
      setAutomatic('spec.openings', stops);
      setAutomatic('spec.persons', preset.persons);
      setAutomatic('spec.kg', preset.kg);
      set('[data-quote-path="spec.floors"]', floorText);
      set('[data-quote-path="spec.passengerCapacity"]', `${preset.persons} persons`);
      set('[data-quote-path="spec.motorCapacityKw"]', `${preset.motorKw} kW`);
      set('[data-quote-path="spec.speedMps"]', `${preset.speedMps} m/s`);
      set('[data-quote-path="spec.shaftWidthMm"]', `${preset.shaftWidthMm} mm`);
      set('[data-quote-path="spec.shaftDepthMm"]', `${preset.shaftDepthMm} mm`);
      set('[data-quote-path="spec.pitDepthMm"]', `${preset.pitDepthMm} mm`);
      set('[data-quote-path="spec.overheadMm"]', `${preset.overheadMm} mm`);
      set('[data-quote-path="spec.minimumFloorToFloorMm"]', `${preset.floorToFloorMm} mm`);
      set('[data-quote-path="design.cabinSize"]', `${preset.cabinWidthMm} × ${preset.cabinDepthMm} × ${preset.cabinHeightMm} mm`);
      set('[data-quote-path="design.doorClearWidthMm"]', `${preset.doorWidthMm} mm`);
      set('[data-quote-path="design.doorClearHeightMm"]', `${preset.doorHeightMm} mm`);
      set('[data-quote-path="liftType"]', preset.liftType);
      updateQuotePreview();
    };
    content.querySelector('#qe-preset').addEventListener('change', event => mergePreset(event.target.value, content.querySelector('[data-quote-path="spec.floorDesignation"]')?.value));
    const setAutomatic = (path, value) => {
      const field = content.querySelector(`[data-quote-path="${path}"]`);
      if (field && field.dataset.manual !== '1') field.value = value ?? '';
    };
    const updateKgFromPersons = () => {
      if (/goods/i.test(content.querySelector('#qe-lift-type')?.value || '')) return;
      const persons = content.querySelector('[data-quote-path="spec.persons"]')?.value;
      setAutomatic('spec.kg', QuoteCalc.personsToKg(persons));
    };
    const updateStopsFromFloors = () => {
      const stops = QuoteCalc.stopsFromFloors(content.querySelector('[data-quote-path="spec.floorDesignation"]')?.value || '');
      setAutomatic('spec.stops', stops);
      setAutomatic('spec.openings', stops);
    };
    content.querySelectorAll(['[data-quote-path="spec.persons"]','[data-quote-path="spec.kg"]','[data-quote-path="spec.floorDesignation"]','[data-quote-path="spec.stops"]','[data-quote-path="spec.openings"]'].join(',')).forEach(field => {
      field.addEventListener('input', event => {
        event.currentTarget.dataset.manual = '1';
        if (event.currentTarget.dataset.quotePath === 'spec.persons') updateKgFromPersons();
        if (event.currentTarget.dataset.quotePath === 'spec.floorDesignation') updateStopsFromFloors();
      });
    });
    content.querySelector('#qe-lift-type')?.addEventListener('change', updateKgFromPersons);
    content.querySelector('[data-quote-path="pricing.qty"]').addEventListener('input', event => {
      const units = content.querySelector('[data-quote-path="spec.units"]');
      if (units) units.value = Math.max(1, Number(event.target.value) || 1);
    });
    content.addEventListener('input', updateQuotePreview); content.addEventListener('change', updateQuotePreview);
    const save = document.getElementById('qe-save');
    save.addEventListener('click', () => {
      if (!Auth.can('quotations', quote ? 'edit' : 'create')) return;
      const values = {};
      content.querySelectorAll('[data-quote-path]').forEach(input => {
        const parts = input.dataset.quotePath.split('.'); let cursor = values;
        parts.forEach((part, index) => {
          if (index === parts.length - 1) {
            const parsed = input.type === 'number' ? (input.value.trim() === '' ? '' : Number(input.value)) : input.value.trim();
            if (parts[0] === 'terms' && parts[1] === 'payment') {
              cursor[part] = parsed;
            } else cursor[part] = parsed;
          } else {
            const nextIsIndex = /^\d+$/.test(parts[index + 1]);
            cursor[part] ||= nextIsIndex ? [] : {};
            cursor = cursor[part];
          }
        });
      });
      const spec = { ...(quote?.spec || {}), ...(values.spec || {}) };
      const floorText = String(spec.floorDesignation ?? spec.floors ?? '').trim().toUpperCase();
      const computedStopsForSave = QuoteCalc.stopsFromFloors(floorText);
      spec.floorDesignation = floorText;
      spec.floors = floorText;
      const isGoodsForSave = /goods/i.test(values.liftType || current.liftType || '');
      const kgInputManual = content.querySelector('[data-quote-path="spec.kg"]')?.dataset.manual === '1';
      const stopsInputManual = content.querySelector('[data-quote-path="spec.stops"]')?.dataset.manual === '1';
      const openingsInputManual = content.querySelector('[data-quote-path="spec.openings"]')?.dataset.manual === '1';
      const personsForSave = Number(spec.persons) > 0 ? Number(spec.persons) : '';
      const kgForSave = spec.kg === '' || spec.kg == null ? (kgInputManual || isGoodsForSave ? '' : QuoteCalc.personsToKg(personsForSave) ?? '') : Number(spec.kg);
      spec.persons = personsForSave;
      spec.kg = kgForSave;
      if (kgForSave !== '') spec.weightKg = kgForSave;
      if (!isGoodsForSave && personsForSave !== '') spec.passengerCapacity = `${personsForSave} persons`;
      if ((spec.stops === '' || spec.stops == null) && !stopsInputManual && computedStopsForSave != null) spec.stops = computedStopsForSave;
      if ((spec.openings === '' || spec.openings == null) && !openingsInputManual && spec.stops !== '' && spec.stops != null) spec.openings = spec.stops;
      const design = { ...(quote?.design || {}), ...(values.design || {}) };
      const optionsSaved = [...content.querySelectorAll('[data-option-price]')].map(input => {
        const index = Number(input.dataset.optionPrice); const item = current.options?.[index] || template.options[index];
        return { name: item.name, price: Math.max(0, Number(input.value) || 0), selected: !!content.querySelector(`[data-option-index="${index}"]`)?.checked };
      });
      const featureGroups = {};
      ['safety','standard'].forEach(group => {
        const source = current.features?.[group] || (group === 'safety' ? featureDefaults : standardDefaults).map(name => ({ name, selected: true }));
        featureGroups[group] = source.map((item, index) => ({ ...item, selected: !!content.querySelector(`[data-feature-group="${group}"][data-feature-index="${index}"]`)?.checked }));
      });
      const qty = Math.max(1, Number(values.pricing?.qty || price.qty || 1));
      const basePrice = Math.max(0, Number(values.pricing?.basePrice ?? price.basePrice) || 0);
      const discount = Math.max(0, Number(values.pricing?.discount ?? price.discount) || 0);
      const gstPct = Math.max(0, Number(values.pricing?.gstPct ?? price.gstPct ?? 18) || 0);
      const optionsTotal = optionsSaved.filter(item => item.selected).reduce((sum, item) => sum + item.price, 0);
      const net = Math.max(0, basePrice * qty + optionsTotal - discount); const final = Math.round(net * (1 + gstPct / 100));
      const termsInput = content.querySelector('[data-quote-path="terms.notesText"]');
      const paymentValues = values.terms?.payment;
      const payment = Array.isArray(paymentValues) ? paymentValues.map(item => ({ percent: Number(item.percent || 0), description: item.description || '' })) : current.terms?.payment || [];
      const terms = { ...(quote?.terms || {}), ...(values.terms || {}), payment, notes: (termsInput?.value || '').split('\n').map(line => line.trim()).filter(Boolean) };
      delete terms.notesText;
      const allocatedId = quote?.id || Store.nextId('QT');
      const refNo = current.refNo || `VTS/NI/${new Date().getFullYear()}/Q${String(allocatedId.match(/QT-(\d+)/)?.[1] || '0001').padStart(4, '0')}`;
      const id = allocatedId;
      const snapshot = quote ? JSON.parse(JSON.stringify(quote)) : null;
      const revisions = [...(quote?.revisions || [])];
      if (quote?.status === 'Sent') revisions.push({ revision: revisions.length + 1, savedAt: new Date().toISOString(), snapshot });
      const customerName = values.customer || current.customer || leadCustomer?.name || lead?.name || '';
      const customer = Store.get('customers', current.customerId || lead?.customerId || '');
      const quoteData = {
        ...current, ...values, id, refNo, validUntil: current.validUntil || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
        leadId: current.leadId || lead?.id || '', customerId: current.customerId || lead?.customerId || '', customer: customer?.name || customerName,
        site: values.site || current.site || '', liftType: values.liftType || current.liftType || 'Passenger MRL',
        capacity: isGoodsForSave ? (kgForSave === '' ? current.capacity || '' : `${kgForSave} kg`) : (personsForSave === '' ? current.capacity || '' : `${personsForSave} persons`), floors: floorText || current.floors || '',
        stops: spec.stops === '' || spec.stops == null ? '' : Number(spec.stops), doors: values.doors || design.doorOperation || current.doors || '', quantity: qty,
        spec, design, features: featureGroups, options: optionsSaved,
        pricing: { package: document.getElementById('q-package').value, basePrice, qty, optionsTotal, discount, gstPct, net, final, inWords: amountInWordsIndian(final) },
        basic: basePrice, discount, gst: gstPct, final, status: status.value,
        followUpRemarks: values.followUpRemarks || '', terms, revisions,
        version: quote?.version || 'v1'
      };
      const saved = quote ? Store.update('quotations', quote.id, quoteData) : Store.create('quotations', quoteData);
      if (quoteData.leadId) {
        const linkedLead = Store.get('leads', quoteData.leadId);
        Store.update('leads', quoteData.leadId, { quotationId: saved.id, status: ['Converted', 'Lost'].includes(linkedLead?.status) ? linkedLead.status : 'Negotiation' });
      }
      location.href = 'quotations_v2.html';
    });
    updateQuotePreview();
  }

  function initializeQuotationTemplateSettings() {
    const editor = document.getElementById('quotation-template-json');
    if (!editor) return;
    const settings = Store.get('settings', 'settings') || {};
    const allowed = Auth.can('settings', 'edit');
    editor.readOnly = !allowed;
    let quotationTemplate = settings.quotationTemplate || {};
    const writeTextAreaLines = (selector, values) => { const node = document.querySelector(selector); if (node) node.value = (values || []).join('\n'); };
    const esc = value => escapeHtml(value == null ? '' : String(value));
    const addRow = (container, kind, record = {}) => {
      const row = document.createElement('div');
      row.className = 'grid gap-2 rounded border border-border p-3 md:grid-cols-4';
      if (kind === 'preset') {
        row.innerHTML = `<input data-preset-field="liftType" aria-label="Preset lift type" placeholder="Lift type" class="rounded border border-border px-2 py-2 text-sm md:col-span-2" value="${esc(record.liftType || record.name)}"><input data-preset-field="persons" aria-label="Persons" type="number" placeholder="Persons" class="rounded border border-border px-2 py-2 text-sm" value="${esc(record.persons)}"><input data-preset-field="kg" aria-label="Capacity kg" type="number" placeholder="kg" class="rounded border border-border px-2 py-2 text-sm" value="${esc(record.kg)}"><input data-preset-field="cabinWidthMm" aria-label="Cabin width mm" type="number" placeholder="Cabin W mm" class="rounded border border-border px-2 py-2 text-sm" value="${esc(record.cabinWidthMm)}"><input data-preset-field="cabinDepthMm" aria-label="Cabin depth mm" type="number" placeholder="Cabin D mm" class="rounded border border-border px-2 py-2 text-sm" value="${esc(record.cabinDepthMm)}"><input data-preset-field="cabinHeightMm" aria-label="Cabin height mm" type="number" placeholder="Cabin H mm" class="rounded border border-border px-2 py-2 text-sm" value="${esc(record.cabinHeightMm)}"><input data-preset-field="doorWidthMm" aria-label="Door width mm" type="number" placeholder="Door W mm" class="rounded border border-border px-2 py-2 text-sm" value="${esc(record.doorWidthMm)}"><input data-preset-field="doorHeightMm" aria-label="Door height mm" type="number" placeholder="Door H mm" class="rounded border border-border px-2 py-2 text-sm" value="${esc(record.doorHeightMm)}"><input data-preset-field="motorKw" aria-label="Motor kW" type="number" step="0.1" placeholder="Motor kW" class="rounded border border-border px-2 py-2 text-sm" value="${esc(record.motorKw)}"><input data-preset-field="speedMps" aria-label="Speed m/s" type="number" step="0.1" placeholder="Speed m/s" class="rounded border border-border px-2 py-2 text-sm" value="${esc(record.speedMps)}"><input data-preset-field="shaftWidthMm" aria-label="Shaft width mm" type="number" placeholder="Shaft W mm" class="rounded border border-border px-2 py-2 text-sm" value="${esc(record.shaftWidthMm)}"><input data-preset-field="shaftDepthMm" aria-label="Shaft depth mm" type="number" placeholder="Shaft D mm" class="rounded border border-border px-2 py-2 text-sm" value="${esc(record.shaftDepthMm)}"><input data-preset-field="pitDepthMm" aria-label="Pit mm" type="number" placeholder="Pit mm" class="rounded border border-border px-2 py-2 text-sm" value="${esc(record.pitDepthMm)}"><input data-preset-field="overheadMm" aria-label="Overhead mm" type="number" placeholder="Overhead mm" class="rounded border border-border px-2 py-2 text-sm" value="${esc(record.overheadMm)}"><input data-preset-field="floorToFloorMm" aria-label="Floor to floor mm" type="number" placeholder="Floor-to-floor mm" class="rounded border border-border px-2 py-2 text-sm" value="${esc(record.floorToFloorMm)}"><button type="button" data-remove-quotation-row class="rounded bg-status-danger-bg px-3 py-2 text-status-danger-text md:col-span-4">Remove preset</button>`;
      } else {
        row.innerHTML = `<input data-row-name aria-label="Name" placeholder="Name" class="rounded border border-border px-3 py-2 text-sm md:col-span-3" value="${esc(record.name)}"><input data-row-price aria-label="Price rupees" type="number" min="0" placeholder="Price ₹" class="rounded border border-border px-3 py-2 text-sm" value="${esc(record.price)}"><button type="button" data-remove-quotation-row class="rounded bg-status-danger-bg px-3 py-2 text-status-danger-text md:col-span-4">Remove</button>`;
      }
      row.querySelectorAll('input,button').forEach(control => { control.disabled = !allowed; });
      container.append(row);
    };
    const renderRows = (selector, kind, values) => { const container = document.querySelector(selector); if (!container) return; container.replaceChildren(); (values || []).forEach(item => addRow(container, kind, item)); };
    const setPanel = name => document.querySelectorAll('[data-quotation-panel]').forEach(panel => { panel.hidden = panel.dataset.quotationPanel !== name; });
    document.querySelectorAll('[data-quotation-tab]').forEach(tab => tab.addEventListener('click', () => setPanel(tab.dataset.quotationTab)));
    document.querySelectorAll('[data-add-quotation-row]').forEach(button => button.addEventListener('click', () => {
      const kind = button.dataset.addQuotationRow;
      const container = document.querySelector(`[data-quotation-rows="${kind === 'preset' ? 'presets' : kind === 'feature' ? 'features' : 'prices'}"]`);
      if (container) addRow(container, kind, {});
    }));
    document.getElementById('quotation-template-section')?.addEventListener('click', event => { if (event.target.closest('[data-remove-quotation-row]')) event.target.closest('.grid')?.remove(); });
    const company = quotationTemplate.company || {};
    document.querySelectorAll('[data-template-company]').forEach(input => { input.value = company[input.dataset.templateCompany] || ''; input.disabled = !allowed; });
    const intro = document.querySelector('[data-template-text="introLetter"]'); if (intro) { intro.value = (quotationTemplate.introLetter || []).join('\n'); intro.disabled = !allowed; }
    writeTextAreaLines('[data-spec-option="liftType"]', settings.specOptions?.liftType);
    writeTextAreaLines('[data-spec-option="passengerCapacity"]', settings.specOptions?.passengerCapacity);
    document.querySelectorAll('[data-spec-option]').forEach(input => { input.disabled = !allowed; });
    renderRows('[data-quotation-rows="presets"]', 'preset', settings.liftPresets || []);
    renderRows('[data-quotation-rows="features"]', 'feature', settings.optionalFeatures || quotationTemplate.options || []);
    renderRows('[data-quotation-rows="prices"]', 'price', settings.priceList || []);
    document.querySelectorAll('[data-quotation-rows] input, [data-add-quotation-row]').forEach(input => { input.disabled = !allowed; });
    editor.value = JSON.stringify(quotationTemplate, null, 2);
    document.getElementById('quotation-template-apply-json')?.addEventListener('click', () => {
      if (!Auth.can('settings', 'edit')) return;
      try {
        const advanced = JSON.parse(editor.value);
        if (!advanced || typeof advanced !== 'object' || Array.isArray(advanced)) throw new Error('Template must be a JSON object.');
        quotationTemplate = advanced;
        document.querySelectorAll('[data-template-company]').forEach(input => { input.value = advanced.company?.[input.dataset.templateCompany] || ''; });
        const introInput = document.querySelector('[data-template-text="introLetter"]');
        if (introInput) introInput.value = (advanced.introLetter || []).join('\n');
        document.querySelectorAll('[data-spec-option]').forEach(input => {
          const values = advanced.specOptions?.[input.dataset.specOption] || [];
          input.value = values.join('\n');
        });
        renderRows('[data-quotation-rows="presets"]', 'preset', advanced.liftPresets || []);
        renderRows('[data-quotation-rows="features"]', 'feature', advanced.options || []);
        renderRows('[data-quotation-rows="prices"]', 'price', advanced.priceList || []);
        document.querySelectorAll('[data-quotation-rows] input').forEach(input => { input.disabled = !allowed; });
        const message = document.getElementById('quotation-template-message');
        if (message) { message.textContent = 'JSON loaded into the form. Save Changes to store it.'; message.className = 'font-caption text-caption-sm text-on-surface-muted'; }
      } catch (error) {
        const message = document.getElementById('quotation-template-message');
        if (message) { message.textContent = error instanceof SyntaxError ? 'Template JSON is invalid. Check the brackets and commas.' : error.message; message.className = 'font-caption text-caption-sm text-status-danger-text'; }
      }
    });
    const button = document.getElementById('quotation-template-save');
    if (button) {
      button.hidden = !allowed;
      button.addEventListener('click', () => {
        const message = document.getElementById('quotation-template-message');
        if (!Auth.can('settings', 'edit')) return;
        try {
          const advancedTemplate = JSON.parse(editor.value);
          if (!advancedTemplate || typeof advancedTemplate !== 'object' || Array.isArray(advancedTemplate)) throw new Error('Template must be a JSON object.');
          quotationTemplate = advancedTemplate;
          quotationTemplate.company = { ...(quotationTemplate.company || {}) };
          document.querySelectorAll('[data-template-company]').forEach(input => { quotationTemplate.company[input.dataset.templateCompany] = input.value.trim(); });
          const introText = document.querySelector('[data-template-text="introLetter"]')?.value || '';
          quotationTemplate.introLetter = introText.split('\n').map(line => line.trim()).filter(Boolean);
          const specOptions = {};
          document.querySelectorAll('[data-spec-option]').forEach(input => { specOptions[input.dataset.specOption] = input.value.split('\n').map(line => line.trim()).filter(Boolean); });
          if (!specOptions.liftType.length || !specOptions.passengerCapacity.length) throw new Error('Add at least one lift type and one passenger capacity.');
          const readRows = selector => [...document.querySelectorAll(`${selector} > .grid`)].map(row => ({ name: row.querySelector('[data-row-name]')?.value.trim() || '', price: Number(row.querySelector('[data-row-price]')?.value || 0) })).filter(item => item.name);
          const liftPresets = [...document.querySelectorAll('[data-quotation-rows="presets"] > .grid')].map(row => {
            const preset = {}; row.querySelectorAll('[data-preset-field]').forEach(input => { const field = input.dataset.presetField; preset[field] = ['liftType'].includes(field) ? input.value.trim() : (input.value === '' ? '' : Number(input.value)); });
            preset.name = `${preset.liftType || ''} — ${preset.persons || 0} persons`; return preset;
          }).filter(preset => preset.liftType && Number(preset.persons) > 0);
          const optionalFeatures = readRows('[data-quotation-rows="features"]').map(item => ({ ...item, selected: false }));
          quotationTemplate.options = optionalFeatures.map(item => ({ ...item }));
          const priceList = readRows('[data-quotation-rows="prices"]');
          Store.update('settings', 'settings', { quotationTemplate, specOptions, liftPresets, optionalFeatures, priceList });
          editor.value = JSON.stringify(quotationTemplate, null, 2);
          message.textContent = 'Quotation template saved.';
          message.className = 'font-caption text-caption-sm text-status-success-text';
        } catch (error) {
          message.textContent = error instanceof SyntaxError ? 'Template JSON is invalid. Check the brackets and commas.' : error.message;
          message.className = 'font-caption text-caption-sm text-status-danger-text';
        }
      });
    }
  }

  function initializeQuotationPrint() {
    if (!location.pathname.includes('quotation_print_v2')) return;
    if (getPageParam('embedded') === '1') document.body.classList.add('embedded-print-preview');
    const quote = Store.get('quotations', getPageParam('id'));
    const root = document.getElementById('quotation-print-content');
    if (!root || !quote) { if (root) root.textContent = 'Quotation not found.'; return; }
    const template = Store.get('settings', 'settings')?.quotationTemplate || {};
    const spec = quote.spec || {}; const design = quote.design || {}; const pricing = quote.pricing || {};
    const company = template.company || {};
    const bank = template.bank || {};
    const money = value => `₹ ${Number(value || 0).toLocaleString('en-IN')}`;
    const dateLabel = value => value ? new Date(`${value}T00:00:00`).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
    const empty = value => value == null || String(value).trim() === '';
    const labelFor = (key, labels) => labels[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, letter => letter.toUpperCase());
    const specEntries = Object.entries(spec).filter(([key, value]) => key !== 'floorDesignation' && key !== 'floors' && !(key === 'weightKg' && !empty(spec.kg)) && !(key === 'passengerCapacity' && !empty(spec.persons)) && !empty(value));
    const designEntries = Object.entries(design).filter(([, value]) => !empty(value));
    const fourColumnRows = (entries, labels) => {
      const rows = [];
      for (let index = 0; index < entries.length; index += 2) {
        const left = entries[index]; const right = entries[index + 1];
        rows.push(`<tr class="print-row"><th>${escapeHtml(labelFor(left[0], labels))}</th><td>${escapeHtml(left[1])}</td><th>${right ? escapeHtml(labelFor(right[0], labels)) : ''}</th><td>${right ? escapeHtml(right[1]) : ''}</td></tr>`);
      }
      return `<table class="spec-table"><tbody>${rows.join('')}</tbody></table>`;
    };
    const basicTable = rows => `<table class="compact-table"><tbody>${rows.filter(([, value]) => !empty(value)).map(([label, value]) => `<tr class="print-row"><th>${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`).join('')}</tbody></table>`;
    const featureList = values => {
      const selected = (values || []).filter(item => item.selected !== false).map(item => item.name || item);
      return selected.length ? `<ul class="feature-grid">${selected.map(item => `<li class="print-row"><span class="feature-check">✓</span>${escapeHtml(item)}</li>`).join('')}</ul>` : '<p class="muted">No selected features.</p>';
    };
    const pageShell = (pageNumber, totalPages, body) => `<section class="print-page"><table class="page-table"><thead><tr><th><header class="lh"><img class="lh-logo" src="${escapeHtml(company.logoPath || '../assets/logo.jpg')}" alt="VTS Elevators"><div class="lh-co"><b class="lh-name">${escapeHtml(company.name || 'Vertistepz Parkon Pvt. Ltd.')}</b><span class="lh-sub">${escapeHtml(company.brand || 'VTS Elevators')}</span><p>${escapeHtml(company.address || 'F-7, Shivdarshan Apartment-2, Telephone Nagar, Umred Road, Dighori, Nagpur - 440024')}</p><p><span class="nw">${escapeHtml(company.phone || '+91 75587 70781')}</span> | ${escapeHtml(company.email || 'info@vertistepz.com')}</p><p>${escapeHtml(company.website || 'www.vertistepz.com')}${company.gstin ? ` | GSTIN: ${escapeHtml(company.gstin)}` : ''}</p></div></header><section class="doc-head"><h1>QUOTATION</h1><dl><div><dt>Ref No</dt><dd>${escapeHtml(quote.refNo || quote.id)}</dd></div><div><dt>Date</dt><dd>${escapeHtml(dateLabel(quote.createdAt?.slice(0, 10)))}</dd></div><div><dt>Valid until</dt><dd>${escapeHtml(dateLabel(quote.validUntil))}</dd></div></dl></section></th></tr></thead><tfoot><tr><td class="page-footer"><div class="page-footer-row"><span>${escapeHtml(company.brand || 'VTS Elevators')} · ${escapeHtml(company.website || 'www.vertistepz.com')}</span><span>Page ${pageNumber} of ${totalPages}</span></div></td></tr></tfoot><tbody><tr><td class="page-body-cell">${body}</td></tr></tbody></table></section>`;
    const customer = Store.get('customers', quote.customerId) || {};
    const customerAddress = quote.customerAddress || customer.address || customer.siteAddress || quote.siteAddress || quote.site || '';
    const customerMobile = quote.customerMobile || customer.mobile || customer.phone || '';
    const kindAttn = quote.kindAttn || quote.attention || quote.contactPerson || customer.contactPerson || '';
    const persons = quote.spec?.passengerCapacity || quote.capacity || '';
    const qty = Math.max(1, Number(pricing.qty ?? quote.quantity ?? 1));
    const letter = [
      `Thank you for the opportunity to submit our proposal for supply and installation of the ${quote.liftType || 'elevator'} at your project.`,
      'This quotation presents the proposed technical specifications, design and commercial terms for your review.',
      'We look forward to your valued order and assure you of our best attention and service.'
    ];
    const subject = `Supply & Installation of ${quote.liftType || 'Elevator'}${quote.site ? ` at ${quote.site}` : ''}`;
    const projectCapacity = persons ? `${persons}${/person/i.test(String(persons)) ? '' : ' persons'}` : '';
    const projectSummary = [quote.liftType || 'Elevator', projectCapacity, `${qty} unit(s)`].filter(Boolean).join(' · ');
    const selectedOptions = (quote.options || []).filter(item => item.selected);
    const optionsMarkup = selectedOptions.length
      ? `<table class="compact-table"><thead><tr><th>Optional feature</th><th style="width:35%;text-align:right">Amount</th></tr></thead><tbody>${selectedOptions.map(item => `<tr class="print-row"><td>${escapeHtml(item.name)}</td><td style="text-align:right">${escapeHtml(money(item.price))}</td></tr>`).join('')}</tbody></table>`
      : '<p class="muted">No optional features selected.</p>';
    const basePrice = Number(pricing.basePrice ?? quote.basic ?? 0) || 0;
    const optionsTotal = selectedOptions.reduce((sum, item) => sum + Number(item.price || 0), 0);
    const discount = Number(pricing.discount ?? quote.discount ?? 0) || 0;
    const net = Number(pricing.net ?? Math.max(0, basePrice * qty + optionsTotal - discount));
    const gstPct = Number(pricing.gstPct ?? quote.gst ?? 18);
    const final = Number(pricing.final ?? quote.final ?? Math.round(net * (1 + gstPct / 100)));
    const gstAmount = Math.max(0, final - net);
    const paymentTerms = quote.terms?.payment?.length ? quote.terms.payment : (template.paymentTerms || []);
    const paymentNote = template.paymentNote || 'Note: 18% GST is applicable on the offered net value as per the tax clause.';
    const bankRows = [['Beneficiary', bank.beneficiary], ['Bank', bank.bankName], ['Account No.', bank.accountNumber], ['Branch', bank.branch], ['IFSC', bank.ifsc]];
    const bankMarkup = `<table class="compact-table"><tbody>${bankRows.filter(([, value]) => !empty(value)).map(([label, value]) => `<tr class="print-row"><th class="bank-label">${escapeHtml(label)}</th><td>${escapeHtml(value)}</td></tr>`).join('')}</tbody></table>`;
    const paymentMarkup = `<ol class="terms-ol">${paymentTerms.map(item => {
      const desc = String(item.description || '').trim();
      const text = desc || `${Number(item.percent || 0)}% of total contract value.`;
      return `<li>${escapeHtml(text)}</li>`;
    }).join('')}</ol>${paymentNote ? `<p class="condition-copy"><strong>${escapeHtml(paymentNote)}</strong></p>` : ''}`;
    const civil = template.civilScope || [];
    const electrical = template.electricalScope || [];
    const orderedList = values => `<ol class="terms-ol">${(values || []).map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ol>`;
    const conditions = quote.terms?.notes?.length ? quote.terms.notes : (template.notes || []);
    const deliveryTerms = Array.isArray(template.deliveryTerms) && template.deliveryTerms.length
      ? template.deliveryTerms
      : (template.deliveryClause ? [template.deliveryClause] : []);
    const closingLines = Array.isArray(template.closingLines) && template.closingLines.length
      ? template.closingLines
      : [
          'We hope our proposal is in line with your requirement and await your favorable reply.',
          'Accepted and signed by both parties to make this estimate a legal and valid contract binding on both parties.'
        ];
    const page1 = `<section class="parties"><div><h4>To</h4><b>${escapeHtml(quote.customer || customer.name || '')}</b>${customerAddress ? `<p>${escapeHtml(customerAddress)}</p>` : ''}${customerMobile ? `<p>${escapeHtml(customerMobile)}</p>` : ''}${kindAttn ? `<p>Kind Attn.: ${escapeHtml(kindAttn)}</p>` : ''}</div><div><h4>Project</h4><p><b>Site:</b> ${escapeHtml(quote.site || '')}</p><p>${escapeHtml(projectSummary)}</p></div></section><p class="subject"><b>Subject:</b> Supply &amp; Installation of ${escapeHtml(quote.liftType || 'Elevator')}${quote.site ? ` at ${escapeHtml(quote.site)}` : ''}</p><div class="letter-lines">${letter.map(line => `<p>${escapeHtml(line)}</p>`).join('')}</div><section class="print-section"><h2 class="section-title">1. Specification</h2>${fourColumnRows(specEntries, QUOTE_SPEC_FIELDS)}</section><section class="print-section"><h2 class="section-title">2. Design and Doors</h2>${fourColumnRows(designEntries, QUOTE_DESIGN_FIELDS)}</section>`;
    const page2 = `<section class="print-section"><h2 class="section-title">3. Included Features</h2><h3 class="sub-title">Safety features</h3>${featureList(quote.features?.safety)}<h3 class="sub-title">Standard features</h3>${featureList(quote.features?.standard)}</section><section class="print-section"><h2 class="section-title">4. Optional Features</h2>${optionsMarkup}</section><section class="print-section"><h2 class="section-title">5. Price Schedule</h2><table class="price-table"><thead><tr><th>Particulars</th><th>Amount (₹)</th></tr></thead><tbody><tr class="print-row"><td>${escapeHtml(pricing.package || 'Standard')} package (${qty} unit${qty === 1 ? '' : 's'})</td><td>${escapeHtml(money(basePrice * qty))}</td></tr><tr class="print-row"><td>Selected optional features</td><td>${escapeHtml(money(optionsTotal))}</td></tr><tr class="print-row"><td>Discount</td><td>− ${escapeHtml(money(discount))}</td></tr><tr class="print-row"><td>Net amount</td><td>${escapeHtml(money(net))}</td></tr><tr class="print-row"><td>GST (${gstPct}%)</td><td>${escapeHtml(money(gstAmount))}</td></tr><tr class="print-row grand-total"><td>Total quotation value</td><td>${escapeHtml(money(final))}</td></tr></tbody></table><p class="amount-words"><strong>Amount in words:</strong> ${escapeHtml(pricing.inWords || amountInWordsIndian(final))}</p></section>`;
    const page3 = `<section class="print-section"><h2 class="section-title">6. Payment Terms &amp; Bank Details</h2><div class="terms-columns"><div><h3 class="sub-title">PAYMENT TERMS</h3>${paymentMarkup}</div><div><h3 class="sub-title">BANK DETAILS</h3>${bankMarkup}</div></div></section>${template.taxesClause ? `<section class="print-section"><h2 class="section-title">7. Taxes and Duties</h2><p class="condition-copy">${escapeHtml(template.taxesClause)}</p></section>` : ''}${template.freeMaintenanceClause ? `<section class="print-section"><h2 class="section-title">8. Free Maintenance</h2><p class="condition-copy">${escapeHtml(template.freeMaintenanceClause)}</p></section>` : ''}${deliveryTerms.length ? `<section class="print-section"><h2 class="section-title">9. Delivery and Erection</h2>${orderedList(deliveryTerms)}</section>` : ''}${conditions.length ? `<section class="print-section"><h2 class="section-title">10. Notes</h2>${orderedList(conditions)}</section>` : ''}`;
    const page4 = `${template.generalRequirementClause ? `<section class="print-section"><h2 class="section-title">11. Conditions of Contract: General Requirement</h2><p class="condition-copy">${escapeHtml(template.generalRequirementClause)}</p></section>` : ''}<section class="print-section"><h2 class="section-title">12. Preparatory Work (Your Scope): Minor Civil Work</h2>${orderedList(civil)}</section><section class="print-section"><h2 class="section-title">13. Electrical Work</h2>${orderedList(electrical)}</section><section class="closing-block">${closingLines.map(line => `<p>${escapeHtml(line)}</p>`).join('')}</section><section class="signature-row"><div class="signature-box"><span>For ${escapeHtml(quote.customer || customer.name || 'Customer')}</span><strong>Customer signature</strong><small>Name and date</small></div><div class="signature-box"><span>For ${escapeHtml(company.name || 'Vertistepz Parkon Pvt. Ltd.')}</span><strong>Authorized signatory</strong><small>Name and date</small></div></section>`;
    const pages = [page1, page2, page3, page4];
    root.innerHTML = pages.map((body, idx) => pageShell(idx + 1, pages.length, body)).join('');
    const printButton = document.getElementById('quotation-print-button');
    if (printButton) printButton.disabled = false;
    document.title = `${quote.refNo || quote.id} - ${quote.customer || 'Quotation'}`;
    if (getPageParam('print') === '1') window.setTimeout(() => window.print(), 700);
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
    const contractorNames = [];
    const seenContractors = new Set();
    const addContractorName = name => {
      const trimmed = String(name || '').trim();
      if (!trimmed) return;
      const key = trimmed.toLowerCase();
      if (seenContractors.has(key)) return;
      seenContractors.add(key);
      contractorNames.push(trimmed);
    };
    projectAssignments(project).forEach(item => addContractorName(item.name || 'Contractor'));
    const primaryContractor = project.contractorName || Store.get('contractors', project.contractorId)?.name;
    if (primaryContractor && !seenContractors.has(String(primaryContractor).trim().toLowerCase())) {
      seenContractors.add(String(primaryContractor).trim().toLowerCase());
      contractorNames.unshift(String(primaryContractor).trim());
    }
    const contractorBadgeStyles = [
      'border-indigo-200 bg-indigo-50 text-indigo-700',
      'border-sky-200 bg-sky-50 text-sky-700',
      'border-emerald-200 bg-emerald-50 text-emerald-700',
      'border-amber-200 bg-amber-50 text-amber-700',
      'border-purple-200 bg-purple-50 text-purple-700'
    ];
    const contractorsHtml = contractorNames.length
      ? `<div class="flex flex-wrap gap-1.5">${contractorNames.map((name, idx) =>
          `<span class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-caption-sm font-medium ${contractorBadgeStyles[idx % contractorBadgeStyles.length]}">${escapeHtml(name)}</span>`
        ).join('')}</div>`
      : '—';
    const supervisor = project.supervisorId ? Store.get('users', project.supervisorId)?.name : '';
    const advanceReceived = Number(project.advanceReceived) || 0;
    const orderValue = Number(project.finalValue) || 0;
    const fields = [
      ['Company', 'VTS LiftCare'], ['Customer', project.customer || Store.get('customers', project.customerId)?.name], ['Site Address', project.siteAddress || project.site],
      ['Assigned Engineer', assignedEngineers.join(', ') || supervisor || 'Not assigned'],
      ['Assigned Contractor(s)', { html: contractorsHtml }],
      ['Lift Type / Capacity', `${project.liftType || '-'}${project.capacity ? ` / ${project.capacity}` : ''}`],
      ['No. of Stops', project.stops],
      ['Target Handover', project.targetHandoverDate], ['Order Value', formatMoney(orderValue)],
      ['Advance Received', formatMoney(advanceReceived)], ['Balance Due', formatMoney(Math.max(0, orderValue - advanceReceived))]
    ];
    document.getElementById('overview-fields').innerHTML = Array.from({ length: Math.ceil(fields.length / 4) }, (_, rowIndex) => {
      const row = fields.slice(rowIndex * 4, rowIndex * 4 + 4);
      return `<div class="grid grid-cols-1 gap-x-gutter-md sm:grid-cols-2 md:grid-cols-4">${row.map(([label, value]) => {
        const rendered = value && typeof value === 'object' && 'html' in value ? value.html : escapeHtml(value || '-');
        return `<div class="min-w-0 py-gutter-md sm:px-gutter-sm"><dt class="text-caption-sm uppercase tracking-wide text-on-surface-muted">${escapeHtml(label)}</dt><dd class="mt-1 break-words font-medium">${rendered}</dd></div>`;
      }).join('')}</div>`;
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
    const pv = projectValue(project);
    const assigned = projectAssignments(project).map(item => effectiveAssignment(item, pv));
    const contractorAssignments = assigned.slice();
    const primaryName = project.contractorName || Store.get('contractors', project.contractorId)?.name;
    if (!contractorAssignments.length && primaryName) {
      contractorAssignments.push(normalizeAssignment({ id: project.contractorId || '', contractorId: project.contractorId || '', name: primaryName, category: Store.get('contractors', project.contractorId)?.category || 'Other' }));
    }
    const extraPayees = [];
    contractorPayments.forEach(payment => {
      const name = payment.contractor || Store.get('contractors', payment.contractorId)?.name || 'Unassigned contractor';
      const cid = payment.contractorId || '';
      const exists = contractorAssignments.some(item => (cid && (item.contractorId || item.id) === cid) || item.name === name)
        || extraPayees.some(item => (cid && (item.contractorId || item.id) === cid) || item.name === name);
      if (!exists) extraPayees.push(normalizeAssignment({ id: cid, contractorId: cid, name, category: payment.category || Store.get('contractors', cid)?.category || 'Other' }));
    });
    const allPayees = [...contractorAssignments, ...extraPayees];
    const assignedSummaries = assigned.map(a => {
      const summary = contractorSummary(a, payments, pv);
      const legacyPaid = !a.contractorId ? 0 : payments.filter(p => p.type === 'Contractor' && !p.contractorId && p.status === 'Paid' && String(p.contractor || '').toLowerCase() === String(a.name || '').toLowerCase()).reduce((s, p) => s + Number(p.amount || 0), 0);
      if (!legacyPaid) return { a, summary };
      const paid = summary.paid + legacyPaid;
      const amount = summary.amount;
      return { a, summary: { amount, paid, due: Math.max(0, amount - paid), over: Math.max(0, paid - amount), paidPct: amount ? Math.round(paid * 100 / amount) : 0 } };
    });
    const contractorBudget = assignedSummaries.reduce((sum, item) => sum + item.summary.amount, 0);
    const assignedPaidTotal = assignedSummaries.reduce((sum, item) => sum + item.summary.paid, 0);
    const unassignedPaidTotal = contractorPayments.filter(p => p.status === 'Paid' && !assigned.some(a => (p.contractorId && (a.contractorId || a.id) === p.contractorId) || (!p.contractorId && String(p.contractor || '').toLowerCase() === String(a.name || '').toLowerCase()))).reduce((s, p) => s + Number(p.amount || 0), 0);
    const displayPaidTotal = assignedPaidTotal + unassignedPaidTotal;
    const dueTotal = assignedSummaries.reduce((sum, item) => sum + item.summary.due, 0);
    const overallOverrun = assignedSummaries.reduce((sum, item) => sum + item.summary.over, 0);
    const settledCount = assignedSummaries.filter(item => item.summary.amount > 0 && item.summary.due === 0).length;
    const margin = pv - contractorBudget;
    const marginPercent = pv > 0 ? Math.round(margin * 100 / pv) : 0;
    const overdue = payments.filter(item => !['Received', 'Paid'].includes(item.status) && item.dueDate && item.dueDate < new Date().toISOString().slice(0, 10)).length;
    const spendPercent = contractorBudget > 0 ? Math.min(100, Math.round(displayPaidTotal * 100 / contractorBudget)) : 0;
    const health = overallOverrun > 0 || overdue > 0 || margin < 0 ? 'At Risk' : 'Healthy';
    document.getElementById('kpiProjectValue').textContent = formatMoney(total);
    document.getElementById('kpiCustReceived').textContent = formatMoney(receivedTotal);
    document.getElementById('kpiCustDue').textContent = formatMoney(customerDue);
    document.getElementById('collectionPctBadge').textContent = `${collectionPercent}% collected`;
    document.getElementById('collectionBar').style.width = `${collectionPercent}%`;
    document.getElementById('kpiTotalBudget').textContent = formatMoney(contractorBudget);
    document.getElementById('kpiContPaid').textContent = formatMoney(displayPaidTotal);
    document.getElementById('kpiContDue').textContent = formatMoney(dueTotal);
    const spendBar = document.getElementById('contractorSpendBar');
    spendBar.style.width = `${spendPercent}%`;
    spendBar.className = `h-full rounded-full transition-all duration-300 ${overallOverrun > 0 ? 'bg-rose-600' : 'bg-emerald-600'}`;
    const settledEl = document.getElementById('kpiContractorSettled');
    if (settledEl) settledEl.textContent = `${settledCount} of ${assigned.length} contractors settled`;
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
      + allPayees.map(item => `<option value="contractor:${escapeHtml(encodeURIComponent(item.contractorId || item.id || item.name))}" data-contractor-name="${escapeHtml(item.name)}">${escapeHtml(item.name)}${item.category ? ` (${escapeHtml(item.category)})` : ''}</option>`).join('')
      + '</optgroup><option value="new">+ Add New Name</option>';
    if ([...paymentForSelect.options].some(option => option.value === currentValue)) paymentForSelect.value = currentValue;

    const contractorFilter = document.getElementById('payment-contractor-filter');
    const selectedContractor = contractorFilter.value;
    contractorFilter.innerHTML = '<option value="">All contractors</option><option value="customer">Customer</option>'
      + allPayees.map(item => `<option value="contractor:${escapeHtml(encodeURIComponent(item.contractorId || item.id || item.name))}">${escapeHtml(item.name)}</option>`).join('');
    if ([...contractorFilter.options].some(option => option.value === selectedContractor)) contractorFilter.value = selectedContractor;
    const categoryFilter = document.getElementById('payment-category-filter');
    const categoryFilterValue = categoryFilter ? categoryFilter.value : '';
    const searchTerm = document.getElementById('payment-history-search').value.trim().toLowerCase();
    const modeFilter = document.getElementById('payment-mode-filter').value;
    const contractorFilterValue = contractorFilter.value;

    // Determine which fixed-contractor payment settles the contract (chronologically).
    const settlesMap = new Map();
    const runningPaid = new Map();
    payments.filter(item => item.type === 'Contractor' && item.status === 'Paid')
      .slice()
      .sort((a, b) => String(a.paymentDate || a.createdAt || '').localeCompare(String(b.paymentDate || b.createdAt || '')))
      .forEach(item => {
        const key = item.contractorId || item.contractor || '';
        const a = assigned.find(row => (item.contractorId && (row.contractorId || row.id) === item.contractorId) || (!item.contractorId && row.name === item.contractor));
        const contractAmt = a ? contractorAmount(a, pv) : 0;
        const prev = runningPaid.get(key) || 0;
        const next = prev + Number(item.amount || 0);
        runningPaid.set(key, next);
        if (a && a.basis === 'fixed' && contractAmt > 0 && prev < contractAmt && next >= contractAmt) {
          settlesMap.set(item.id, true);
        }
      });

    const formatPctShort = val => {
      const rounded = Math.round(Number(val) * 10) / 10;
      return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)}%`;
    };

    const PAYMENT_VIEW_STORAGE_KEY = 'liftcare_payments_view_mode';
    const getStoredPaymentView = () => {
      try {
        return localStorage.getItem(PAYMENT_VIEW_STORAGE_KEY) === 'contractor' ? 'contractor' : 'date';
      } catch {
        return 'date';
      }
    };
    const setStoredPaymentView = mode => {
      try {
        localStorage.setItem(PAYMENT_VIEW_STORAGE_KEY, mode);
      } catch {
        // Ignore storage errors in restricted contexts.
      }
    };
    if (!renderPayments._state) {
      renderPayments._state = { viewMode: getStoredPaymentView(), activeTab: 'all', sortDir: 'desc', lookup: new Map() };
    }
    const uiState = renderPayments._state;

    const breakdownBadge = document.getElementById('contractor-breakdown-badge');
    const popoverBody = document.getElementById('contractor-budget-popover-body');
    if (breakdownBadge && popoverBody) {
      const overCount = assignedSummaries.filter(item => item.summary.over > 0).length;
      if (!assignedSummaries.length) {
        breakdownBadge.textContent = 'No contractor';
        breakdownBadge.className = 'rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600';
      } else if (overallOverrun > 0) {
        breakdownBadge.textContent = `Over by ${formatMoney(overallOverrun)} (${overCount} ${overCount === 1 ? 'contractor' : 'contractors'})`;
        breakdownBadge.className = 'rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700';
      } else {
        breakdownBadge.textContent = 'Within budget';
        breakdownBadge.className = 'rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700';
      }
      if (!assignedSummaries.length && unassignedPaidTotal === 0) {
        popoverBody.innerHTML = '<p class="p-6 text-center text-sm text-on-surface-muted">No contractor assigned</p>';
      } else {
        const breakdownRowsHtml = assignedSummaries.map(({ a, summary }) => {
          const isOver = summary.over > 0;
          const statusLabel = isOver ? 'Over budget' : (summary.amount > 0 && summary.due === 0 ? 'Settled' : (summary.paid > 0 ? 'Partly paid' : 'Unpaid'));
          const statusTone = isOver
            ? 'border-rose-200 bg-rose-50 text-rose-700'
            : statusLabel === 'Settled'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : statusLabel === 'Partly paid'
                ? 'border-amber-200 bg-amber-50 text-amber-700'
                : 'border-slate-200 bg-slate-100 text-slate-600';
          return `<tr class="${isOver ? 'bg-rose-50/70 hover:bg-rose-50' : 'hover:bg-slate-50/60'}"><td class="p-3 font-medium">${escapeHtml(a.name || 'Contractor')}</td><td class="p-3"><span class="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700">${escapeHtml(a.category || 'Other')}</span></td><td class="p-3 text-right tabular-nums">${formatMoney(summary.amount)}</td><td class="p-3 text-right tabular-nums text-emerald-700">${formatMoney(summary.paid)}</td><td class="p-3 text-right tabular-nums">${formatMoney(summary.due)}</td><td class="p-3 text-right tabular-nums ${isOver ? 'font-semibold text-rose-700' : 'text-on-surface-muted'}">${formatMoney(summary.over)}</td><td class="p-3"><span class="inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${statusTone}">${escapeHtml(statusLabel)}</span></td></tr>`;
        }).join('');
        popoverBody.innerHTML = `<table class="w-full min-w-[640px] text-left text-sm">
          <thead class="sticky top-0 bg-slate-50 text-caption-sm font-medium text-on-surface-muted">
            <tr><th class="p-3">Contractor</th><th class="p-3">Category</th><th class="p-3 text-right">Budget</th><th class="p-3 text-right">Paid</th><th class="p-3 text-right">Due</th><th class="p-3 text-right">Over Budget</th><th class="p-3">Status</th></tr>
          </thead>
          <tbody class="divide-y divide-border">${breakdownRowsHtml}</tbody>
          <tfoot class="border-t-2 border-border bg-slate-50">
            <tr><td class="p-3 font-semibold" colspan="2">Overall total</td><td class="p-3 text-right font-bold tabular-nums">${formatMoney(contractorBudget)}</td><td class="p-3 text-right font-bold tabular-nums text-emerald-700">${formatMoney(displayPaidTotal)}</td><td class="p-3 text-right font-bold tabular-nums">${formatMoney(dueTotal)}</td><td class="p-3 text-right font-bold tabular-nums ${overallOverrun > 0 ? 'text-rose-700' : ''}">${formatMoney(overallOverrun)}</td><td class="p-3"></td></tr>
          </tfoot>
        </table>`;
      }
    }

    const formatPaymentDate = raw => {
      const text = String(raw || '').trim();
      if (!text || text === '-') return '-';
      const parsed = new Date(/^\d{4}-\d{2}-\d{2}$/.test(text) ? `${text}T00:00:00` : text);
      if (Number.isNaN(parsed.getTime())) return text;
      return parsed.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    };

    const allRows = payments.map((item, idx) => {
      const contractorName = item.contractor || Store.get('contractors', item.contractorId)?.name || '';
      const isContractorPayment = item.type === 'Contractor';
      const assignment = isContractorPayment ? assigned.find(a => (item.contractorId && (a.contractorId || a.id) === item.contractorId) || (!item.contractorId && a.name === contractorName)) : null;
      const payeeKey = isContractorPayment ? (assignment?.contractorId || assignment?.id || item.contractorId || contractorName || 'Unassigned contractor') : 'customer';
      const payee = isContractorPayment ? contractorName || 'Unassigned contractor' : `Customer — ${customerName}`;
      const category = isContractorPayment ? (item.category || assignment?.category || Store.get('contractors', item.contractorId)?.category || 'Other') : 'Customer';
      const date = item.paymentDate || item.dueDate || String(item.createdAt || item.updatedAt || '').slice(0, 10) || '-';
      const stageName = item.stageId ? (assignment?.stages?.find(s => s.id === item.stageId)?.name || 'Stage') : '';
      const contractAmt = assignment ? contractorAmount(assignment, pv) : 0;
      let pctLabel = '-';
      if (isContractorPayment) {
        if (contractAmt > 0) {
          const pctVal = (Number(item.amount || 0) * 100) / contractAmt;
          if (assignment.basis === 'fixed' && (Number(item.amount || 0) >= contractAmt || settlesMap.get(item.id))) pctLabel = 'Full';
          else pctLabel = formatPctShort(pctVal);
        } else if (item.percentOfContract != null && item.percentOfContract !== '') {
          pctLabel = formatPctShort(item.percentOfContract);
        }
      }
      const createdKey = String(item.createdAt || item.updatedAt || '');
      return { item, idx, createdKey, payee, payeeKey, category, stageName, pctLabel, date, isContractorPayment, assignment };
    });

    const filteredBaseRows = allRows.filter(({ item, payee, payeeKey, category, stageName, pctLabel, date, isContractorPayment }) => {
      const matchesSearch = !searchTerm || [payee, category, stageName, pctLabel, item.amount, date, formatPaymentDate(date), item.paymentMode, item.remarks, item.status].some(value => String(value || '').toLowerCase().includes(searchTerm));
      const matchesMode = !modeFilter || item.paymentMode === modeFilter;
      const matchesContractor = !contractorFilterValue || (contractorFilterValue === 'customer' ? !isContractorPayment : `contractor:${encodeURIComponent(payeeKey)}` === contractorFilterValue);
      const matchesCategory = !categoryFilterValue || category === categoryFilterValue;
      return matchesSearch && matchesMode && matchesContractor && matchesCategory;
    });

    const customerTabRows = filteredBaseRows.filter(r => !r.isContractorPayment);
    const contractorTabRows = filteredBaseRows.filter(r => r.isContractorPayment);
    const tabCounts = { all: filteredBaseRows.length, customer: customerTabRows.length, contractor: contractorTabRows.length };
    document.querySelectorAll('[data-tab-count]').forEach(el => {
      const key = el.dataset.tabCount;
      if (key in tabCounts) el.textContent = String(tabCounts[key]);
    });
    document.querySelectorAll('[data-payment-tab]').forEach(btn => {
      const active = btn.dataset.paymentTab === uiState.activeTab;
      btn.setAttribute('aria-selected', String(active));
      btn.className = active
        ? 'whitespace-nowrap border-b-[3px] border-[#C9151D] pb-2.5 text-sm font-bold text-[#C9151D]'
        : 'whitespace-nowrap border-b-[3px] border-transparent pb-2.5 text-sm font-medium text-slate-600 hover:text-slate-900';
    });
    document.querySelectorAll('[data-payment-view]').forEach(btn => {
      const active = btn.dataset.paymentView === uiState.viewMode;
      btn.setAttribute('aria-pressed', String(active));
      btn.className = active
        ? 'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-caption-sm font-bold transition-colors bg-[#C9151D] text-white'
        : 'inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-caption-sm font-medium text-slate-600 hover:text-slate-900 transition-colors';
    });

    const visibleRows = (uiState.activeTab === 'customer' ? customerTabRows : uiState.activeTab === 'contractor' ? contractorTabRows : filteredBaseRows)
      .slice()
      .sort((a, b) => {
        const cmpDate = a.date.localeCompare(b.date);
        if (cmpDate !== 0) return uiState.sortDir === 'asc' ? cmpDate : -cmpDate;
        const cmpCreated = a.createdKey.localeCompare(b.createdKey);
        if (cmpCreated !== 0) return uiState.sortDir === 'asc' ? cmpCreated : -cmpCreated;
        return uiState.sortDir === 'asc' ? a.idx - b.idx : b.idx - a.idx;
      });

    const titleTabLabel = uiState.activeTab === 'customer' ? 'Received from customer' : uiState.activeTab === 'contractor' ? 'Paid to contractors' : 'All payments';
    const titleViewLabel = uiState.viewMode === 'contractor' ? 'By contractor' : 'By date';
    const titleEl = document.getElementById('payment-history-title');
    if (titleEl) titleEl.textContent = `${titleTabLabel} · ${titleViewLabel} · ${visibleRows.length} ${visibleRows.length === 1 ? 'payment' : 'payments'}`;

    uiState.lookup.clear();
    const rowDetailKey = row => String(row.item.id || `row-${row.idx}`);
    visibleRows.forEach(row => uiState.lookup.set(rowDetailKey(row), row));

    const buildDetailsText = row => [
      row.category,
      row.stageName,
      row.isContractorPayment && row.pctLabel !== '-' ? row.pctLabel : '',
      row.item.paymentMode
    ].filter(Boolean).join(' · ');

    const buildAmountHtml = row => row.isContractorPayment
      ? `<span class="font-semibold tabular-nums text-rose-700">-${formatMoney(row.item.amount)}</span>`
      : `<span class="font-semibold tabular-nums text-emerald-700">+${formatMoney(row.item.amount)}</span>`;

    const buildStatusHtml = row => {
      const isCounted = ['Received', 'Paid'].includes(row.item.status);
      const tone = isCounted ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-amber-200 bg-amber-50 text-amber-700';
      return `<span class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${tone}">${escapeHtml(row.item.status || 'Pending')}</span>`;
    };

    const renderTableRow = row => {
      const key = rowDetailKey(row);
      const details = buildDetailsText(row);
      return `<tr tabindex="0" role="button" data-payment-detail-id="${escapeHtml(key)}" class="h-14 cursor-pointer border-t border-border hover:bg-slate-50/90 focus:bg-slate-50 focus:outline-none">
        <td class="px-gutter-md py-3 whitespace-nowrap text-on-surface-muted">${escapeHtml(formatPaymentDate(row.date))}</td>
        <td class="px-gutter-md py-3 font-semibold text-on-surface">${escapeHtml(row.payee)}</td>
        <td class="px-gutter-md py-3 text-caption-sm text-on-surface-muted">${escapeHtml(details || '-')}</td>
        <td class="px-gutter-md py-3 text-right whitespace-nowrap">${buildAmountHtml(row)}</td>
        <td class="px-gutter-md py-3 whitespace-nowrap">${buildStatusHtml(row)}</td>
      </tr>`;
    };

    const renderMobileCard = row => {
      const key = rowDetailKey(row);
      const details = buildDetailsText(row);
      return `<article tabindex="0" role="button" data-payment-detail-id="${escapeHtml(key)}" class="cursor-pointer space-y-1.5 p-gutter-md hover:bg-slate-50/80 focus:bg-slate-50 focus:outline-none">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <p class="truncate font-semibold text-on-surface">${escapeHtml(row.payee)}</p>
            <p class="text-caption-sm text-on-surface-muted">${escapeHtml(formatPaymentDate(row.date))}</p>
          </div>
          <div class="text-right shrink-0">
            <div>${buildAmountHtml(row)}</div>
            <div class="mt-1">${buildStatusHtml(row)}</div>
          </div>
        </div>
        <p class="text-caption-sm text-on-surface-muted">${escapeHtml(details || '-')}</p>
      </article>`;
    };

    const contentEl = document.getElementById('payment-history-content');
    if (contentEl) {
      if (!payments.length) {
        contentEl.innerHTML = `<div class="flex flex-col items-center justify-center gap-3 p-10 text-center">
          <p class="text-sm font-medium text-on-surface-muted">No payments yet</p>
          <button type="button" data-empty-add-payment class="inline-flex items-center gap-1.5 rounded-md bg-red-700 px-4 py-2 text-caption-sm font-semibold text-white hover:bg-red-800">＋ Add Payment</button>
        </div>`;
      } else if (!visibleRows.length) {
        contentEl.innerHTML = '<p class="p-10 text-center text-sm text-on-surface-muted">No payments match these filters</p>';
      } else if (uiState.viewMode === 'date') {
        const sortArrow = uiState.sortDir === 'asc' ? '↑' : '↓';
        contentEl.innerHTML = `<div class="hidden md:block">
          <table class="w-full text-left text-sm">
            <thead class="sticky top-0 z-10 border-b border-border bg-slate-50 text-caption-sm font-semibold text-on-surface-muted">
              <tr>
                <th class="px-gutter-md py-3"><button id="payment-date-sort-btn" type="button" class="inline-flex items-center gap-1 hover:text-on-surface">Date <span aria-hidden="true">${sortArrow}</span></button></th>
                <th class="px-gutter-md py-3">Name</th>
                <th class="px-gutter-md py-3">Details</th>
                <th class="px-gutter-md py-3 text-right">Amount</th>
                <th class="px-gutter-md py-3">Status</th>
              </tr>
            </thead>
            <tbody>${visibleRows.map(renderTableRow).join('')}</tbody>
          </table>
        </div>
        <div class="divide-y divide-border md:hidden">${visibleRows.map(renderMobileCard).join('')}</div>`;
      } else {
        const groupedMap = new Map();
        visibleRows.forEach(row => {
          if (!groupedMap.has(row.payeeKey)) {
            groupedMap.set(row.payeeKey, { key: row.payeeKey, payee: row.payee, category: row.category, isContractor: row.isContractorPayment, rows: [] });
          }
          groupedMap.get(row.payeeKey).rows.push(row);
        });
        const orderedGroups = [...groupedMap.values()].sort((a, b) => {
          if (a.isContractor !== b.isContractor) return a.isContractor ? -1 : 1;
          return a.payee.localeCompare(b.payee);
        });
        contentEl.innerHTML = `<div class="divide-y divide-border">${orderedGroups.map(group => {
          let headerSummary = '';
          let contractAmt = 0;
          if (group.isContractor) {
            const matchedSummary = assignedSummaries.find(s => (s.a.contractorId || s.a.id || s.a.name) === group.key);
            const grpPaid = matchedSummary
              ? matchedSummary.summary.paid
              : contractorPayments.filter(p => p.status === 'Paid' && ((p.contractorId && p.contractorId === group.key) || (!p.contractorId && (p.contractor || 'Unassigned contractor') === group.payee))).reduce((s, p) => s + Number(p.amount || 0), 0);
            contractAmt = matchedSummary ? matchedSummary.summary.amount : 0;
            const grpDue = matchedSummary ? matchedSummary.summary.due : 0;
            headerSummary = `Paid <strong class="text-emerald-700 tabular-nums">${formatMoney(grpPaid)}</strong> · Due <strong class="tabular-nums ${grpDue > 0 ? 'text-amber-700' : 'text-on-surface'}">${formatMoney(grpDue)}</strong>`;
          } else {
            headerSummary = `Received <strong class="text-emerald-700 tabular-nums">${formatMoney(receivedTotal)}</strong> · Due <strong class="tabular-nums ${customerDue > 0 ? 'text-amber-700' : 'text-on-surface'}">${formatMoney(customerDue)}</strong>`;
          }
          const countedAmount = group.rows
            .filter(r => group.isContractor ? r.item.status === 'Paid' : ['Received', 'Paid'].includes(r.item.status))
            .reduce((s, r) => s + Number(r.item.amount || 0), 0);
          const subtotalPct = group.isContractor && contractAmt > 0 ? ` (${formatPctShort((countedAmount * 100) / contractAmt)})` : '';
          const catTone = group.isContractor ? 'bg-slate-100 text-slate-700' : 'bg-indigo-50 text-indigo-700';
          return `<section>
            <div class="flex flex-wrap items-center justify-between gap-gutter-md bg-slate-50/80 px-gutter-lg py-3 border-b border-border">
              <div class="flex min-w-0 flex-wrap items-center gap-2">
                <span class="font-semibold text-on-surface">${escapeHtml(group.payee)}</span>
                <span class="rounded-md px-2 py-0.5 text-[11px] font-medium ${catTone}">${escapeHtml(group.category)}</span>
              </div>
              <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-caption-sm text-on-surface-muted">
                <span>${headerSummary}</span>
                <span>Subtotal (${group.rows.length} shown): <strong class="tabular-nums text-on-surface">${formatMoney(countedAmount)}${escapeHtml(subtotalPct)}</strong></span>
              </div>
            </div>
            <div class="hidden md:block">
              <table class="w-full text-left text-sm">
                <thead class="sticky top-0 z-10 border-b border-border bg-slate-50 text-caption-sm font-semibold text-on-surface-muted">
                  <tr>
                    <th class="px-gutter-md py-2.5">Date</th>
                    <th class="px-gutter-md py-2.5">Name</th>
                    <th class="px-gutter-md py-2.5">Details</th>
                    <th class="px-gutter-md py-2.5 text-right">Amount</th>
                    <th class="px-gutter-md py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody>${group.rows.map(renderTableRow).join('')}</tbody>
              </table>
            </div>
            <div class="divide-y divide-border md:hidden">${group.rows.map(renderMobileCard).join('')}</div>
          </section>`;
        }).join('')}</div>`;
      }
    }

    const contractorShownRows = visibleRows.filter(r => r.isContractorPayment);
    const customerShownRows = visibleRows.filter(r => !r.isContractorPayment);
    const paidToContractors = contractorShownRows.filter(r => r.item.status === 'Paid').reduce((sum, r) => sum + Number(r.item.amount || 0), 0);
    const receivedFromCustomer = customerShownRows.filter(r => ['Received', 'Paid'].includes(r.item.status)).reduce((sum, r) => sum + Number(r.item.amount || 0), 0);
    document.getElementById('payment-history-total').innerHTML = `<div class="flex flex-wrap items-center justify-between gap-gutter-md text-sm">
      <div class="flex items-center gap-2"><span class="font-semibold text-on-surface-muted">Paid to contractors (${contractorShownRows.length} shown):</span><strong class="font-bold tabular-nums text-rose-700">${formatMoney(paidToContractors)}</strong></div>
      <div class="flex items-center gap-2"><span class="font-semibold text-on-surface-muted">Received from customer (${customerShownRows.length} shown):</span><strong class="font-bold tabular-nums text-emerald-700">${formatMoney(receivedFromCustomer)}</strong></div>
    </div>`;
    document.getElementById('payment-modal-project').textContent = `${project.id} · ${project.name || project.customer || 'Installation Project'}`;
  }

  function renderAudit(project) {
    const rows = Store.list('auditLog', entry => entry.recordId === project.id || entry.id === project.id || entry.after?.projectId === project.id || entry.before?.projectId === project.id)
      .sort((a, b) => String(b.at || b.createdAt || '').localeCompare(String(a.at || a.createdAt || '')));

    const formatAuditTime = iso => {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return '-';
      const datePart = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      const timePart = d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }).toLowerCase();
      return `${datePart}, ${timePart}`;
    };

    const resolveContractorName = (id, fallback) => {
      if (fallback) return fallback;
      return (id && Store.get('contractors', id)?.name) || id || 'Contractor';
    };

    const formatContractorListText = list => {
      if (!Array.isArray(list) || !list.length) return 'None';
      return list.map(item => {
        if (typeof item === 'string') return resolveContractorName(item);
        const name = resolveContractorName(item.contractorId || item.id, item.name);
        const amt = Number(item.amount ?? item.budget ?? item.fixedAmount);
        return Number.isFinite(amt) && amt > 0 ? `${name} (${formatMoney(amt)})` : name;
      }).join(', ');
    };

    const describeAuditEntry = entry => {
      const action = String(entry.action || '');
      const before = entry.before;
      const after = entry.after;
      if (entry.entity === 'payments') {
        const rec = after || before;
        if (!rec) return `Payment record ${entry.recordId} (${action})`;
        const amt = formatMoney(rec.amount);
        if (rec.type === 'Contractor') {
          const name = rec.contractor || resolveContractorName(rec.contractorId);
          const pct = rec.percentOfContract != null && rec.percentOfContract !== '' ? `${Number(rec.percentOfContract)}%` : '';
          const extra = [pct, rec.paymentMode].filter(Boolean).join(', ');
          if (action === 'remove') return `Removed payment of ${amt} for ${name}`;
          if (rec.status === 'Pending') return `Recorded pending payment of ${amt} to ${name}${extra ? ` (${extra})` : ''}`;
          return `Paid ${amt} to ${name}${extra ? ` (${extra})` : ''}`;
        }
        if (action === 'remove') return `Removed customer payment of ${amt}`;
        if (rec.status === 'Pending') return `Recorded pending customer payment of ${amt}`;
        return `Received ${amt} from customer${rec.paymentMode ? ` (${rec.paymentMode})` : ''}`;
      }
      if (entry.entity === 'projects') {
        if (action === 'contractor-terms') {
          const cid = after?.contractorId || before?.contractorId;
          const name = resolveContractorName(cid);
          const amt = after?.amount ?? before?.amount;
          return `Updated contractor terms for ${name}${amt != null ? `, budget ${formatMoney(amt)}` : ''}`;
        }
        if (action.startsWith('status:') && before?.status && after?.status) {
          return `Project status changed from ${before.status} to ${after.status}`;
        }
        if (action === 'create') return `Created project ${after?.name || entry.recordId}`;
        if (action === 'update' && before && after) {
          if (JSON.stringify(before.contractors || []) !== JSON.stringify(after.contractors || [])) {
            const prevList = Array.isArray(before.contractors) ? before.contractors : [];
            const nextList = Array.isArray(after.contractors) ? after.contractors : [];
            const keyOf = item => typeof item === 'string' ? item : (item.contractorId || item.id || item.name || '');
            const prevKeys = new Set(prevList.map(keyOf));
            const nextKeys = new Set(nextList.map(keyOf));
            const added = nextList.filter(item => !prevKeys.has(keyOf(item)));
            const removed = prevList.filter(item => !nextKeys.has(keyOf(item)));
            if (added.length === 1 && !removed.length) {
              const c = added[0];
              const name = typeof c === 'string' ? resolveContractorName(c) : resolveContractorName(c.contractorId || c.id, c.name);
              const amt = typeof c === 'object' ? Number(c.amount ?? c.budget ?? c.fixedAmount) : 0;
              return `Assigned contractor ${name}${amt > 0 ? `, budget ${formatMoney(amt)}` : ''}`;
            }
            if (removed.length === 1 && !added.length) {
              const c = removed[0];
              const name = typeof c === 'string' ? resolveContractorName(c) : resolveContractorName(c.contractorId || c.id, c.name);
              return `Removed contractor ${name}`;
            }
            return 'Updated assigned contractors';
          }
          if (JSON.stringify(before.assignedEmployeeIds || []) !== JSON.stringify(after.assignedEmployeeIds || [])) {
            return 'Updated assigned engineers';
          }
          if (Number(before.advanceReceived || 0) !== Number(after.advanceReceived || 0)) {
            return `Updated advance received to ${formatMoney(after.advanceReceived)}`;
          }
          return 'Updated project details';
        }
      }
      if (entry.entity === 'checklistItems') {
        const title = after?.title || before?.title || entry.recordId;
        if (after?.done && !before?.done) return `Completed checklist item: ${title}`;
        if (!after?.done && before?.done) return `Reopened checklist item: ${title}`;
        return `Updated checklist item: ${title}`;
      }
      if (entry.entity === 'milestones') {
        const name = after?.name || before?.name || entry.recordId;
        if (before?.status && after?.status && before.status !== after.status) {
          return `Milestone ${name} changed from ${before.status} to ${after.status}`;
        }
        return `Updated milestone: ${name}`;
      }
      if (entry.entity === 'dailyReports') {
        const date = after?.date || before?.date || '';
        return `Saved daily report${date ? ` for ${date}` : ''}`;
      }
      if (entry.entity === 'elevators') return `Created elevator ${entry.recordId}`;
      if (entry.entity === 'amcContracts') return `Created AMC contract ${entry.recordId}`;
      return `${action || 'Updated'} on ${entry.entity || 'record'} (${entry.recordId || '-'})`;
    };

    if (!renderAudit._lookup) renderAudit._lookup = new Map();
    renderAudit._lookup.clear();
    rows.forEach((entry, idx) => renderAudit._lookup.set(String(entry.id || `aud-${idx}`), entry));

    const container = document.getElementById('audit-content');
    if (container) {
      if (!rows.length) {
        container.innerHTML = '<p class="p-8 text-center text-sm text-on-surface-muted">No activity recorded yet.</p>';
      } else {
        const desktopRows = rows.map((entry, idx) => {
          const key = String(entry.id || `aud-${idx}`);
          const who = entry.who || entry.createdBy || '-';
          const when = formatAuditTime(entry.at || entry.createdAt);
          const sentence = describeAuditEntry(entry);
          return `<tr class="border-t border-border hover:bg-slate-50/70">
            <td class="p-gutter-md whitespace-nowrap text-caption-sm text-on-surface-muted">${escapeHtml(when)}</td>
            <td class="p-gutter-md font-medium">${escapeHtml(who)}</td>
            <td class="p-gutter-md">${escapeHtml(sentence)}</td>
            <td class="p-gutter-md text-right"><button type="button" data-audit-detail-id="${escapeHtml(key)}" aria-label="View activity details" class="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900"><span class="material-symbols-outlined text-[16px]">info</span></button></td>
          </tr>`;
        }).join('');
        const mobileCards = rows.map((entry, idx) => {
          const key = String(entry.id || `aud-${idx}`);
          const who = entry.who || entry.createdBy || '-';
          const when = formatAuditTime(entry.at || entry.createdAt);
          const sentence = describeAuditEntry(entry);
          return `<article class="space-y-1.5 p-gutter-md">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <p class="font-medium text-on-surface">${escapeHtml(sentence)}</p>
                <p class="mt-0.5 text-caption-sm text-on-surface-muted">${escapeHtml(who)} · ${escapeHtml(when)}</p>
              </div>
              <button type="button" data-audit-detail-id="${escapeHtml(key)}" aria-label="View activity details" class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border bg-white text-slate-600 hover:bg-slate-100"><span class="material-symbols-outlined text-[16px]">info</span></button>
            </div>
          </article>`;
        }).join('');
        container.innerHTML = `<div class="hidden md:block">
          <table class="w-full text-left text-sm">
            <thead class="bg-surface-subtle text-caption-sm font-semibold text-on-surface-muted">
              <tr><th class="p-gutter-md">When</th><th class="p-gutter-md">Who</th><th class="p-gutter-md">What happened</th><th class="p-gutter-md text-right">Details</th></tr>
            </thead>
            <tbody>${desktopRows}</tbody>
          </table>
        </div>
        <div class="divide-y divide-border md:hidden">${mobileCards}</div>`;
      }
    }

    const dialog = document.getElementById('audit-detail-dialog');
    if (dialog && !dialog.dataset.bound) {
      dialog.dataset.bound = '1';
      const closeAuditDialog = () => { if (dialog.open) dialog.close(); };
      document.getElementById('audit-detail-close')?.addEventListener('click', closeAuditDialog);
      document.getElementById('audit-detail-ok')?.addEventListener('click', closeAuditDialog);
      dialog.addEventListener('click', event => { if (event.target === dialog) closeAuditDialog(); });

      const FIELD_LABELS = {
        name: 'Project Name', customer: 'Customer', site: 'Site', siteAddress: 'Site Address',
        status: 'Status', projectManager: 'Project Manager', targetHandoverDate: 'Target Handover Date',
        plannedStart: 'Planned Start', plannedEnd: 'Planned End', actualStart: 'Actual Start', actualEnd: 'Actual End',
        finalValue: 'Order Value', advanceReceived: 'Advance Received', contractors: 'Assigned Contractors',
        assignedEmployeeIds: 'Assigned Engineers', contractorId: 'Contractor', basis: 'Payment Basis',
        percent: 'Percentage', fixedAmount: 'Fixed Amount', amount: 'Amount', done: 'Completed',
        remark: 'Remark', photoName: 'Photo Name', plannedDate: 'Planned Date', actualDate: 'Actual Date',
        initials: 'Initials', elevatorId: 'Elevator', amcContractId: 'AMC Contract'
      };
      const MONEY_FIELDS = new Set(['finalValue', 'advanceReceived', 'amount', 'fixedAmount', 'baseAmount']);
      const formatFieldVal = (key, val) => {
        if (val === null || val === undefined || val === '') return '-';
        if (key === 'contractors') return formatContractorListText(val);
        if (key === 'assignedEmployeeIds' && Array.isArray(val)) {
          return val.length ? val.map(id => Store.get('users', id)?.name || id).join(', ') : 'None';
        }
        if (key === 'contractorId') return resolveContractorName(val);
        if (key === 'percent') return `${val}%`;
        if (typeof val === 'boolean') return val ? 'Yes' : 'No';
        if (MONEY_FIELDS.has(key)) return formatMoney(val);
        if (typeof val === 'object') return JSON.stringify(val);
        return String(val);
      };

      container?.addEventListener('click', event => {
        const btn = event.target.closest('[data-audit-detail-id]');
        if (!btn) return;
        const entry = renderAudit._lookup?.get(btn.dataset.auditDetailId);
        if (!entry) return;
        const when = formatAuditTime(entry.at || entry.createdAt);
        const who = entry.who || entry.createdBy || '-';
        const role = entry.role ? ` (${entry.role})` : '';
        document.getElementById('audit-detail-subtitle').textContent = `${when} · ${who}${role}`;

        const metaRows = [
          ['Date & Time', when],
          ['User', `${who}${role}`],
          ['Action', entry.action || '-'],
          ['Record ID', `${entry.entity || '-'} / ${entry.recordId || '-'}`]
        ];
        const metaHtml = `<dl class="divide-y divide-border rounded-lg border border-border bg-slate-50/70 px-4">${metaRows.map(([k, v]) =>
          `<div class="flex items-start justify-between gap-4 py-2"><dt class="text-caption-sm font-medium text-on-surface-muted">${escapeHtml(k)}</dt><dd class="text-right font-medium text-on-surface">${escapeHtml(String(v))}</dd></div>`
        ).join('')}</dl>`;

        let extraHtml = '';
        if (!entry.before && !entry.after) {
          extraHtml = '<p class="rounded-lg border border-dashed border-border p-4 text-center text-sm text-on-surface-muted">Details not recorded</p>';
        } else if (entry.entity === 'payments') {
          const rec = entry.after || entry.before;
          const payee = rec.type === 'Contractor'
            ? (rec.contractor || resolveContractorName(rec.contractorId))
            : (project.customer || Store.get('customers', project.customerId)?.name || 'Customer');
          const payRows = [
            ['Payee', payee],
            ['Category', rec.category || (rec.type === 'Contractor' ? 'Other' : 'Customer')],
            ['Amount', formatMoney(rec.amount)],
            rec.type === 'Contractor' && rec.percentOfContract != null && rec.percentOfContract !== '' ? ['% of contract', `${rec.percentOfContract}%`] : null,
            ['Payment date', rec.paymentDate || rec.dueDate || '-'],
            ['Payment mode', rec.paymentMode || '-'],
            ['Status', rec.status || 'Pending'],
            ['Remarks', rec.remarks || '-']
          ].filter(Boolean);
          extraHtml = `<div class="space-y-1.5"><h4 class="text-caption-sm font-semibold uppercase tracking-wide text-on-surface-muted">Payment Details</h4><dl class="divide-y divide-border rounded-lg border border-border px-4">${payRows.map(([k, v]) =>
            `<div class="flex items-start justify-between gap-4 py-2"><dt class="text-caption-sm font-medium text-on-surface-muted">${escapeHtml(k)}</dt><dd class="text-right font-medium text-on-surface break-words">${escapeHtml(String(v))}</dd></div>`
          ).join('')}</dl></div>`;
        } else if (entry.before && entry.after) {
          const skip = new Set(['updatedAt', 'updatedBy', 'createdAt', 'createdBy', 'id']);
          const keys = [...new Set([...Object.keys(entry.before), ...Object.keys(entry.after)])].filter(k => !skip.has(k));
          const diffs = keys.filter(k => JSON.stringify(entry.before[k] ?? null) !== JSON.stringify(entry.after[k] ?? null));
          if (!diffs.length) {
            extraHtml = '<p class="rounded-lg border border-dashed border-border p-4 text-center text-sm text-on-surface-muted">Details not recorded</p>';
          } else {
            extraHtml = `<div class="space-y-1.5"><h4 class="text-caption-sm font-semibold uppercase tracking-wide text-on-surface-muted">Changed Fields</h4><div class="overflow-x-auto rounded-lg border border-border"><table class="w-full text-left text-sm"><thead class="bg-slate-50 text-caption-sm font-semibold text-on-surface-muted"><tr><th class="p-2.5">Field</th><th class="p-2.5">Old value</th><th class="p-2.5">New value</th></tr></thead><tbody class="divide-y divide-border">${diffs.map(k =>
              `<tr><td class="p-2.5 font-medium">${escapeHtml(FIELD_LABELS[k] || k)}</td><td class="p-2.5 text-on-surface-muted break-words">${escapeHtml(formatFieldVal(k, entry.before[k]))}</td><td class="p-2.5 font-medium text-on-surface break-words">${escapeHtml(formatFieldVal(k, entry.after[k]))}</td></tr>`
            ).join('')}</tbody></table></div></div>`;
          }
        } else {
          const rec = entry.after || entry.before;
          const skip = new Set(['updatedAt', 'updatedBy', 'createdAt', 'createdBy', 'id', 'spec', 'design', 'features']);
          const items = Object.entries(rec).filter(([k, v]) => !skip.has(k) && v !== '' && v !== null && v !== undefined && (!Array.isArray(v) || v.length));
          extraHtml = items.length
            ? `<div class="space-y-1.5"><h4 class="text-caption-sm font-semibold uppercase tracking-wide text-on-surface-muted">Recorded Data</h4><dl class="divide-y divide-border rounded-lg border border-border px-4">${items.map(([k, v]) =>
                `<div class="flex items-start justify-between gap-4 py-2"><dt class="text-caption-sm font-medium text-on-surface-muted">${escapeHtml(FIELD_LABELS[k] || k)}</dt><dd class="text-right font-medium text-on-surface break-words">${escapeHtml(formatFieldVal(k, v))}</dd></div>`
              ).join('')}</dl></div>`
            : '<p class="rounded-lg border border-dashed border-border p-4 text-center text-sm text-on-surface-muted">Details not recorded</p>';
        }

        document.getElementById('audit-detail-body').innerHTML = metaHtml + extraHtml;
        if (!dialog.open) dialog.showModal();
      });
    }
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
    const projectContractorSearch = document.getElementById('project-contractor-search');
    if (projectContractorSearch) {
      const selectedContractor = projectContractorSearch.value;
      const assignedIds = new Set((current.contractors || []).map(item => typeof item === 'string' ? item : (item?.contractorId || item?.id)).filter(Boolean));
      if (current.contractorId) assignedIds.add(current.contractorId);
      const assignedNames = new Set((current.contractors || []).map(item => typeof item === 'string' ? Store.get('contractors', item)?.name || item : item?.name || Store.get('contractors', item?.contractorId || item?.id)?.name).filter(Boolean).map(name => name.toLowerCase()));
      if (current.contractorName) assignedNames.add(current.contractorName.toLowerCase());
      const contractors = Store.list('contractors').filter(item => !assignedIds.has(item.id) && !assignedNames.has(item.name.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name));
      document.getElementById('project-contractor-options').replaceChildren(...contractors.map(item => new Option(item.name)));
      if (contractors.some(item => item.name === selectedContractor)) projectContractorSearch.value = selectedContractor;
    }
    const assignedContractorsList = document.getElementById('project-assigned-contractors');
    if (assignedContractorsList) {
      const assigned = projectAssignments(current);
      const pvNow = projectValue(current);
      const payments = Store.list('payments', item => item.projectId === current.id);
      assignedContractorsList.innerHTML = assigned.length ? assigned.map(item => {
        const summary = contractorSummary(effectiveAssignment(item, pvNow), payments, pvNow);
        const categoryBadge = item.category ? `<span class="shrink-0 rounded-md bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-on-surface-muted">${escapeHtml(item.category)}</span>` : '';
        const hasPaid = summary.paid > 0;
        return `<div class="space-y-2 rounded-2xl border border-emerald-200 bg-white px-4 py-3"><div class="flex flex-wrap items-center gap-2 font-semibold"><span class="text-emerald-500">●</span><span class="min-w-0 break-words">${escapeHtml(item.name)}</span>${categoryBadge}</div><div class="flex flex-wrap items-end justify-between gap-2 pl-4"><div class="min-w-0"><p class="text-sm text-on-surface-muted">${escapeHtml(termsLine(item, pvNow))}</p><p class="text-caption-sm tabular-nums ${summary.over ? 'text-rose-700' : 'text-emerald-700'}">Paid ${inr(summary.paid)} · Due ${inr(summary.due)}${summary.over ? ` · Over ${inr(summary.over)}` : ''}</p></div><div class="flex shrink-0 items-center gap-2"><button type="button" data-edit-assign="${escapeHtml(item.contractorId || item.id)}" data-contractor-name="${escapeHtml(item.name)}" class="rounded-xl border border-border bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-surface-subtle" aria-label="Edit ${escapeHtml(item.name)} terms">Edit</button><button type="button" data-remove-assign="${escapeHtml(item.contractorId || item.id)}" data-contractor-name="${escapeHtml(item.name)}" class="rounded-xl bg-red-50 px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-100" aria-label="Remove ${escapeHtml(item.name)}" ${hasPaid ? 'title="Payments already recorded for this contractor"' : ''}>Remove</button></div></div></div>`;
      }).join('') : '<p class="rounded-2xl border border-dashed border-border bg-white px-4 py-5 text-sm text-on-surface-muted">No contractors assigned to this project yet. Use search above or + Add Contractor.</p>';
      const count = document.getElementById('project-assigned-count');
      if (count) count.textContent = `${assigned.length} assigned`;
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
    initializeNewContractorDialog();
    document.getElementById('project-new-contractor-open').addEventListener('click', () => {
      const dialog = document.getElementById('new-contractor-dialog');
      if (ncFormTermsRefresh) ncFormTermsRefresh();
      if (!dialog.open) dialog.showModal();
      document.getElementById('nc-name').focus();
    });

    // Contractor terms panels (assign-existing + add-new dialogs).
    const pv = () => projectValue(Store.get('projects', projectId));
    ncFormTermsRefresh = bindTerms('nc-', 'nc-preview', pv);
    assignTermsRefresh = bindTerms('assign-', 'assign-preview', pv);
    const assignPanel = document.getElementById('assign-terms');
    const hideAssignPanel = () => {
      assignPanel.classList.add('hidden');
      document.getElementById('assign-error').classList.add('hidden');
    };
    // Opens the terms panel prefilled; contractorId '' + category '' keeps the
    // new-contractor dialog controls untouched (they use the nc- prefix instead).
    const openAssignPanel = (contractor, existing) => {
      document.getElementById('assign-terms-name').textContent = existing
        ? `Edit terms — ${contractor.name || 'Contractor'}`
        : `Assign ${contractor.name || 'Contractor'}`;
      document.getElementById('assign-category').value = existing?.category || contractor.category || 'Other';
      document.getElementById('assign-basis').value = existing?.basis || DEFAULT_BASIS[document.getElementById('assign-category').value] || 'fixed';
      document.getElementById('assign-fixed').value = existing?.basis === 'fixed' ? (existing.fixedAmount || '') : '';
      document.getElementById('assign-percent').value = existing?.basis === 'percent' ? (existing.percent || '') : '';
      document.getElementById('assign-error').classList.add('hidden');
      assignPanel.dataset.contractorId = contractor.id || '';
      assignPanel.dataset.editing = existing ? '1' : '';
      assignPanel.classList.remove('hidden');
      assignTermsRefresh();
    };
    document.getElementById('assign-cancel').addEventListener('click', hideAssignPanel);
    document.getElementById('assign-confirm').addEventListener('click', () => {
      const contractorId = assignPanel.dataset.contractorId;
      const latest = Store.get('projects', projectId);
      const terms = readTerms('assign-', contractorId, pv());
      const termsError = validateTerms(terms);
      if (termsError) {
        const errorBox = document.getElementById('assign-error');
        errorBox.textContent = termsError;
        errorBox.classList.remove('hidden');
        return;
      }
      const contractor = Store.get('contractors', contractorId);
      terms.name = contractor?.name || '';
      terms.category = document.getElementById('assign-category').value;
      saveAssignment(latest, terms);
      hideAssignPanel();
      const search = document.getElementById('project-contractor-search');
      if (search) search.value = '';
    });

    document.getElementById('project-assigned-contractors').addEventListener('click', event => {
      const editButton = event.target.closest('[data-edit-assign]');
      if (editButton) {
        const contractorId = editButton.dataset.editAssign;
        const latest = Store.get('projects', projectId);
        const assignment = projectAssignments(latest).find(item => (item.contractorId || item.id) === contractorId);
        const record = Store.get('contractors', contractorId);
        openAssignPanel({ id: contractorId, name: assignment?.name || record?.name || 'Contractor', category: record?.category || assignment?.category }, assignment);
        return;
      }
      const removeButton = event.target.closest('[data-remove-assign]') || event.target.closest('[data-remove-project-contractor]');
      if (!removeButton) return;
      const contractorId = removeButton.dataset.removeAssign || removeButton.dataset.removeProjectContractor;
      const contractorName = removeButton.dataset.contractorName || '';
      const latestProject = Store.get('projects', projectId);
      const paid = contractorPaymentsFor(projectId, contractorId, contractorName).filter(item => item.status === 'Paid');
      if (paid.length) {
        showContractorFeedback('Payments already recorded for this contractor; remove is blocked.', true);
        return;
      }
      const assignments = (latestProject.contractors || []).filter(item => {
        const id = typeof item === 'string' ? item : (item?.contractorId || item?.id);
        const name = typeof item === 'string' ? Store.get('contractors', item)?.name || item : item?.name || Store.get('contractors', item?.contractorId || item?.id)?.name;
        return id !== contractorId && name?.toLowerCase() !== contractorName.toLowerCase();
      });
      const updates = { contractors: assignments };
      if (latestProject.contractorId === contractorId || latestProject.contractorName?.toLowerCase() === contractorName.toLowerCase()) {
        updates.contractorId = '';
        updates.contractorName = '';
      }
      Store.update('projects', projectId, updates);
      showContractorFeedback(`${contractorName || 'Contractor'} removed from this project.`);
      renderProject(projectId);
    });
    document.getElementById('project-assign-selected').addEventListener('click', () => {
      const contractorSearch = document.getElementById('project-contractor-search');
      const contractor = Store.list('contractors', item => item.name.toLowerCase() === contractorSearch.value.trim().toLowerCase())[0];
      if (!contractor) {
        showContractorFeedback('Choose an existing contractor to assign.');
        return;
      }
      const latestProject = Store.get('projects', projectId);
      const alreadyAssigned = projectAssignments(latestProject).some(item => (item.contractorId || item.id) === contractor.id)
        || latestProject.contractorId === contractor.id
        || latestProject.contractorName?.toLowerCase() === contractor.name.toLowerCase();
      if (alreadyAssigned) {
        showContractorFeedback(`${contractor.name} is already assigned, use Edit to change terms.`, true);
        return;
      }
      showContractorFeedback('');
      openAssignPanel(contractor, null);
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
    const amountInput = paymentForm.elements.amount;
    const payPercentWrap = document.getElementById('pay-percent-wrap');
    const payPercentInput = document.getElementById('pay-percent');
    const payeeTermsStrip = document.getElementById('payee-terms');
    const payFullBalanceBtn = document.getElementById('pay-full-balance');
    const payOverWarning = document.getElementById('pay-over-warning');

    const selectedPayeeContext = () => {
      const val = paymentForSelect.value;
      if (!val || !val.startsWith('contractor:')) return null;
      const key = decodeURIComponent(val.slice('contractor:'.length));
      const latestProject = Store.get('projects', projectId);
      const pvNow = projectValue(latestProject);
      const assigned = projectAssignments(latestProject).map(item => effectiveAssignment(item, pvNow));
      const assignment = assigned.find(item => (item.contractorId || item.id) === key || item.name === key);
      if (!assignment) return null;
      const paymentsNow = Store.list('payments', item => item.projectId === projectId);
      const summary = contractorSummary(assignment, paymentsNow, pvNow);
      return { assignment, summary, pvNow };
    };

    const refreshOverWarning = () => {
      const ctx = selectedPayeeContext();
      const amt = Number(amountInput.value) || 0;
      if (ctx && ctx.summary.amount > 0 && amt > ctx.summary.due) {
        payOverWarning.textContent = `This exceeds the due amount by ${inr(amt - ctx.summary.due)}`;
        payOverWarning.classList.remove('hidden');
      } else {
        payOverWarning.textContent = '';
        payOverWarning.classList.add('hidden');
      }
    };

    const updatePayeeTerms = () => {
      const ctx = selectedPayeeContext();
      if (!ctx) {
        payeeTermsStrip.classList.add('hidden');
        payPercentWrap.classList.add('hidden');
        payFullBalanceBtn.classList.add('hidden');
        payOverWarning.classList.add('hidden');
        payPercentInput.value = '';
        return;
      }
      const { assignment, summary, pvNow } = ctx;
      const isPercent = assignment.basis === 'percent';
      document.getElementById('payee-terms-name').textContent = assignment.name || 'Contractor';
      document.getElementById('payee-terms-category').textContent = assignment.category || 'Other';
      document.getElementById('payee-terms-basis').textContent = termsLine(assignment, pvNow);
      document.getElementById('payee-terms-amount').textContent = inr(summary.amount);
      document.getElementById('payee-terms-paid').textContent = isPercent ? `${inr(summary.paid)} (${summary.paidPct}%)` : inr(summary.paid);
      document.getElementById('payee-terms-due').textContent = inr(summary.due);
      const bar = document.getElementById('payee-terms-bar');
      bar.style.width = `${Math.min(100, summary.paidPct)}%`;
      bar.className = `h-full rounded-full transition-all duration-300 ${summary.over > 0 ? 'bg-rose-600' : 'bg-emerald-600'}`;
      payeeTermsStrip.classList.remove('hidden');
      payPercentWrap.classList.toggle('hidden', !isPercent);
      payFullBalanceBtn.classList.toggle('hidden', isPercent);
      if (!isPercent) payFullBalanceBtn.disabled = summary.due <= 0;
      if (isPercent) {
        const amt = Number(amountInput.value) || 0;
        payPercentInput.value = amt > 0 && summary.amount > 0 ? String(Math.round(amt * 1000 / summary.amount) / 10) : '';
      } else {
        payPercentInput.value = '';
      }
      refreshOverWarning();
    };

    const updatePaymentTypeFields = () => {
      const contractorPayment = paymentForSelect.value !== 'customer';
      const isNewPayee = paymentForSelect.value === 'new';
      newPayeeWrap.classList.toggle('hidden', !isNewPayee);
      newPayeeInput.required = isNewPayee;
      const status = paymentForm.elements.status;
      status.innerHTML = contractorPayment ? '<option>Pending</option><option>Paid</option>' : '<option>Pending</option><option>Received</option>';
      status.value = contractorPayment ? 'Paid' : 'Received';
      updatePayeeTerms();
    };
    paymentForSelect.addEventListener('change', updatePaymentTypeFields);
    payPercentInput.addEventListener('input', () => {
      const ctx = selectedPayeeContext();
      if (!ctx || ctx.assignment.basis !== 'percent' || ctx.summary.amount <= 0) return;
      const raw = payPercentInput.value.trim();
      if (raw === '') { amountInput.value = ''; refreshOverWarning(); return; }
      const pct = Number(raw);
      amountInput.value = Number.isFinite(pct) && pct >= 0 ? String(Math.round(ctx.summary.amount * pct / 100)) : '';
      refreshOverWarning();
    });
    amountInput.addEventListener('input', () => {
      const ctx = selectedPayeeContext();
      if (ctx && ctx.assignment.basis === 'percent' && ctx.summary.amount > 0) {
        const raw = amountInput.value.trim();
        if (raw === '') payPercentInput.value = '';
        else {
          const amt = Number(raw);
          payPercentInput.value = Number.isFinite(amt) && amt >= 0 ? String(Math.round(amt * 1000 / ctx.summary.amount) / 10) : '';
        }
      }
      refreshOverWarning();
    });
    payFullBalanceBtn.addEventListener('click', () => {
      const ctx = selectedPayeeContext();
      if (!ctx) return;
      amountInput.value = ctx.summary.due > 0 ? String(ctx.summary.due) : '';
      refreshOverWarning();
    });
    updatePaymentTypeFields();
    document.getElementById('add-payment-button').addEventListener('click', () => {
      paymentForm.elements.paymentDate.value = new Date().toISOString().slice(0, 10);
      updatePaymentTypeFields();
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
    const setStoredView = mode => {
      try {
        localStorage.setItem('liftcare_payments_view_mode', mode);
      } catch {
        // Ignore storage errors.
      }
    };
    const infoBtn = document.getElementById('contractor-budget-info-btn');
    const popoverEl = document.getElementById('contractor-budget-popover');
    const popoverCloseBtn = document.getElementById('contractor-budget-popover-close');
    if (infoBtn && popoverEl) {
      let pinned = false;
      let closeTimer = null;
      const positionPopover = () => {
        const rect = infoBtn.getBoundingClientRect();
        const width = Math.min(700, window.innerWidth - 32);
        const left = Math.max(16, Math.min(rect.right - width, window.innerWidth - width - 16));
        const maxTop = Math.max(16, window.innerHeight - 360);
        const top = Math.max(16, Math.min(rect.bottom + 8, maxTop));
        popoverEl.style.left = `${left}px`;
        popoverEl.style.top = `${top}px`;
      };
      const openPopover = isPinned => {
        if (closeTimer) { window.clearTimeout(closeTimer); closeTimer = null; }
        if (isPinned) pinned = true;
        positionPopover();
        popoverEl.classList.remove('hidden');
        infoBtn.setAttribute('aria-expanded', 'true');
      };
      const closePopover = () => {
        if (closeTimer) { window.clearTimeout(closeTimer); closeTimer = null; }
        pinned = false;
        popoverEl.classList.add('hidden');
        infoBtn.setAttribute('aria-expanded', 'false');
      };
      const scheduleClose = () => {
        if (pinned) return;
        if (closeTimer) window.clearTimeout(closeTimer);
        closeTimer = window.setTimeout(() => { if (!pinned) closePopover(); }, 160);
      };
      infoBtn.addEventListener('mouseenter', () => openPopover(false));
      infoBtn.addEventListener('mouseleave', scheduleClose);
      popoverEl.addEventListener('mouseenter', () => { if (closeTimer) { window.clearTimeout(closeTimer); closeTimer = null; } });
      popoverEl.addEventListener('mouseleave', scheduleClose);
      infoBtn.addEventListener('click', event => {
        event.stopPropagation();
        if (!popoverEl.classList.contains('hidden') && pinned) closePopover();
        else openPopover(true);
      });
      popoverCloseBtn?.addEventListener('click', closePopover);
      document.addEventListener('click', event => {
        if (popoverEl.classList.contains('hidden')) return;
        if (!popoverEl.contains(event.target) && !infoBtn.contains(event.target)) closePopover();
      });
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !popoverEl.classList.contains('hidden')) closePopover();
      });
      window.addEventListener('resize', () => {
        if (!popoverEl.classList.contains('hidden')) positionPopover();
      });
    }

    document.querySelectorAll('[data-payment-view]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.paymentView === 'contractor' ? 'contractor' : 'date';
        if (renderPayments._state) renderPayments._state.viewMode = mode;
        setStoredView(mode);
        renderPayments(Store.get('projects', projectId));
      });
    });
    document.querySelectorAll('[data-payment-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.dataset.paymentTab || 'all';
        if (renderPayments._state) renderPayments._state.activeTab = tab;
        renderPayments(Store.get('projects', projectId));
      });
    });

    const detailDialog = document.getElementById('payment-detail-dialog');
    const closeDetailDialog = () => { if (detailDialog?.open) detailDialog.close(); };
    document.getElementById('payment-detail-close')?.addEventListener('click', closeDetailDialog);
    document.getElementById('payment-detail-ok')?.addEventListener('click', closeDetailDialog);
    detailDialog?.addEventListener('click', event => { if (event.target === detailDialog) closeDetailDialog(); });

    const openPaymentDetail = key => {
      const row = renderPayments._state?.lookup?.get(key);
      if (!row || !detailDialog) return;
      const formatDt = raw => {
        const text = String(raw || '').trim();
        if (!text || text === '-') return '-';
        const parsed = new Date(/^\d{4}-\d{2}-\d{2}$/.test(text) ? `${text}T00:00:00` : text);
        return Number.isNaN(parsed.getTime()) ? text : parsed.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      };
      document.getElementById('payment-detail-subtitle').textContent = `${row.payee} · ${formatDt(row.date)}`;
      const entries = [
        ['Payee', row.payee],
        ['Type', row.isContractorPayment ? 'Contractor Payment' : 'Customer Receipt'],
        ['Category', row.category],
        row.stageName ? ['Stage', row.stageName] : null,
        ['Amount', `${row.isContractorPayment ? '-' : '+'}${formatMoney(row.item.amount)}`],
        row.isContractorPayment ? ['% of contract', row.pctLabel] : null,
        ['Date', formatDt(row.date)],
        ['Payment mode', row.item.paymentMode || '-'],
        ['Status', row.item.status || 'Pending'],
        ['Remarks', row.item.remarks || '-']
      ].filter(Boolean);
      document.getElementById('payment-detail-body').innerHTML = entries.map(([label, val]) =>
        `<div class="flex items-start justify-between gap-4 py-2.5"><dt class="text-caption-sm font-medium text-on-surface-muted">${escapeHtml(label)}</dt><dd class="text-right font-medium text-on-surface break-words">${escapeHtml(String(val))}</dd></div>`
      ).join('');
      if (!detailDialog.open) detailDialog.showModal();
    };

    const paymentContentEl = document.getElementById('payment-history-content');
    paymentContentEl?.addEventListener('click', event => {
      if (event.target.closest('[data-empty-add-payment]')) {
        document.getElementById('add-payment-button')?.click();
        return;
      }
      if (event.target.closest('#payment-date-sort-btn')) {
        if (renderPayments._state) {
          renderPayments._state.sortDir = renderPayments._state.sortDir === 'desc' ? 'asc' : 'desc';
        }
        renderPayments(Store.get('projects', projectId));
        return;
      }
      const rowEl = event.target.closest('[data-payment-detail-id]');
      if (rowEl) openPaymentDetail(rowEl.dataset.paymentDetailId);
    });
    paymentContentEl?.addEventListener('keydown', event => {
      if (event.key !== 'Enter' && event.key !== ' ') return;
      const rowEl = event.target.closest('[data-payment-detail-id]');
      if (!rowEl) return;
      event.preventDefault();
      openPaymentDetail(rowEl.dataset.paymentDetailId);
    });

    document.getElementById('payment-history-search').addEventListener('input', () => renderPayments(Store.get('projects', projectId)));
    document.getElementById('payment-mode-filter').addEventListener('change', () => renderPayments(Store.get('projects', projectId)));
    document.getElementById('payment-contractor-filter').addEventListener('change', () => renderPayments(Store.get('projects', projectId)));
    document.getElementById('payment-category-filter')?.addEventListener('change', () => renderPayments(Store.get('projects', projectId)));
    document.getElementById('reset-payment-filters').addEventListener('click', () => {
      document.getElementById('payment-history-search').value = '';
      document.getElementById('payment-mode-filter').value = '';
      document.getElementById('payment-contractor-filter').value = '';
      const catFilter = document.getElementById('payment-category-filter');
      if (catFilter) catFilter.value = '';
      if (renderPayments._state) renderPayments._state.activeTab = 'all';
      renderPayments(Store.get('projects', projectId));
    });
    paymentForm.addEventListener('submit', event => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(paymentForm).entries());
      const { paymentFor, payNewName, ...paymentValues } = values;
      const type = paymentFor === 'customer' ? 'Customer' : 'Contractor';
      const amountNum = Number(values.amount) || 0;
      const latestProject = Store.get('projects', projectId);
      const pvNow = projectValue(latestProject);
      const assignedNow = projectAssignments(latestProject).map(item => effectiveAssignment(item, pvNow));
      let contractor = '';
      let contractorId = '';
      let category = type === 'Customer' ? 'Customer' : 'Other';
      let percentOfContract = null;
      if (paymentFor.startsWith('contractor:')) {
        const key = decodeURIComponent(paymentFor.slice('contractor:'.length));
        const assignment = assignedNow.find(item => (item.contractorId || item.id) === key || item.name === key);
        const record = assignment ? Store.get('contractors', assignment.contractorId || assignment.id) : (Store.get('contractors', key) || Store.list('contractors', item => item.name === key)[0]);
        contractorId = assignment?.contractorId || assignment?.id || record?.id || '';
        contractor = assignment?.name || record?.name || key;
        category = assignment?.category || record?.category || 'Other';
        const contractAmt = assignment ? contractorAmount(assignment, pvNow) : 0;
        if (contractAmt > 0) percentOfContract = Math.round(amountNum * 1000 / contractAmt) / 10;
      } else if (paymentFor === 'new') {
        contractor = payNewName.trim();
        let record = Store.list('contractors', item => item.name.toLowerCase() === contractor.toLowerCase())[0];
        if (!record) record = Store.create('contractors', { name: contractor, category: 'Other' });
        contractor = record.name;
        contractorId = record.id;
        category = record.category || 'Other';
        const assignments = Array.isArray(latestProject.contractors) ? latestProject.contractors.slice() : [];
        if (!assignments.some(item => (typeof item === 'string' ? Store.get('contractors', item)?.name : item?.name || Store.get('contractors', item?.contractorId || item?.id)?.name)?.toLowerCase() === contractor.toLowerCase())) {
          assignments.push({ id: contractorId, contractorId, name: contractor, category, basis: 'fixed', fixedAmount: 0, percent: 0, baseAmount: 0, amount: 0 });
          Store.update('projects', projectId, { contractors: assignments });
        }
      }
      const payment = Store.create('payments', { ...paymentValues, type, contractor, contractorId, category, percentOfContract, projectId, customerId: project.customerId, amount: amountNum });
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
        spec: latest.spec || Store.get('quotations', latest.quotationId)?.spec || {},
        design: latest.design || Store.get('quotations', latest.quotationId)?.design || {},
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
      dashboard_v2: 'dashboard', leads_v2: 'leads', lead_details_v2: 'leads', quotations_v2: 'quotations', quotation_editor_v2: 'quotations', quotation_print_v2: 'quotations',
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
    initializeQuotationTemplateSettings();
    initializeQuotationPrint();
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
