'use strict';

// France metropolitan (2026 reference public grids for particuliers).
// Dimensions are evaluated orientation-independently by sorting [L, W, H] descending:
// s[0] = longest side, s[1] = middle side, s[2] = minimum thickness.
const CARRIERS = [
  {
    id: 'lettre-suivie',
    carrierKey: 'carrierLaPoste',
    serviceKey: 'serviceLettreSuivie',
    channel: 'home',
    badgeKey: 'badgeMailbox',
    maxWeightG: 2000,
    maxLengthCm: 60,
    maxThicknessCm: 3,
    maxSumCm: 100,
    softMinCm: [14, 9, 0],
    softMinKey: 'noteSmallEnvelope',
    tiers: [
      { maxG: 20, price: 2.02 },
      { maxG: 100, price: 3.60 },
      { maxG: 250, price: 5.74 },
      { maxG: 500, price: 7.91 },
      { maxG: 1000, price: 9.79 },
      { maxG: 2000, price: 11.64 }
    ]
  },
  {
    id: 'mondial-locker',
    carrierKey: 'carrierMondialRelay',
    serviceKey: 'serviceMondialLocker',
    channel: 'relay',
    badgeKey: 'badgeLocker',
    maxWeightG: 25000,
    lockerBoxCm: [64, 41, 38],
    maxSumCm: 150,
    tiers: [
      { maxG: 500, price: 4.15 },
      { maxG: 1000, price: 5.99 },
      { maxG: 3000, price: 7.99 },
      { maxG: 4000, price: 9.99 },
      { maxG: 10000, price: 15.99 },
      { maxG: 25000, price: 25.99 }
    ]
  },
  {
    id: 'mondial-relais',
    carrierKey: 'carrierMondialRelay',
    serviceKey: 'serviceMondialRelais',
    channel: 'relay',
    badgeKey: 'badgeRelay',
    maxWeightG: 25000,
    maxLengthCm: 120,
    maxSumCm: 150,
    tiers: [
      { maxG: 500, price: 4.15 },
      { maxG: 1000, price: 5.99 },
      { maxG: 3000, price: 7.99 },
      { maxG: 4000, price: 9.99 },
      { maxG: 10000, price: 15.99 },
      { maxG: 25000, price: 25.99 }
    ]
  },
  {
    id: 'colissimo-retrait',
    carrierKey: 'carrierColissimo',
    serviceKey: 'serviceColissimoRetrait',
    channel: 'relay',
    badgeKey: 'badgePickup',
    maxWeightG: 5000,
    maxLengthCm: 100,
    maxSumCm: 150,
    softMinCm: [22, 11, 1],
    softMinKey: 'noteSmallColissimo',
    tiers: [
      { maxG: 250, price: 4.79 },
      { maxG: 500, price: 6.89 },
      { maxG: 750, price: 8.59 },
      { maxG: 1000, price: 8.89 },
      { maxG: 2000, price: 10.49 },
      { maxG: 5000, price: 16.69 }
    ]
  },
  {
    id: 'mondial-domicile',
    carrierKey: 'carrierMondialRelay',
    serviceKey: 'serviceMondialDomicile',
    channel: 'home',
    badgeKey: 'badgeHome',
    maxWeightG: 25000,
    maxLengthCm: 120,
    maxSumCm: 150,
    tiers: [
      { maxG: 250, price: 4.99 },
      { maxG: 500, price: 7.49 },
      { maxG: 1000, price: 9.49 },
      { maxG: 2000, price: 10.99 },
      { maxG: 4000, price: 16.39 },
      { maxG: 10000, price: 24.99 },
      { maxG: 15000, price: 31.49 },
      { maxG: 25000, price: 42.99 }
    ]
  },
  {
    id: 'colissimo-domicile',
    carrierKey: 'carrierColissimo',
    serviceKey: 'serviceColissimoDomicile',
    channel: 'home',
    badgeKey: 'badgeHome',
    maxWeightG: 30000,
    maxLengthCm: 100,
    maxSumCm: 150,
    softMinCm: [22, 11, 1],
    softMinKey: 'noteSmallColissimo',
    tiers: [
      { maxG: 250, price: 5.49 },
      { maxG: 500, price: 7.59 },
      { maxG: 750, price: 9.29 },
      { maxG: 1000, price: 9.59 },
      { maxG: 2000, price: 11.19 },
      { maxG: 5000, price: 17.39 },
      { maxG: 10000, price: 25.29 },
      { maxG: 15000, price: 31.99 },
      { maxG: 30000, price: 39.59 }
    ]
  }
];

