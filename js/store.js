(() => {
  'use strict';

  const ENTITY_NAMES = [
    'customers', 'leads', 'quotations', 'orders', 'projects', 'checklistItems',
    'dailyReports', 'milestones', 'payments', 'contractors', 'amcContracts',
    'pmVisits', 'elevators', 'tickets', 'modernizations', 'inventoryItems', 'stockTxns',
    'employees', 'attendance', 'leaveTypes', 'leaveBalances', 'leaveRequests', 'regularizations', 'holidays', 'attendancePolicy', 'workAssignments', 'notifications', 'users', 'settings', 'auditLog'
  ];
  const PREFIXES = {
    customers: 'CUS', leads: 'LD', quotations: 'QT', orders: 'ORD',
    projects: 'PRJ', amcContracts: 'AMC', elevators: 'LFT', tickets: 'TKT', modernizations: 'MOD',
    payments: 'PAY', checklistItems: 'CHK', dailyReports: 'DR', milestones: 'MIL',
    contractors: 'CON', pmVisits: 'PM', inventoryItems: 'ITM', stockTxns: 'TXN',
    employees: 'EMP', attendance: 'ATT', leaveRequests: 'LEV', regularizations: 'REG', workAssignments: 'ASN', notifications: 'NTF'
  };
  const MILESTONE_TEMPLATE = [
    ['Site readiness', 'C'], ['Material dispatch', 'D'], ['Material received', 'D'],
    ['Guide rail', 'F'], ['Machine', 'F'], ['Car & counterweight', 'F'],
    ['Door', 'F'], ['Electrical', 'G'], ['Wiring', 'G'],
    ['Testing & commissioning', 'H'], ['Statutory inspection', 'I'], ['Final handover', 'I']
  ];
  const QUOTATION_SPEC_OPTION_DEFAULTS = {
    passengerCapacity: [4, 6, 8, 10, 13, 15, 20],
    liftType: ['Passenger Lift (MRL)', 'Hospital Lift', 'Goods Lift', 'Residential Lift', 'Stretcher Lift']
  };
  const QUOTATION_LIFT_PRESET_DEFAULTS = [{
    name: 'Passenger Lift (MRL) — 8 persons', liftType: 'Passenger Lift (MRL)', persons: 8, kg: 544,
    cabinWidthMm: 840, cabinDepthMm: 1150, cabinHeightMm: 2140,
    doorWidthMm: 700, doorHeightMm: 2000, motorKw: 4.9, speedMps: 1,
    shaftWidthMm: 1250, shaftDepthMm: 1250, pitDepthMm: 1500, overheadMm: 4500, floorToFloorMm: 2600
  }];
  const QUOTATION_TEMPLATE_DEFAULTS = {
    company: { name: 'Vertistepz Parkon Pvt. Ltd.', brand: 'VTS Elevators', address: 'F-7, Shivdarshan Apartment-2, Telephone Nagar, Umred Road, Dighori, Nagpur - 440024', logoPath: '../assets/logo.jpg', phone: '+91 75587 70781', email: 'info@vertistepz.com', website: 'www.vertistepz.com', gstin: '' },
    introLetter: [
      'Thank you for giving us an opportunity to provide a proposal for Supply & Installation of Elevator at your prestigious project. We would like to give you a brief on the proposed technical and commercial details through this quotation.',
      'We are confident that you will find our proposal in line with your expectation. We take pleasure in providing any further information and will consider it an honor to call on you.',
      'We thank you once again for your interest shown in VTS Elevators and look forward to receiving your valued order.',
      'We, in the meantime, assure you of our best attention and services at all times.'
    ],
    paymentTerms: [
      {
            "percent": 10,
            "description": "10% of total contract value at the time of order confirmation."
      },
      {
            "percent": 70,
            "description": "70% of total contract value against start of production."
      },
      {
            "percent": 10,
            "description": "10% of total contract value at start of installation work."
      },
      {
            "percent": 10,
            "description": "10% of total contract value after completion of the lift, but before or on handover."
      }
],
    paymentNote: 'Note: 18% GST is applicable on the offered net value as per the tax clause.',
    bank: { beneficiary: 'Vertical Transportation System', bankName: 'IDFC First Bank', accountNumber: '10145857841', branch: 'Indore', ifsc: 'IDFB0041271' },
    taxesClause: "The contract net value is exclusive of all applicable present indirect taxes, levies, duties, cess and surcharges, which are to be paid as agreed and mutually discussed by both parties. Timely documentation is the essence of this tax clause. Any variation in the present or future taxation structure, or introduction of additional taxes by State, Central or local authorities (including but not limited to CGST, SGST, IGST, UTGST and cess), will be charged to you.",
    freeMaintenanceClause: "Free maintenance is for 12 months from the date we inform you of the physical completion of installation / elevator handover, with free service and guarantee of parts (manufacturing defects only). This start date remains unchanged irrespective of any delay in building completion, inspection, taking over or commencing use of the elevator.",
    deliveryTerms: [
      "We will complete the elevator installation in 15 weeks from the date of receipt of order, advance payment, layout approval and settlement of all technical details, site readiness and availability of proper power supply, whichever is later.",
      "If during site inspection we observe a delay in completion of the elevator pit, shaft and machine room or availability of power supply, we may at our option delay final assembly and shipment of materials to synchronize with hoistway and machine room completion. A fresh completion date will then be given, depending on the minimum installation time indicated in point 1."
],
    notes: [
      "This offer is valid for 30 days and thereafter subject to our reconfirmation.",
      "Legal possession of the lift will be transferred to you when full payment is made as per the above agreement.",
      "The advance will not be refunded in any case on cancellation of the order.",
      "The contract is deemed concluded at Nagpur, and only courts there shall have jurisdiction in any dispute."
],
    generalRequirementClause: "All statutory permissions for starting, executing, completing and handing over the works will be obtained by you. Installation will commence after receipt of all statutory approvals applicable under state laws. Fees and any other payments, including liaison for these approvals, will be paid directly by you. We will coordinate inspections required by statutory rules applicable on the order date; any out-of-pocket expense will be to your account.",
    civilScope: [
      "All minor builder work related to installation of the elevator.",
      "Enclosed, lockable material storage near the hoistway, as per our requirement.",
      "Finished, dry hoistway, machine room and pit, with preparatory work as per IS 14665:2000.",
      "Lobby architrave work after we complete the entrances. Protect landing doors and fixtures from damage during this work.",
      "Prevent water seeping into the hoistway.",
      "Ventilate the headroom with rain-protected windows or louvers. Machine area temperature must not exceed 45°C.",
      "Whitewash and plaster the hoistway before installation starts.",
      "Make buffer blocks in the lift pit (markings by VTS as per layout).",
      "Provide lintels at each landing as specified in the VTS layout.",
      "Provide necessary hoisting beams / hooks.",
      "Supply and fixing of pit ladder by VTS.",
      "Only authorized VTS Elevators personnel shall remove barricades.",
      "Provide scaffolding as per VTS specification / drawing."
],
    electricalScope: [
      "Necessary electrical and services work is in your scope.",
      "Single and three phase power as per IS 14665 (Part 2/Sec 1):2000 Clause 5.2, cabling for 3-phase / 1-phase for the car, main switches and two separate earthings terminated in the machine room or controller point as per layout.",
      "If power is insufficient in quantity or quality, provide an alternative generator supply during commissioning.",
      "Adequate lighting in shaft, lobby and storeroom as per VTS layout.",
      "Component failure due to poor power supply or weak earthing is not covered under free replacement.",
      "No other agency shall tap power from the hoistway after handover of the shaft to VTS.",
      "Provide a safe, dry, lockable, weatherproof, ventilated storeroom of adequate capacity on the first floor near the shafts until handover to the building owner, with lighting and a 15 A power plug.",
      "Storage for heavy materials (guide rails, machine, CWT frame, car package) must be accessible by forklift and truck, protected from rain and waterlogging, and within 50 ft of the shafts."
],
    closingLines: [
      "We hope our proposal is in line with your requirement and await your favorable reply.",
      "Accepted and signed by both parties to make this estimate a legal and valid contract binding on both parties."
],
    safety: ['Automatic Rescue System (ARS)', 'Manual rescue operation', 'Emergency car light', 'Alarm bell', 'Overspeed governor (OSG)', 'Motor overheat protection', 'Overload protection', 'Infrared safety curtain', 'Phase and single-phase protection'],
    standard: ['Rear handrail', 'Attendant mode', 'Door open / close buttons', 'False call cancellation', 'Voice announcement', 'Two-way intercom', 'Fire operation switch', 'Nudging operation', 'Visual call confirmation'],
    options: [
      { name: 'Biometric Security', selected: false, price: 22000 },
      { name: 'Advance Door Opening Control', selected: false, price: 16000 },
      { name: 'Remote Monitoring (Cloud Support)', selected: false, price: 75000 },
      { name: 'Mobile Control (Cloud Support)', selected: false, price: 75000 },
      { name: 'Regenerative Drive', selected: false, price: 65000 },
      { name: 'Belt System', selected: false, price: 95000 }
    ]
  };

  function mergeDefaults(target, defaults) {
    if (Array.isArray(defaults)) return Array.isArray(target) ? target : defaults.map(item => item && typeof item === 'object' ? { ...item } : item);
    if (!defaults || typeof defaults !== 'object') return target == null ? defaults : target;
    const output = target && typeof target === 'object' && !Array.isArray(target) ? { ...target } : {};
    Object.entries(defaults).forEach(([key, value]) => { output[key] = mergeDefaults(output[key], value); });
    return output;
  }

  function quotationDefaults(quote, index) {
    const now = new Date();
    const created = quote.createdAt ? new Date(quote.createdAt) : now;
    const validity = new Date(created.getTime() + 30 * 86400000);
    const dateText = date => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const number = String(quote.id || '').match(/QT-(\d+)/)?.[1] || String(index + 1).padStart(4, '0');
    const capacity = String(quote.capacity || '8 Pax');
    const persons = Number(capacity.match(/\d+/)?.[0]) || 8;
    const passengerCapacity = /goods/i.test(quote.liftType || '') ? (quote.spec?.passengerCapacity || '') : `${persons} persons`;
    const floors = String(quote.floors || (quote.stops ? `G+${Math.max(0, Number(quote.stops) - 1)}` : 'G+4'));
    const options = quote.options || QUOTATION_TEMPLATE_DEFAULTS.options.map(item => ({ ...item }));
    const pricing = quote.pricing || {};
    const basePrice = Number(pricing.basePrice ?? quote.basic ?? quote.final ?? 0) || 0;
    const qty = Number(pricing.qty ?? quote.quantity ?? 1) || 1;
    const discount = Number(pricing.discount ?? quote.discount ?? 0) || 0;
    const gstPct = Number(pricing.gstPct ?? quote.gst ?? 18) || 0;
    const optionsTotal = options.filter(item => item.selected).reduce((sum, item) => sum + Number(item.price || 0), 0);
    const net = Math.max(0, basePrice * qty + optionsTotal - discount);
    const final = Math.round(net * (1 + gstPct / 100));
    const spec = mergeDefaults(quote.spec, {
      units: Number(quote.quantity || pricing.qty || 1), machinePosition: 'Machine Room Less', passengerCapacity,
      floors, motorType: 'Gearless Machine', motorCapacityKw: '4.9 kW / 6.568 HP',
      driveControl: 'Arkel Monoblock, cloud support compatible with regenerative drive', speedMps: '1.0 m/s',
      accessibility: 'One Side', operation: 'Full Collective Simplex Serial Communication', makeRoping: 'USHA Martine / 2:1',
      minimumFloorToFloorMm: '2600 mm', overheadMm: '4500 mm', pitDepthMm: '1500 mm', shaftWalls: 'RCC / Brick',
      shaftAvailable: 'Brick', shaftWidthMm: '1250 mm', shaftDepthMm: '1250 mm', travelM: '17.5 m', floorDesignation: floors
    });
    spec.floors = floors;
    spec.passengerCapacity = passengerCapacity;
    const design = mergeDefaults(quote.design, {
      cabinSize: '840 × 1150 × 2140 mm', cabinFinish: 'Stainless steel', rearPanels: 'SS Hairline & Mirror',
      sidePanels: 'SS Hairline', flooring: '18 mm recess for granite supplied and fixed by customer',
      falseCeiling: 'SS Hairline', illumination: 'LED lighting', ventilation: 'Blower',
      carOperatingPanel: 'Stainless steel push-button panel', landingOperatingPanel: 'Stainless steel call panel',
      display: 'Dot-matrix car and landing displays', doorOperation: 'Automatic telescopic left opening',
      doorClearWidthMm: '700 mm', doorClearHeightMm: '2000 mm', doorFinish: 'SS Hairline', doorStyle: 'Glass door with frame'
    });
    const featureSet = mergeDefaults(quote.features, { safety: QUOTATION_TEMPLATE_DEFAULTS.safety.map(name => ({ name, selected: true })), standard: QUOTATION_TEMPLATE_DEFAULTS.standard.map(name => ({ name, selected: true })) });
    const terms = mergeDefaults(quote.terms, { payment: QUOTATION_TEMPLATE_DEFAULTS.paymentTerms.map(item => ({ ...item })), validityDays: 30, deliveryWeeks: 15, freeMaintMonths: 12, notes: [...QUOTATION_TEMPLATE_DEFAULTS.notes] });
    return {
      refNo: quote.refNo || `VTS/NI/${created.getFullYear()}/Q${number}`,
      validUntil: quote.validUntil || dateText(validity), spec, design, features: featureSet, options,
      pricing: { package: pricing.package || 'Standard', basePrice, qty, optionsTotal, discount, gstPct, net, final, inWords: pricing.inWords || indianAmountWords(final) },
      terms, revisions: Array.isArray(quote.revisions) ? quote.revisions : []
    };
  }

  function indianAmountWords(input) {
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

  const OLD_QUOTATION_SHORT_DEFAULTS = {
    paymentTerms: [
      { percent: 10, description: 'With confirmed purchase order' },
      { percent: 70, description: 'Before material dispatch' },
      { percent: 10, description: 'On installation completion' },
      { percent: 10, description: 'On testing and handover' }
    ],
    taxesClause: 'All applicable taxes are exclusive unless stated otherwise. Any tax rate change or statutory levy introduced after the quotation date will be charged at the applicable rate.',
    freeMaintenanceClause: 'Free maintenance is provided for 12 months from physical completion and handover, including parts against manufacturing defects. This period is not extended due to delays at site after the equipment is ready for handover.',
    deliveryClause: 'Delivery and erection are estimated at 15 weeks from the later of receipt of order, advance payment, approved layout, technical settlement, site readiness and availability of power.',
    notes: [
      'Offer is valid for 30 days from the quotation date.',
      'Legal ownership of supplied material remains with VTS until full payment is received.',
      'Advance payments are non-refundable once procurement is initiated.',
      'Courts at Nagpur shall have jurisdiction.'
    ],
    civilScope: ['Lift well and shaft construction as per approved drawings', 'Pit, overhead and machine space readiness', 'Necessary openings, lintels and supports', 'Pit ladder supply and fixing by VTS'],
    electricalScope: ['Power supply and main switch at machine location', 'Earthing and electrical connection up to the lift controller', 'Adequate temporary power during installation', 'Building wiring and lighting outside the elevator equipment']
  };

  function ensureQuotationSettings() {
    const config = settings();
    const company = config.quotationTemplate?.company;
    if (company?.name === 'Vertical Transportation System' && company?.address === 'Nagpur, Maharashtra') {
      Object.assign(company, QUOTATION_TEMPLATE_DEFAULTS.company);
    }
    if (company?.address === 'F-7 Shivdarshan Apartment-2, Telephone Nagar, Umred Road, Dighori, Nagpur 440024') company.address = QUOTATION_TEMPLATE_DEFAULTS.company.address;
    if (company?.phone === '+91 7558770781') company.phone = QUOTATION_TEMPLATE_DEFAULTS.company.phone;
    if (!config.quotationTemplateFullTermsV2 && config.quotationTemplate) {
      const tpl = config.quotationTemplate;
      if (JSON.stringify(tpl.paymentTerms) === JSON.stringify(OLD_QUOTATION_SHORT_DEFAULTS.paymentTerms)) tpl.paymentTerms = QUOTATION_TEMPLATE_DEFAULTS.paymentTerms.map(item => ({ ...item }));
      if (tpl.taxesClause === OLD_QUOTATION_SHORT_DEFAULTS.taxesClause) tpl.taxesClause = QUOTATION_TEMPLATE_DEFAULTS.taxesClause;
      if (tpl.freeMaintenanceClause === OLD_QUOTATION_SHORT_DEFAULTS.freeMaintenanceClause) tpl.freeMaintenanceClause = QUOTATION_TEMPLATE_DEFAULTS.freeMaintenanceClause;
      if (tpl.deliveryClause === OLD_QUOTATION_SHORT_DEFAULTS.deliveryClause) delete tpl.deliveryClause;
      if (JSON.stringify(tpl.notes) === JSON.stringify(OLD_QUOTATION_SHORT_DEFAULTS.notes)) tpl.notes = [...QUOTATION_TEMPLATE_DEFAULTS.notes];
      if (JSON.stringify(tpl.civilScope) === JSON.stringify(OLD_QUOTATION_SHORT_DEFAULTS.civilScope)) tpl.civilScope = [...QUOTATION_TEMPLATE_DEFAULTS.civilScope];
      if (JSON.stringify(tpl.electricalScope) === JSON.stringify(OLD_QUOTATION_SHORT_DEFAULTS.electricalScope)) tpl.electricalScope = [...QUOTATION_TEMPLATE_DEFAULTS.electricalScope];
      config.quotationTemplateFullTermsV2 = true;
    }
    config.quotationTemplate = mergeDefaults(config.quotationTemplate, QUOTATION_TEMPLATE_DEFAULTS);
    config.specOptions = mergeDefaults(config.specOptions, QUOTATION_SPEC_OPTION_DEFAULTS);
    config.liftPresets = Array.isArray(config.liftPresets) ? config.liftPresets : QUOTATION_LIFT_PRESET_DEFAULTS.map(preset => ({ ...preset }));
    config.optionalFeatures = Array.isArray(config.optionalFeatures) ? config.optionalFeatures : config.quotationTemplate.options.map(option => ({ ...option }));
    config.priceList = Array.isArray(config.priceList) ? config.priceList : [];
    saveSettings(config);
  }

  function ensureQuotationData() {
    ensureQuotationSettings();
    const rows = read('quotations');
    let changed = false;
    rows.forEach((quote, index) => {
      const defaults = quotationDefaults(quote, index);
      const migrated = { ...quote, ...defaults };
      if (migrated.terms) {
        if (JSON.stringify(migrated.terms.payment) === JSON.stringify(OLD_QUOTATION_SHORT_DEFAULTS.paymentTerms)) {
          migrated.terms = { ...migrated.terms, payment: QUOTATION_TEMPLATE_DEFAULTS.paymentTerms.map(item => ({ ...item })) };
        }
        if (JSON.stringify(migrated.terms.notes) === JSON.stringify(OLD_QUOTATION_SHORT_DEFAULTS.notes)) {
          migrated.terms = { ...migrated.terms, notes: [...QUOTATION_TEMPLATE_DEFAULTS.notes] };
        }
      }
      if (JSON.stringify(quote) !== JSON.stringify(migrated)) { Object.assign(quote, migrated); changed = true; }
    });
    if (changed) write('quotations', rows);
  }
  const MEMORY = Object.create(null);
  ENTITY_NAMES.forEach(name => { MEMORY[name] = null; });
  let memoryMode = false;

  function key(entity) {
    return `liftcare_v3_${entity}`;
  }

  function todayString() {
    const date = new Date();
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  function read(entity) {
    if (!ENTITY_NAMES.includes(entity)) throw new Error(`Unknown LiftCare data entity: ${entity}`);
    if (memoryMode) return Array.isArray(MEMORY[entity]) ? MEMORY[entity] : [];
    try {
      const raw = globalThis.localStorage.getItem(key(entity));
      const parsed = raw ? JSON.parse(raw) : [];
      MEMORY[entity] = Array.isArray(parsed) ? parsed : [];
      return MEMORY[entity];
    } catch (error) {
      memoryMode = true;
      return Array.isArray(MEMORY[entity]) ? MEMORY[entity] : [];
    }
  }

  function write(entity, rows) {
    MEMORY[entity] = rows;
    if (memoryMode) return;
    try {
      globalThis.localStorage.setItem(key(entity), JSON.stringify(rows));
    } catch (error) {
      memoryMode = true;
    }
  }

  function settings() {
    const rows = read('settings');
    return rows[0] || { id: 'settings', counters: {}, activeRole: 'Admin' };
  }

  function saveSettings(value) {
    const rows = read('settings');
    const existing = rows.findIndex(row => row.id === 'settings');
    if (existing < 0) rows.push(value);
    else rows[existing] = value;
    write('settings', rows);
  }

  function activeRole() {
    return globalThis.Auth?.role?.() || settings().activeRole || 'Admin';
  }

  function stamp(record, isNew) {
    const now = new Date().toISOString();
    const user = activeRole();
    return {
      ...record,
      createdAt: isNew ? (record.createdAt || now) : record.createdAt,
      updatedAt: now,
      createdBy: isNew ? (record.createdBy || user) : record.createdBy
    };
  }

  function audit(action, entity, recordId, detail = {}) {
    const rows = read('auditLog');
    const user = globalThis.Auth?.currentUser?.();
    const role = user?.role || activeRole();
    const at = new Date().toISOString();
    rows.unshift({
      id: `AUD-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      who: user?.name || role, role, action, entity, id: recordId, detail, at,
      recordId, before: detail.before || null, after: detail.after || null,
      createdAt: at, updatedAt: at, createdBy: user?.name || role
    });
    write('auditLog', rows);
  }

  function writeAudit(action, entity, recordId, before, after) {
    audit(action, entity, recordId, { before: before || null, after: after || null });
  }

  function list(entity, filterFn) {
    const records = read(entity).slice();
    return typeof filterFn === 'function' ? records.filter(filterFn) : records;
  }

  function listForUser(entity) {
    const user = globalThis.Auth?.currentUser?.();
    if (!user) return [];
    if (entity === 'notifications') return list(entity, item => item.userId === user.userId);
    if (['Admin', 'Project Manager', 'Service Manager'].includes(user.role)) return list(entity);
    if (entity === 'employees' && !['Super Admin', 'HR'].includes(user.role)) {
      return list('employees', item => item.userId === user.userId);
    }
    if (user.role === 'Sales Executive' && ['leads', 'quotations'].includes(entity)) {
      return list(entity, record => record.assignedTo === user.userId);
    }
    if (['attendance', 'leaveRequests', 'regularizations', 'leaveBalances', 'workAssignments'].includes(entity) && !['Admin', 'Super Admin', 'HR', 'Project Manager', 'Service Manager'].includes(user.role)) {
      const employee = list('employees', item => item.userId === user.userId)[0];
      return list(entity, record => record.employeeId === (employee?.id || user.userId));
    }
    if (user.role === 'Technician' && entity === 'tickets') {
      return list(entity, record => record.technicianId === user.userId);
    }
    if (user.role === 'Site Supervisor' && entity === 'projects') {
      return list(entity, record => record.supervisorId === user.userId);
    }
    return list(entity);
  }

  function get(entity, id) {
    return read(entity).find(record => record.id === id) || null;
  }

  function nextId(prefix) {
    const config = settings();
    config.counters = config.counters || {};
    const next = (Number(config.counters[prefix]) || 0) + 1;
    config.counters[prefix] = next;
    saveSettings(config);
    return `${prefix}-${String(next).padStart(4, '0')}`;
  }

  function addChecklistForProject(project) {
    const template = globalThis.LiftCareChecklistTemplate || [];
    if (!template.length) return;
    const existing = read('checklistItems').some(item => item.projectId === project.id);
    if (existing) return;
    const rows = read('checklistItems');
    const now = new Date().toISOString();
    template.forEach(section => section.items.forEach((title, index) => {
      rows.push({
        id: `CHK-${project.id}-${section.id}-${String(index + 1).padStart(2, '0')}`,
        projectId: project.id,
        sectionId: section.id,
        sectionTitle: section.title,
        order: index + 1,
        title,
        done: false,
        plannedDate: '',
        actualDate: '',
        initials: '',
        status: 'Pending',
        photoName: '',
        remark: '',
        createdAt: now,
        updatedAt: now,
        createdBy: activeRole()
      });
    }));
    write('checklistItems', rows);
  }

  function addMilestonesForProject(project) {
    const existing = read('milestones').some(item => item.projectId === project.id);
    if (existing) return;
    const now = new Date().toISOString();
    const rows = read('milestones');
    MILESTONE_TEMPLATE.forEach(([name, sectionId], index) => rows.push({
      id: `MIL-${project.id}-${String(index + 1).padStart(2, '0')}`,
      projectId: project.id, name, sectionId, plannedDate: '', actualDate: '',
      status: 'Pending', remarks: '', createdAt: now, updatedAt: now, createdBy: activeRole()
    }));
    write('milestones', rows);
  }

  function create(entity, input) {
    if (!ENTITY_NAMES.includes(entity) || entity === 'settings' || entity === 'auditLog') {
      throw new Error(`Cannot create records in entity: ${entity}`);
    }
    const record = { ...input };
    record.id = record.id || nextId(PREFIXES[entity] || entity.toUpperCase());
    const saved = stamp(record, true);
    const rows = read(entity);
    rows.push(saved);
    write(entity, rows);
    writeAudit('create', entity, saved.id, null, saved);
    if (entity === 'projects') {
      addChecklistForProject(saved);
      addMilestonesForProject(saved);
    }
    return saved;
  }

  function update(entity, id, patch) {
    const rows = read(entity);
    const index = rows.findIndex(record => record.id === id);
    if (index < 0) return null;
    const before = rows[index];
    const saved = stamp({ ...before, ...patch, id: before.id }, false);
    rows[index] = saved;
    write(entity, rows);
    const action = patch && Object.prototype.hasOwnProperty.call(patch, 'status') && patch.status !== before.status
      ? `status:${before.status}->${patch.status}`
      : 'update';
    writeAudit(action, entity, id, before, saved);
    return saved;
  }

  function remove(entity, id) {
    const rows = read(entity);
    const before = rows.find(record => record.id === id);
    if (!before) return false;
    write(entity, rows.filter(record => record.id !== id));
    writeAudit('remove', entity, id, before, null);
    return true;
  }

  function setRole(role) {
    const config = settings();
    config.activeRole = role;
    saveSettings(config);
    writeAudit('role-change', 'settings', 'settings', null, { activeRole: role });
    return role;
  }

  function related(entity, field, id) {
    return list(entity, record => record[field] === id);
  }

  function link(entity, id, field, relatedId) {
    return update(entity, id, { [field]: relatedId });
  }

  function ensureCounterValues() {
    const config = settings();
    config.counters = config.counters || {};
    Object.entries(PREFIXES).forEach(([entity, prefix]) => {
      const max = read(entity).reduce((value, record) => {
        const match = String(record.id || '').match(new RegExp(`^${prefix}-(\\d+)$`));
        return match ? Math.max(value, Number(match[1])) : value;
      }, 0);
      config.counters[prefix] = Math.max(Number(config.counters[prefix]) || 0, max);
    });
    saveSettings(config);
  }

  function ensureDemoCredentials() {
    const credentials = [
      ['USR-SADM-01', 'Super Admin', 'superadmin', 'superadmin123', 'Super Admin'],
      ['USR-ADM-01', 'Amit Kulkarni', 'admin', 'admin123', 'Admin'],
      ['USR-SAL-01', 'Priya Deshmukh', 'sales', 'sales123', 'Sales Executive'],
      ['USR-ACC-01', 'Neha Joshi', 'accounts', 'accounts123', 'Accounts'],
      ['USR-PUR-01', 'Deepak Shah', 'purchase', 'purchase123', 'Purchase Manager'],
      ['USR-STR-01', 'Suresh Verma', 'store', 'store123', 'Store Manager'],
      ['USR-PRM-01', 'Vikram Rao', 'project', 'project123', 'Project Manager'],
      ['USR-SUP-01', 'Rohan Patil', 'supervisor', 'supervisor123', 'Site Supervisor'],
      ['USR-SVC-01', 'Kavita Menon', 'service', 'service123', 'Service Manager'],
      ['USR-TEC-01', 'Rohan Patil', 'technician', 'technician123', 'Technician'],
      ['USR-HR-01', 'Sunita Rao', 'hr', 'hr123', 'HR']
    ];
    const rows = read('users');
    let changed = false;
    credentials.forEach(([id, name, username, password, roleName]) => {
      let user = rows.find(row => row.id === id);
      if (!user) {
        user = { id, name, role: roleName, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), createdBy: 'Super Admin' };
        rows.push(user);
        changed = true;
      }
      if (user.username !== username || user.password !== password) {
        user.username = username;
        user.password = password;
        changed = true;
      }
    });
    if (changed || rows.length !== read('users').length) write('users', rows);
  }

  function ensureAttendanceSeed() {
    const meta = { createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), createdBy: 'Admin' };
    if (read('employees').length < 10) {
      const people = [
        ['EMP-0001','Amit Kulkarni','Administration','Admin','USR-ADM-01'], ['EMP-0002','Priya Deshmukh','Sales','Sales Executive','USR-SAL-01'],
        ['EMP-0003','Rohan Patil','Service','Technician','USR-TEC-01'], ['EMP-0004','Suresh Verma','Stores','Store Manager','USR-STR-01'],
        ['EMP-0005','Vikram Rao','Projects','Project Manager','USR-PRM-01'], ['EMP-0006','Rohan Patil','Projects','Site Supervisor','USR-SUP-01'],
        ['EMP-0007','Kavita Menon','Service','Service Manager','USR-SVC-01'], ['EMP-0008','Sunita Rao','Human Resources','HR','USR-HR-01'],
        ['EMP-0009','Neha Joshi','Accounts','Accounts','USR-ACC-01'], ['EMP-0010','Deepak Shah','Procurement','Purchase Manager','USR-PUR-01']
      ];
      write('employees', people.map(([id,name,department,designation,userId], index) => ({ ...read('employees').find(item=>item.id===id), id,name,department,designation,userId,joiningDate:'2024-01-15',shiftId:'SHIFT-01',reportingTo:index < 2 ? 'USR-ADM-01' : 'USR-PRM-01',...meta })));
    }
    if (!read('attendancePolicy').length) write('attendancePolicy', [{ id:'POLICY-01', shiftStart:'09:00', shiftEnd:'18:00', graceMinutes:10, fullDayHours:8, halfDayHours:4, weeklyOffDays:[0], lateMarkLimit:3, ...meta }]);
    if (!read('leaveTypes').length) write('leaveTypes', ['Casual','Sick','Comp Off','Leave Without Pay'].map((name,index) => ({ id:`LT-${index+1}`,name,quotaPerYear:name==='Casual'?12:name==='Sick'?10:name==='Comp Off'?6:0,...meta })));
    const employees = read('employees');
    let employeeLinksChanged = false;
    const employeeUserLinks = [
      ['EMP-0001', 'USR-ADM-01'], ['EMP-0002', 'USR-SAL-01'], ['EMP-0003', 'USR-TEC-01'],
      ['EMP-0004', 'USR-STR-01'], ['EMP-0005', 'USR-PRM-01'], ['EMP-0006', 'USR-SUP-01'],
      ['EMP-0007', 'USR-SVC-01'], ['EMP-0008', 'USR-HR-01'], ['EMP-0009', 'USR-ACC-01'],
      ['EMP-0010', 'USR-PUR-01']
    ];
    employeeUserLinks.forEach(([employeeId, userId]) => {
      const employee = employees.find(item => item.id === employeeId);
      if (employee && employee.userId !== userId) {
        const before = { ...employee };
        employee.userId = userId;
        employee.updatedAt = new Date().toISOString();
        employee.updatedBy = 'attendance-seed-migration';
        audit('link', 'employees', employee.id, { before, after: { ...employee } });
        employeeLinksChanged = true;
      }
    });
    const serviceTechnician = employees.find(item => item.id === 'EMP-0003');
    if (serviceTechnician && serviceTechnician.reportingTo !== 'USR-SVC-01') {
      serviceTechnician.reportingTo = 'USR-SVC-01';
      employeeLinksChanged = true;
    }
    if (employeeLinksChanged) write('employees', employees);
    if (!read('workAssignments').length) {
      employees.forEach(employee => create('workAssignments', {
        employeeId: employee.id, siteId: 'SITE-NAGPUR', projectId: '', date: todayString()
      }));
    }
    if (!read('leaveBalances').length) write('leaveBalances', employees.flatMap(employee => read('leaveTypes').map(type => ({ id:`LB-${employee.id}-${type.id}`, employeeId:employee.id,typeId:type.id,total:type.quotaPerYear,used:0,balance:type.quotaPerYear,...meta }))));
    if (!read('holidays').length) write('holidays', [{ id:'HOL-01',date:`${new Date().getFullYear()}-12-25`,name:'Christmas',...meta },{ id:'HOL-02',date:`${new Date().getFullYear()}-12-26`,name:'Year End Holiday',...meta }]);
    const attendanceRows = read('attendance');
    const cleanedAttendance = attendanceRows.filter(row => !(row.id === 'ATT-0001' || (row.source === 'regular' && row.id.startsWith('ATT-EMP-'))));
    const hadGeneratedDemoAttendance = attendanceRows.some(row => row.source === 'regular' && row.id.startsWith('ATT-EMP-'));
    if (hadGeneratedDemoAttendance) {
      const demoDate = todayString();
      const samples = [
        ['EMP-0001', '08:55', false], ['EMP-0002', '09:25', true], ['EMP-0003', '09:02', false]
      ];
      samples.forEach(([employeeId, checkIn, late], index) => {
        if (!cleanedAttendance.some(row => row.employeeId === employeeId && row.date === demoDate)) {
          cleanedAttendance.push({ id:`ATT-DEMO-${String(index + 1).padStart(2, '0')}`, employeeId, date:demoDate, checkIn, checkOut:'', hours:0, status:'Present', late, overtimeHours:0, siteId:'SITE-NAGPUR', locationStatus:'Unavailable', source:'admin', ...meta });
        }
      });
    }
    if (cleanedAttendance.length !== attendanceRows.length || hadGeneratedDemoAttendance) write('attendance', cleanedAttendance);
    if (!read('leaveRequests').length) write('leaveRequests', [{ id:'LEV-DEMO-01',employeeId:employees[1]?.id,typeId:'LT-1',fromDate:new Date().toISOString().slice(0,10),toDate:new Date().toISOString().slice(0,10),halfDay:false,days:1,reason:'Personal work',status:'Pending',approvedBy:'',remark:'',appliedAt:new Date().toISOString(),...meta }]);
  }

  function seed() {
    if (!memoryMode) {
      try {
        if (globalThis.localStorage.getItem('liftcare_v3_seeded') === 'true') {
          ensureDemoCredentials();
          ensureAttendanceSeed();
          ensureQuotationData();
          read('projects').forEach(project => {
            addChecklistForProject(project);
            addMilestonesForProject(project);
          });
          return;
        }
      } catch (error) {
        memoryMode = true;
      }
    } else if (MEMORY.seeded) return;

    const now = new Date().toISOString();
    const meta = { createdAt: now, updatedAt: now, createdBy: 'Admin' };
    const seeds = {
      customers: [
        { id: 'CUS-0001', name: 'Sharma Heights Society', mobile: '+91 98221 44510', email: 'office@sharmaheights.example', siteAddress: 'Civil Lines, Nagpur', city: 'Nagpur', ...meta },
        { id: 'CUS-0002', name: 'Kaveri Towers', mobile: '+91 97650 88214', email: 'facilities@kaveri.example', siteAddress: 'Indiranagar, Bengaluru', city: 'Bengaluru', ...meta },
        { id: 'CUS-0003', name: 'Lotus Corporate Park', mobile: '+91 98204 11903', email: 'admin@lotuspark.example', siteAddress: 'Andheri East, Mumbai', city: 'Mumbai', ...meta },
        { id: 'CUS-0004', name: 'Anand Arcade', mobile: '', email: '', siteAddress: 'Civil Lines, Nagpur', city: 'Nagpur', ...meta },
        { id: 'CUS-0005', name: 'Prestige Residency', mobile: '', email: '', siteAddress: 'Kothrud, Pune', city: 'Pune', ...meta }
      ],
      leads: [
        { id: 'LD-0001', customerId: 'CUS-0001', assignedTo: 'USR-SAL-01', name: 'Rajesh Deshmukh', mobile: '+91 98221 44510', city: 'Nagpur', site: 'Sharma Heights', siteAddress: 'Civil Lines, Nagpur', requirement: 'New Installation', liftType: 'Passenger MRL', capacity: '8 Pax', stops: 8, doors: 'Auto Center Opening', source: 'Website', status: 'Interested', followUpDate: '', nextAction: 'Prepare technical proposal', customFields: {}, ...meta },
        { id: 'LD-0002', customerId: 'CUS-0002', assignedTo: 'USR-SAL-02', name: 'Meera Joshi', mobile: '+91 97650 88214', city: 'Bengaluru', site: 'Kaveri Towers', siteAddress: 'Indiranagar, Bengaluru', requirement: 'AMC', liftType: 'Passenger MRL', capacity: '10 Pax', stops: 10, doors: 'Automatic', source: 'Referral', status: 'Follow-up', followUpDate: '', nextAction: 'Call facility manager', customFields: {}, ...meta }
      ],
      quotations: [
        { id: 'QT-0001', version: 'v1', leadId: 'LD-0001', assignedTo: 'USR-SAL-01', customerId: 'CUS-0001', status: 'Approved', customer: 'Rajesh Deshmukh', site: 'Sharma Heights, Nagpur', liftType: 'Passenger MRL', capacity: '8 Pax', stops: 8, doors: 'Auto Center Opening', basic: 1650000, discount: 0, gst: 18, final: 1947000, followUpRemarks: 'Approved for order processing', ...meta },
        { id: 'QT-0002', version: 'v1', leadId: 'LD-0002', assignedTo: 'USR-SAL-02', customerId: 'CUS-0002', status: 'Sent', customer: 'Meera Joshi', site: 'Kaveri Towers, Bengaluru', liftType: 'Passenger MRL', capacity: '10 Pax', stops: 10, doors: 'Automatic', basic: 1800000, discount: 50000, gst: 18, final: 2065000, followUpRemarks: '', ...meta }
      ],
      orders: [],
      projects: [
        { id: 'PRJ-0001', name: 'Sharma Heights - Lift 1', customerId: 'CUS-0001', customer: 'Sharma Heights Society', site: 'Sharma Heights', siteAddress: 'Civil Lines, Nagpur', projectManager: 'Amit Kulkarni', supervisorId: 'USR-SUP-01', leadId: 'LD-0001', quotationId: 'QT-0001', orderId: '', liftType: 'Passenger MRL', capacity: '8 Pax', stops: 8, doors: 'Auto Center Opening', finalValue: 1947000, advanceReceived: 500000, targetHandoverDate: '2027-03-31', plannedStart: '2026-12-01', actualStart: '', plannedEnd: '2027-03-31', actualEnd: '', status: 'Ongoing', ...meta }
      ],
      checklistItems: [],
      dailyReports: [],
      milestones: [],
      payments: [],
      contractors: [
        { id: 'CON-0001', name: 'Rohan Installation Services', contact: 'Rohan Patil', phone: '+91 98220 11223', mobile: '+91 98220 11223', address: 'Plot 14, MIDC Hingna Road, Nagpur 440016', category: 'Installation', ...meta },
        { id: 'CON-0002', name: 'Sai Electricals & Wiring Works', contact: 'Dinesh Waghmare', phone: '+91 97654 32110', mobile: '+91 97654 32110', address: 'Shop 7, Central Avenue, Nagpur 440018', category: 'Installation', ...meta },
        { id: 'CON-0003', name: 'Precision Elevator Components', contact: 'Mahesh Deshpande', phone: '+91 98900 45672', mobile: '+91 98900 45672', address: 'B-22, Bhosari Industrial Estate, Pune 411026', category: 'Other', ...meta },
        { id: 'CON-0004', name: 'Metro Civil & Shaft Works', contact: 'Imran Shaikh', phone: '+91 97022 81145', mobile: '+91 97022 81145', address: 'Andheri Kurla Road, Mumbai 400072', category: 'Installation', ...meta },
        { id: 'CON-0005', name: 'Kumar Scrap & Metal Traders', contact: 'Rakesh Kumar', phone: '+91 93245 67890', mobile: '+91 93245 67890', address: 'Itwari Market, Nagpur 440002', category: 'Scrap Holding', ...meta }
      ],
      amcContracts: [
        { id: 'AMC-0001', customerId: 'CUS-0001', projectId: '', elevatorId: 'LFT-0025', customer: 'Sharma Heights Society', startDate: '2026-04-01', endDate: '2027-03-31', pmFrequency: 'Monthly', amcType: 'Comprehensive', amount: 48000, status: 'Active', ...meta },
        { id: 'AMC-0002', customerId: 'CUS-0002', projectId: '', elevatorId: 'LFT-0031', customer: 'Kaveri Towers', startDate: '2025-12-16', endDate: '2026-12-15', pmFrequency: 'Monthly', amcType: 'Non-Comprehensive', amount: 64000, status: 'Renewal Due', ...meta },
        { id: 'AMC-0003', customerId: 'CUS-0004', projectId: '', elevatorId: 'LFT-0009', customer: 'Anand Arcade', startDate: '2025-11-01', endDate: '2026-10-31', pmFrequency: 'Quarterly', amcType: 'Non-Comprehensive', amount: 38000, status: 'Expired', ...meta }
      ],
      pmVisits: [
        { id: 'PM-0001', elevatorId: 'LFT-0025', amcContractId: 'AMC-0001', date: '2026-12-05', technician: 'Rohan Patil', status: 'Scheduled', remarks: '', ...meta },
        { id: 'PM-0002', elevatorId: 'LFT-0042', amcContractId: 'AMC-0003', date: '2026-12-03', technician: 'Suresh Verma', status: 'Completed', remarks: 'Guide rails lubricated, ARD tested', ...meta },
        { id: 'PM-0003', elevatorId: 'LFT-0018', amcContractId: 'AMC-0002', date: '2026-12-06', technician: 'Rohan Patil', status: 'Scheduled', remarks: '', ...meta }
      ],
      elevators: [
        { id: 'LFT-0025', customerId: 'CUS-0001', projectId: 'PRJ-0001', site: 'Sharma Heights', siteAddress: 'Civil Lines, Nagpur', liftType: 'Passenger MRL', capacity: '8 Pax / 544 kg', stops: 8, doors: 'Auto Center Opening', status: 'Active', ...meta },
        { id: 'LFT-0018', customerId: 'CUS-0005', projectId: '', site: 'Prestige Residency', siteAddress: 'Kothrud, Pune', liftType: 'Passenger MRL', capacity: '10 Pax', stops: 10, doors: 'Automatic', status: 'Active', ...meta },
        { id: 'LFT-0031', customerId: 'CUS-0002', projectId: '', site: 'Kaveri Towers', siteAddress: 'Indiranagar, Bengaluru', liftType: 'Passenger MRL', capacity: '10 Pax', stops: 10, doors: 'Automatic', status: 'Active', ...meta },
        { id: 'LFT-0042', customerId: 'CUS-0004', projectId: '', site: 'Anand Arcade', siteAddress: 'Civil Lines, Nagpur', liftType: 'Passenger MRL', capacity: '8 Pax', stops: 8, doors: 'Automatic', status: 'Active', ...meta },
        { id: 'LFT-0009', customerId: 'CUS-0004', projectId: '', site: 'Anand Arcade', siteAddress: 'Civil Lines, Nagpur', liftType: 'Goods Lift', capacity: '1000 kg', stops: 6, doors: 'Manual', status: 'Active', ...meta }
      ],
      tickets: [
        { id: 'TKT-0001', elevatorId: 'LFT-0025', customerId: 'CUS-0001', technician: 'Unassigned', technicianId: 'USR-TEC-01', status: 'Open', priority: 'Emergency', passengerTrapped: true, description: 'Passenger trapped on 4th floor', partsUsed: [], ...meta },
        { id: 'TKT-0002', elevatorId: 'LFT-0018', customerId: 'CUS-0005', technician: 'Rohan Patil', technicianId: 'USR-TEC-01', status: 'In Progress', priority: 'High', passengerTrapped: false, description: 'Landing door sensor not closing', partsUsed: [], ...meta },
        { id: 'TKT-0003', elevatorId: 'LFT-0042', customerId: 'CUS-0004', technician: 'Suresh Verma', technicianId: 'USR-TEC-02', status: 'Completed', priority: 'Normal', passengerTrapped: false, description: 'Cabin light flickering', partsUsed: [], completedAt: now, ...meta }
      ],
      inventoryItems: [
        { id: 'ITM-0001', name: 'ARD Battery 12V 7Ah', category: 'Electrical', quantity: 3, unit: 'pcs', warehouse: 'Nagpur Central', ...meta },
        { id: 'ITM-0002', name: 'Door Sensor Infrared Curtain', category: 'Safety', quantity: 14, unit: 'pcs', warehouse: 'Pune Depot', ...meta },
        { id: 'ITM-0003', name: '10mm Steel Traction Rope', category: 'Mechanical', quantity: 420, unit: 'm', warehouse: 'Mumbai Hub', ...meta }
      ],
      stockTxns: [],
      employees: [
        { id: 'EMP-0001', name: 'Amit Kulkarni', role: 'Admin', zone: 'Nagpur HQ', phone: '+91 98220 00001', ...meta },
        { id: 'EMP-0002', name: 'Priya Deshmukh', role: 'Sales', zone: 'Nagpur HQ', phone: '+91 98220 77889', ...meta },
        { id: 'EMP-0003', name: 'Rohan Patil', role: 'Technician', zone: 'Nagpur West', phone: '+91 98220 11223', ...meta },
        { id: 'EMP-0004', name: 'Suresh Verma', role: 'Technician', zone: 'Pune Central', phone: '+91 98220 44556', ...meta }
      ],
      users: [
        { id:'USR-ADM-01', name:'Amit Kulkarni', role:'Admin', ...meta }, { id:'USR-ADM-02', name:'Kavita Rao', role:'Admin', ...meta },
        { id:'USR-SAL-01', name:'Priya Deshmukh', role:'Sales Executive', ...meta }, { id:'USR-SAL-02', name:'Arun Mehta', role:'Sales Executive', ...meta },
        { id:'USR-ACC-01', name:'Neha Joshi', role:'Accounts', ...meta }, { id:'USR-ACC-02', name:'Rajesh Jain', role:'Accounts', ...meta },
        { id:'USR-PUR-01', name:'Deepak Shah', role:'Purchase Manager', ...meta }, { id:'USR-PUR-02', name:'Mina Desai', role:'Purchase Manager', ...meta },
        { id:'USR-STR-01', name:'Suresh Verma', role:'Store Manager', ...meta }, { id:'USR-STR-02', name:'Anil Patil', role:'Store Manager', ...meta },
        { id:'USR-PRM-01', name:'Vikram Rao', role:'Project Manager', ...meta }, { id:'USR-PRM-02', name:'Anita Ghosh', role:'Project Manager', ...meta },
        { id:'USR-SUP-01', name:'Rohan Patil', role:'Site Supervisor', ...meta }, { id:'USR-SUP-02', name:'Mahesh Kale', role:'Site Supervisor', ...meta },
        { id:'USR-SVC-01', name:'Kavita Menon', role:'Service Manager', ...meta }, { id:'USR-SVC-02', name:'Prakash Rao', role:'Service Manager', ...meta },
        { id:'USR-TEC-01', name:'Rohan Patil', role:'Technician', ...meta }, { id:'USR-TEC-02', name:'Suresh Verma', role:'Technician', ...meta },
        { id:'USR-HR-01', name:'Sunita Rao', role:'HR', ...meta }, { id:'USR-HR-02', name:'Nikhil Patel', role:'HR', ...meta }
      ],
      attendance: [
        { id: 'ATT-DEMO-01', employeeId: 'EMP-0001', date: new Date().toISOString().slice(0, 10), checkIn: '08:55', checkOut: '', hours: 0, status: 'Present', late: false, overtimeHours: 0, siteId: 'SITE-NAGPUR', locationStatus: 'Unavailable', source: 'admin', ...meta },
        { id: 'ATT-DEMO-02', employeeId: 'EMP-0002', date: new Date().toISOString().slice(0, 10), checkIn: '09:25', checkOut: '', hours: 0, status: 'Present', late: true, overtimeHours: 0, siteId: 'SITE-NAGPUR', locationStatus: 'Unavailable', source: 'admin', ...meta },
        { id: 'ATT-DEMO-03', employeeId: 'EMP-0003', date: new Date().toISOString().slice(0, 10), checkIn: '09:02', checkOut: '', hours: 0, status: 'Present', late: false, overtimeHours: 0, siteId: 'SITE-NAGPUR', locationStatus: 'Unavailable', source: 'admin', ...meta }
      ],
      settings: [{ id: 'settings', activeRole: 'Admin', counters: {}, quotationTemplate: mergeDefaults(null, QUOTATION_TEMPLATE_DEFAULTS), specOptions: mergeDefaults(null, QUOTATION_SPEC_OPTION_DEFAULTS), liftPresets: QUOTATION_LIFT_PRESET_DEFAULTS.map(preset => ({ ...preset })), optionalFeatures: QUOTATION_TEMPLATE_DEFAULTS.options.map(option => ({ ...option })), priceList: [], ...meta }],
      auditLog: []
    };

    ENTITY_NAMES.forEach(entity => write(entity, seeds[entity] || []));
    ensureAttendanceSeed();
    ensureDemoCredentials();
    const template = globalThis.LiftCareChecklistTemplate || [];
    const project = seeds.projects[0];
    seeds.checklistItems = template.flatMap(section => section.items.map((title, index) => ({
      id: `CHK-${project.id}-${section.id}-${String(index + 1).padStart(2, '0')}`,
      projectId: project.id, sectionId: section.id, sectionTitle: section.title,
      order: index + 1, title, done: false, plannedDate: '', actualDate: '',
      initials: '', status: 'Pending', photoName: '', remark: '', ...meta
    })));
    write('checklistItems', seeds.checklistItems);
    seeds.milestones = MILESTONE_TEMPLATE.map(([name, sectionId], index) => ({
      id: `MIL-${project.id}-${String(index + 1).padStart(2, '0')}`,
      projectId: project.id, name, sectionId, plannedDate: '', actualDate: '',
      status: 'Pending', remarks: '', ...meta
    }));
    write('milestones', seeds.milestones);
    ensureQuotationData();
    ensureCounterValues();
    writeAudit('seed', 'settings', 'settings', null, { seeded: true });
    if (!memoryMode) {
      try { globalThis.localStorage.setItem('liftcare_v3_seeded', 'true'); }
      catch (error) { memoryMode = true; MEMORY.seeded = true; }
    } else MEMORY.seeded = true;
  }

  function reset() {
    memoryMode = false;
    MEMORY.seeded = false;
    ENTITY_NAMES.forEach(entity => { MEMORY[entity] = null; });
    try {
      ENTITY_NAMES.forEach(entity => globalThis.localStorage.removeItem(key(entity)));
      globalThis.localStorage.removeItem('liftcare_v3_seeded');
    } catch (error) {
      memoryMode = true;
    }
    seed();
    return true;
  }

  function resetDemoData() {
    const users = read('users').slice();
    memoryMode = false;
    ENTITY_NAMES.filter(entity => entity !== 'users').forEach(entity => {
      MEMORY[entity] = null;
      try { globalThis.localStorage.removeItem(key(entity)); } catch (error) { memoryMode = true; }
    });
    // Keep the demo users and credentials, but leave all business modules empty.
    ENTITY_NAMES.filter(entity => entity !== 'users').forEach(entity => write(entity, []));
    write('users', users);
    write('settings', [{ id: 'settings', activeRole: 'Admin', counters: {} }]);
    write('auditLog', []);
    ensureQuotationData();
    try { globalThis.localStorage.setItem('liftcare_v3_seeded', 'true'); } catch (error) { memoryMode = true; }
    return true;
  }

  const Store = {
    list, listForUser, get, create, update, remove, nextId, seed, reset, resetDemoData, setRole, audit,
    getRole: activeRole,
    isMemoryMode: () => memoryMode,
    related,
    link,
    links: {
      leadQuotation: (leadId, quotationId) => link('quotations', quotationId, 'leadId', leadId),
      quotationOrder: (quotationId, orderId) => link('quotations', quotationId, 'orderId', orderId),
      orderProject: (orderId, projectId) => link('orders', orderId, 'projectId', projectId),
      projectElevator: (projectId, elevatorId) => link('elevators', elevatorId, 'projectId', projectId),
      forCustomer: (entity, customerId) => related(entity, 'customerId', customerId),
      forProject: (entity, projectId) => related(entity, 'projectId', projectId),
      forElevator: (entity, elevatorId) => related(entity, 'elevatorId', elevatorId)
    }
  };

  globalThis.Store = Store;
  Store.seed();
})();
