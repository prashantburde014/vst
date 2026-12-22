(() => {
  'use strict';

  const DEFAULTS = {
    liftTypes: ['Passenger Lift (MRL)', 'Hospital Lift', 'Goods Lift', 'Residential Lift', 'Stretcher Lift'],
    capacities: [4, 6, 8, 10, 13, 15, 20],
    presets: [{
      liftType: 'Passenger Lift (MRL)', persons: 8, kg: 544,
      cabinW: 840, cabinD: 1150, cabinH: 2140, doorW: 700, doorH: 2000,
      motorKw: 4.9, speed: 1.0, minShaftW: 1250, minShaftD: 1250,
      pit: 1500, overhead: 4500, minFloorToFloor: 2600
    }]
  };

  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);

  function readSettings() {
    const stored = globalThis.Store?.get('settings', 'settings') || {};
    const options = stored.specOptions || {};
    const presets = Array.isArray(stored.liftPresets) ? stored.liftPresets : [];
    return {
      liftTypes: Array.isArray(options.liftType) && options.liftType.length ? options.liftType : DEFAULTS.liftTypes,
      capacities: Array.isArray(options.passengerCapacity) && options.passengerCapacity.length
        ? options.passengerCapacity.map(value => Number(String(value).match(/\d+/)?.[0])).filter(Number.isFinite)
        : DEFAULTS.capacities,
      presets: presets.length ? presets.map(preset => ({
        ...preset,
        cabinW: preset.cabinW ?? preset.cabinWidthMm,
        cabinD: preset.cabinD ?? preset.cabinDepthMm,
        cabinH: preset.cabinH ?? preset.cabinHeightMm,
        doorW: preset.doorW ?? preset.doorWidthMm,
        doorH: preset.doorH ?? preset.doorHeightMm,
        speed: preset.speed ?? preset.speedMps,
        minShaftW: preset.minShaftW ?? preset.shaftWidthMm,
        minShaftD: preset.minShaftD ?? preset.shaftDepthMm,
        pit: preset.pit ?? preset.pitDepthMm,
        minFloorToFloor: preset.minFloorToFloor ?? preset.floorToFloorMm
      })) : DEFAULTS.presets
    };
  }

  const personsToKg = value => Number.isInteger(value) && value > 0 ? value * 68 : null;

  function stopsFromFloors(text) {
    if (!String(text || '').trim()) return null;
    const parts = String(text).toUpperCase().replace(/\s+/g, '').split('+');
    if (parts.some(part => !part)) return null;
    let total = 0;
    for (const part of parts) {
      if (part === 'G' || part === 'P') total += 1;
      else if (/^\d+$/.test(part) && Number(part) > 0) total += Number(part);
      else {
        const special = part.match(/^([BS])(\d*)$/);
        if (!special) return null;
        const count = special[2] ? Number(special[2]) : 1;
        if (!Number.isSafeInteger(count) || count <= 0) return null;
        total += count;
      }
    }
    return total || null;
  }

  function init() {
    const get = id => document.getElementById(id);
    const lift = get('quote-lift-v2');
    const capacity = get('quote-cap-v2');
    const capacityKg = get('quote-cap-kg-v2');
    const floors = get('quote-floors-v2');
    const floorsCustom = get('quote-floors-custom-v2');
    if (!lift || !capacity || !floors) return;

    const cfg = readSettings();
    const oldLift = lift.value;
    lift.innerHTML = cfg.liftTypes.map(type => `<option value="${esc(type)}">${esc(type)}</option>`).join('');
    if (cfg.liftTypes.includes(oldLift)) lift.value = oldLift;

    const groundOptions = Array.from({ length: 15 }, (_, index) => `G+${index + 1}`);
    floors.innerHTML = '<option value="">Select floors</option>'
      + `<optgroup label="Ground +">${groundOptions.map(value => `<option value="${value}">${value}</option>`).join('')}</optgroup>`
      + '<option value="__custom__">Other (type)...</option>';
    capacity.innerHTML = '<option value="">Select</option>'
      + cfg.capacities.map(value => `<option value="${esc(value)}">${esc(value)}</option>`).join('');
    const floorsValue = () => floors.value === '__custom__' ? floorsCustom.value : floors.value;

    const update = () => {
      const goods = /goods/i.test(lift.value);
      const label = get('quote-capacity-label-v2');
      if (label) label.textContent = goods ? 'Capacity (kg)' : 'Capacity (persons)';
      capacity.hidden = goods;
      capacityKg.hidden = !goods;
      capacity.required = false;
      capacityKg.required = false;

      const amountText = goods ? capacityKg.value : capacity.value;
      const match = amountText.trim().match(/^\d+(?:\.\d+)?/);
      const amount = match ? Number(match[0]) : null;
      const kg = goods ? amount : (Number.isInteger(amount) ? personsToKg(amount) : null);
      const capacityHint = get('q-capacity-hint');
      if (capacityHint) capacityHint.textContent = goods ? '' : (kg ? `→ ${kg} kg` : '');

      floorsCustom.hidden = floors.value !== '__custom__';
      floorsCustom.required = floors.value === '__custom__';
      const floorText = floorsValue();
      const stops = stopsFromFloors(floorText);
      const floorHint = get('q-floors-hint');
      if (floorHint) floorHint.textContent = !floorText.trim() || floors.value === '__custom__' && !floorText.trim()
        ? '' : (stops ? `→ ${stops} stops` : 'Format: G+4, G+10');
      floorsCustom.setCustomValidity(floors.value === '__custom__' && floorText && !stops ? 'Invalid floor designation' : '');

      const preset = goods || !Number.isInteger(amount) ? null : cfg.presets.find(item =>
        String(item.liftType).toLowerCase() === lift.value.toLowerCase() && Number(item.persons) === amount
      );
      const presetHint = get('q-preset-hint');
      if (presetHint) presetHint.textContent = preset
        ? `Preset: cabin ${preset.cabinW}×${preset.cabinD}×${preset.cabinH} mm · ${preset.motorKw} kW`
        : (amount > 0 && !goods ? 'Preset missing: fill in Detailed Editor' : '');
    };

    ['input', 'change'].forEach(eventName => {
      lift.addEventListener(eventName, update);
      capacity.addEventListener(eventName, update);
      capacityKg.addEventListener(eventName, update);
      floors.addEventListener(eventName, update);
      floorsCustom.addEventListener(eventName, update);
    });
    get('new-quote-form-v2')?.addEventListener('reset', () => globalThis.setTimeout(update, 0));
    update();

    globalThis.getQuoteFormValues = () => {
      const goods = /goods/i.test(lift.value);
      return {
        floors: floorsValue().trim().toUpperCase(),
        capacity: goods ? Number.parseInt(capacityKg.value, 10) || 0 : Number.parseInt(capacity.value, 10) || 0,
        isGoods: goods
      };
    };
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true, capture: true });
  else init();
})();