function round2(n) {
  return Math.round(n * 100) / 100;
}

function evaluateCarrier(carrier, weightG, sortedCm, sumCm) {
  const [longest, middle, thickness] = sortedCm;
  const reasons = [];

  if (weightG > carrier.maxWeightG) {
    reasons.push({ code: 'overWeight', actual: weightG, limit: carrier.maxWeightG });
  }
  if (carrier.maxThicknessCm !== undefined && thickness > carrier.maxThicknessCm) {
    reasons.push({ code: 'overThickness', actual: thickness, limit: carrier.maxThicknessCm });
  }
  if (carrier.maxLengthCm !== undefined && longest > carrier.maxLengthCm) {
    reasons.push({ code: 'overMaxSide', actual: longest, limit: carrier.maxLengthCm });
  }
  if (carrier.lockerBoxCm) {
    const [b0, b1, b2] = carrier.lockerBoxCm;
    if (longest > b0 || middle > b1 || thickness > b2) {
      reasons.push({ code: 'overLocker', actual: sortedCm, limit: carrier.lockerBoxCm });
    }
  }
  if (carrier.maxSumCm !== undefined && sumCm > carrier.maxSumCm) {
    reasons.push({ code: 'overSum', actual: sumCm, limit: carrier.maxSumCm });
  }

  let softNoteKey = null;
  if (carrier.softMinCm) {
    const [m0, m1, m2] = carrier.softMinCm;
    if (longest < m0 || middle < m1 || thickness < m2) {
      softNoteKey = carrier.softMinKey;
    }
  }

  const tier = carrier.tiers.find(t => weightG <= t.maxG) || null;
  const eligible = reasons.length === 0 && tier !== null;

  return {
    id: carrier.id,
    carrierKey: carrier.carrierKey,
    serviceKey: carrier.serviceKey,
    channel: carrier.channel,
    badgeKey: carrier.badgeKey,
    eligible,
    price: eligible ? tier.price : null,
    tierMaxG: tier ? tier.maxG : null,
    maxWeightG: carrier.maxWeightG,
    reasons,
    softNoteKey
  };
}

function evaluateShipping({ weightG, lengthCm, widthCm, heightCm, mode = 'all' }) {
  const nums = [weightG, lengthCm, widthCm, heightCm];
  if (nums.some(v => typeof v !== 'number' || !Number.isFinite(v) || v <= 0)) {
    return { valid: false, errorCode: 'invalidInput', options: [], best: null };
  }
  if (weightG > 100000 || lengthCm > 500 || widthCm > 500 || heightCm > 500) {
    return { valid: false, errorCode: 'outOfRange', options: [], best: null };
  }

  const sortedCm = [lengthCm, widthCm, heightCm].sort((a, b) => b - a).map(round2);
  const sumCm = round2(sortedCm[0] + sortedCm[1] + sortedCm[2]);
  const cleanWeightG = Math.round(weightG * 100) / 100;
  const activeMode = mode === 'relay' || mode === 'home' ? mode : 'all';

  const filtered = CARRIERS.filter(c => activeMode === 'all' || c.channel === activeMode);
  const evaluated = filtered.map(c => evaluateCarrier(c, cleanWeightG, sortedCm, sumCm));

  const eligible = evaluated.filter(r => r.eligible).sort((a, b) => a.price - b.price);
  const ineligible = evaluated.filter(r => !r.eligible);
  const best = eligible[0] || null;
  const runnerUp = eligible[1] || null;
  const colissimoDomicile = evaluated.find(r => r.id === 'colissimo-domicile' && r.eligible) || null;
  const compareTarget = colissimoDomicile && best && colissimoDomicile.id !== best.id ? colissimoDomicile : runnerUp;
  const savings = best && compareTarget ? round2(compareTarget.price - best.price) : 0;

  return {
    valid: true,
    mode: activeMode,
    weightG: cleanWeightG,
    sortedCm,
    sumCm,
    thicknessCm: sortedCm[2],
    longestCm: sortedCm[0],
    best,
    compareTarget,
    savings: savings > 0 ? savings : 0,
    eligible,
    ineligible,
    options: [...eligible, ...ineligible]
  };
}

if (typeof module !== 'undefined') {
  module.exports = { CARRIERS, evaluateShipping };
}
