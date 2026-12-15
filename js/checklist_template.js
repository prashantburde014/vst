(() => {
  'use strict';

  const sections = [
    {
      id: 'A', title: 'Order & Project Opening', items: [
        'Confirm purchase order and accepted quotation', 'Verify order scope and elevator quantity',
        'Record customer and billing contacts', 'Confirm site address and access contact',
        'Assign project manager and site supervisor', 'Conduct internal project kickoff',
        'Confirm target installation and handover dates', 'Review commercial terms and exclusions',
        'Create project document register', 'Record initial risks and dependencies',
        'Send project opening confirmation to customer'
      ]
    },
    {
      id: 'B', title: 'Site Survey & Measurement', items: [
        'Schedule site survey with customer', 'Measure shaft width and depth at each level',
        'Measure pit depth and verify pit condition', 'Measure overhead and machine room clearance',
        'Verify floor heights and total travel', 'Record landing opening dimensions',
        'Check plumb and alignment of shaft', 'Confirm machine room location and access',
        'Inspect loading and material unloading route', 'Capture site survey photographs',
        'Obtain customer sign-off on survey findings'
      ]
    },
    {
      id: 'C', title: 'Civil & Electrical Site Preparation', items: [
        'Confirm shaft is clear and accessible', 'Verify pit is dry and waterproofed',
        'Complete pit ladder and access provisions', 'Verify pit buffer support and dimensions',
        'Complete machine room civil work', 'Provide approved lifting beam or hooks',
        'Complete landing sill supports', 'Prepare landing door openings',
        'Complete shaft plaster and surface finish', 'Provide permanent machine room door and lock',
        'Provide temporary site power supply', 'Provide permanent three-phase power connection',
        'Install machine room lighting and socket', 'Provide earthing and earth continuity',
        'Approve civil and electrical readiness with customer'
      ]
    },
    {
      id: 'D', title: 'Drawing & Material Planning', items: [
        'Prepare general arrangement drawing', 'Prepare shaft layout drawing',
        'Prepare machine room layout drawing', 'Prepare electrical wiring diagram',
        'Submit drawings for customer approval', 'Record approved drawing revision',
        'Confirm controller and drive specification', 'Confirm car and counterweight configuration',
        'Confirm landing door and entrance finish', 'Prepare bill of materials',
        'Check long-lead component availability', 'Reserve material against project order',
        'Plan dispatch batches and delivery dates', 'Prepare material inspection checklist',
        'Release approved material procurement plan'
      ]
    },
    {
      id: 'E', title: 'Installation Setup & Safety', items: [
        'Conduct site induction for installation team', 'Approve job safety analysis and method statement',
        'Issue required personal protective equipment', 'Install shaft barricades and warning signage',
        'Verify temporary work platforms and ladders', 'Inspect lifting tools and valid certificates',
        'Set up material storage and protection area', 'Verify emergency contacts and first aid kit',
        'Confirm isolation and lockout procedure', 'Conduct toolbox talk before installation',
        'Record team attendance and competency', 'Obtain site start-work clearance'
      ]
    },
    {
      id: 'F', title: 'Mechanical Installation', items: [
        'Set out installation datum and reference lines', 'Install guide rail brackets in shaft',
        'Align and secure car guide rails', 'Align and secure counterweight guide rails',
        'Check rail joints and fishplates', 'Install machine bed and support frame',
        'Position traction machine and secure fasteners', 'Install traction sheave and guards',
        'Install deflector sheaves and supports', 'Install governor and tension assembly',
        'Install car frame and safety gear', 'Assemble car platform and supports',
        'Install car sling and crosshead', 'Install counterweight frame',
        'Load and secure counterweight filler weights', 'Install suspension ropes or belts',
        'Set rope tension and equalize loads', 'Install rope hitch and termination',
        'Install car and counterweight buffers', 'Install landing door frames',
        'Install landing door panels and tracks', 'Install car door operator and panels',
        'Install door locks and mechanical interlocks', 'Verify car and landing door clearances',
        'Record mechanical installation inspection'
      ]
    },
    {
      id: 'G', title: 'Electrical Installation', items: [
        'Mount controller cabinet and verify clearance', 'Install main isolator and protection devices',
        'Route shaft travelling cable', 'Install car-top junction box',
        'Install car operating panel and indicators', 'Install landing call stations',
        'Wire landing and car door operators', 'Wire door locks and safety contacts',
        'Connect machine motor and brake circuits', 'Connect governor and safety chain',
        'Install shaft position sensors and magnets', 'Install limit and final limit switches',
        'Connect overload and load-weighing device', 'Install emergency alarm and communication',
        'Connect earthing and bonding conductors', 'Label cables and terminate control wiring',
        'Test insulation resistance and continuity', 'Record electrical installation inspection'
      ]
    },
    {
      id: 'H', title: 'Testing & Commissioning', items: [
        'Verify supply voltage, phase sequence and earthing', 'Power up controller and record parameters',
        'Verify motor rotation and brake operation', 'Run inspection mode at low speed',
        'Set floor positions and landing levels', 'Tune acceleration and deceleration',
        'Test normal operation in upward direction', 'Test normal operation in downward direction',
        'Verify levelling accuracy at every landing', 'Test car and landing door operation',
        'Test door reopening device and safety edge', 'Test door interlocks and safety circuit',
        'Test emergency stop and inspection controls', 'Test overload protection and buzzer',
        'Test emergency alarm and two-way communication', 'Test automatic rescue device operation',
        'Test governor and safety gear operation', 'Test buffers and final limit switches',
        'Measure ride quality and operating noise', 'Complete rated load test',
        'Complete brake and stopping distance test', 'Verify fire recall or interfacing if applicable',
        'Resolve commissioning defects and retest', 'Approve commissioning test report'
      ]
    },
    {
      id: 'I', title: 'Statutory Inspection & Handover', items: [
        'Compile installation and test certificates', 'Submit statutory inspection application',
        'Confirm inspection date with authority', 'Complete authority inspection observations',
        'Obtain operating license or inspection approval', 'Prepare customer operation manual',
        'Prepare maintenance and emergency instructions', 'Train customer representatives on operation',
        'Train customer representatives on emergency rescue', 'Deliver keys and handover accessories',
        'Complete final site cleaning and protection removal', 'Obtain customer handover acceptance',
        'Record warranty start date and terms', 'Confirm AMC offer and service contacts',
        'Transfer project records to service team', 'Close installation punch list',
        'Issue final handover certificate', 'Archive completed project documents'
      ]
    }
  ];

  const expectedCounts = { A: 11, B: 11, C: 15, D: 15, E: 12, F: 25, G: 18, H: 24, I: 18 };
  sections.forEach(section => {
    if (section.items.length !== expectedCounts[section.id]) {
      throw new Error(`Checklist section ${section.id} must contain ${expectedCounts[section.id]} items.`);
    }
  });

  globalThis.LiftCareChecklistTemplate = sections;
  if (typeof module !== 'undefined') module.exports = sections;
})();
