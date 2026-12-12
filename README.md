# Amer Karim · Electrical Safety and Fuses

The current a device draws and the fuse it needs, the current a body takes at a given voltage, and the energy and cost of running an appliance. In Arabic.

**Live:** https://amerkarimhamdy.github.io/Amer-Karim-Electrical-Safety-and-Fuses/

## What it does

1. **The device and its fuse.** `I = P/V` for 2 kW on 230 V is 8.696 A, and the smallest standard fuse that covers it with a margin is 13 A. A load past the list is flagged instead of being given a fuse.
2. **The current through a body.** `I = V/R`, with the usual bands named: under 1 mA not felt, 1 to 10 mA a painful tingle you cannot let go of, 10 to 100 mA a serious danger to breathing and the heart, and 100 mA and up lethal in seconds. 230 V across a kilohm is 230 mA.
3. **Energy and cost.** `kWh = (P/1000) × t`: 2 kW for three hours is 6 kWh, and the cost follows from the price per kWh you type. The page says plainly that this is arithmetic, not a real bill.

Refused in Arabic: a zero or negative power, voltage, resistance or price, a negative number of hours, and a non-numeric input.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
Safety.deviceFuse(2000, 230).fuse        // 13 A
Safety.bodyCurrent(230, 1000).milliamps  // 230 mA
Safety.energyCost(2000, 3, 1.5).cost     // 9
```

## Tests

```bash
npm test
```

The 13 tests cover the 2 kW appliance and its 13 A fuse, a small load taking the smallest fuse, a load past the list being flagged, the fuse always covering the current with a margin, 230 V across a kilohm being lethal, a high resistance staying in the tingling band, the bands ordered as the current rises, the energy and the cost, an appliance left on for no time, every refusal with its Arabic message, the library in a bare `vm` context, no duplicate id, and the page loading that same library without multiplying by 3600 itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
