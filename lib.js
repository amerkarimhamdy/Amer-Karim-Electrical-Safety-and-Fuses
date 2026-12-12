(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Safety = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var STANDARD_FUSES = [3, 5, 13, 16, 20, 32, 40, 45, 63, 100];

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function positive(v, name) {
    num(v, name);
    if (v <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return v;
  }

  // the current a device draws and the smallest standard fuse that covers it
  function deviceFuse(powerWatts, voltageVolts) {
    positive(powerWatts, 'قدرة الجهاز');
    positive(voltageVolts, 'جهد المصدر');
    var current = powerWatts / voltageVolts;
    var fuse = null, i;
    for (i = 0; i < STANDARD_FUSES.length; i++) {
      if (STANDARD_FUSES[i] >= current * 1.25) { fuse = STANDARD_FUSES[i]; break; }
    }
    return {
      current: current,
      fuse: fuse,
      margin: fuse === null ? null : fuse / current,
      tooBig: fuse === null,
      power: powerWatts,
      voltage: voltageVolts
    };
  }

  // the current through a body and what it does, from the usual current bands
  function bodyCurrent(voltageVolts, resistanceOhms) {
    positive(voltageVolts, 'الجهد');
    positive(resistanceOhms, 'مقاومة الجسم');
    var amps = voltageVolts / resistanceOhms;
    var milliamps = amps * 1000;
    var verdict;
    if (milliamps < 1) verdict = 'مش محسوس تقريبًا';
    else if (milliamps < 10) verdict = 'وخز مؤلم ومقدرتش أسيب السلك';
    else if (milliamps < 100) verdict = 'خطر شديد على التنفس والقلب';
    else verdict = 'مميت في ثواني';
    return {
      amps: amps,
      milliamps: milliamps,
      verdict: verdict,
      lethal: milliamps >= 100,
      dangerous: milliamps >= 10
    };
  }

  // the energy an appliance uses and what it costs
  function energyCost(powerWatts, hours, pricePerKWh) {
    positive(powerWatts, 'قدرة الجهاز');
    num(hours, 'عدد الساعات');
    if (hours < 0) throw new Error('عدد الساعات لازم يكون موجب أو صفر');
    positive(pricePerKWh, 'سعر الكيلووات ساعة');
    var kwh = powerWatts / 1000 * hours;
    return {
      kwh: kwh,
      cost: kwh * pricePerKWh,
      joules: powerWatts * hours * 3600,
      pricePerKWh: pricePerKWh
    };
  }

  return {
    deviceFuse: deviceFuse,
    bodyCurrent: bodyCurrent,
    energyCost: energyCost,
    STANDARD_FUSES: STANDARD_FUSES.slice()
  };
}));
