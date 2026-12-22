(() => {
  'use strict';

  function personsToKg(persons) {
    const value = typeof persons === 'string' && persons.trim() !== '' ? Number(persons.trim()) : persons;
    return Number.isInteger(value) && value > 0 ? value * 68 : null;
  }

  function stopsFromFloors(text) {
    if (text == null || String(text).trim() === '') return null;
    const parts = String(text).toUpperCase().replace(/\s+/g, '').split('+');
    if (parts.some(part => !part)) return null;
    let total = 0;
    for (const part of parts) {
      if (part === 'G') { total += 1; continue; }
      if (part === 'P') { total += 1; continue; }
      if (/^\d+$/.test(part)) {
        const count = Number(part);
        if (!Number.isSafeInteger(count) || count <= 0) return null;
        total += count;
        continue;
      }
      const special = part.match(/^([BS])(\d*)$/);
      if (!special) return null;
      const count = special[2] ? Number(special[2]) : 1;
      if (!Number.isSafeInteger(count) || count <= 0) return null;
      total += count;
    }
    return total > 0 ? total : null;
  }

  function findPreset(liftType, persons, presets) {
    const normalizeLift = value => String(value || '').toLowerCase().replace(/\blift\b/g, '').replace(/[^a-z0-9]/g, '');
    const name = normalizeLift(liftType);
    const count = Number(String(persons ?? '').match(/\d+/)?.[0]);
    if (!name || !Number.isInteger(count) || count <= 0 || !Array.isArray(presets)) return null;
    return presets.find(preset => normalizeLift(preset?.liftType || preset?.name) === name && Number(preset?.persons) === count) || null;
  }

  window.QuoteCalc = Object.freeze({ personsToKg, stopsFromFloors, findPreset });
})();
