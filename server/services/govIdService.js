const crypto = require('crypto');

const CARD_SCHEMES = {
  PAHCHAN: {
    label: 'PAHCHAN Artisan Card',
    authority: 'Office of the Development Commissioner (Handicrafts), Ministry of Textiles',
    pattern: /^[A-Z0-9-]{6,24}$/i,
  },
  PEHCHAN: {
    label: 'PEHCHAN Artisan Identity Card',
    authority: 'Office of the Development Commissioner (Handicrafts), Ministry of Textiles',
    pattern: /^[A-Z0-9-]{6,24}$/i,
  },
  INDIA_HANDLOOM: {
    label: 'India Handloom / Weaver ID Card',
    authority: 'Development Commissioner for Handlooms, Ministry of Textiles',
    pattern: /^[A-Z0-9-]{6,24}$/i,
  },
  KVIC: {
    label: 'KVIC / Khadi Artisan Registration',
    authority: 'Khadi and Village Industries Commission (KVIC)',
    pattern: /^[A-Z0-9-]{5,24}$/i,
  },
  STATE_ARTISAN_CARD: {
    label: 'State Directorate Artisan Welfare Card',
    authority: 'State Directorate of Handicrafts & Cottage Industries',
    pattern: /^[A-Z0-9-]{5,24}$/i,
  },
  OTHER: {
    label: 'Other Government Craft Credential',
    authority: 'Applicable Government Authority',
    pattern: /^[A-Z0-9-]{4,28}$/i,
  },
};

function maskCardNumber(cardNumber = '') {
  const s = String(cardNumber || '').trim().toUpperCase();
  if (s.length <= 4) return s;
  return `${s.slice(0, 4)}${'•'.repeat(Math.max(3, s.length - 7))}${s.slice(-3)}`;
}

function hashCardNumber(cardNumber = '') {
  return crypto.createHash('sha256').update(String(cardNumber).trim().toUpperCase()).digest('hex');
}

function validateGovernmentCard({ cardScheme = 'PAHCHAN', cardNumber = '', issuingAuthority = '' }) {
  const scheme = CARD_SCHEMES[cardScheme] ? cardScheme : 'OTHER';
  const rule = CARD_SCHEMES[scheme];
  const clean = String(cardNumber || '').trim().toUpperCase();

  if (!clean) {
    return { valid: false, error: 'Existing government artisan card number is required.' };
  }
  if (!rule.pattern.test(clean)) {
    return { valid: false, error: `Invalid ${rule.label} format (expected 5-24 alphanumeric characters).` };
  }

  return {
    valid: true,
    cardScheme: scheme,
    cardNumberMasked: maskCardNumber(clean),
    cardNumberHash: hashCardNumber(clean),
    issuingAuthority: issuingAuthority?.trim() || rule.authority,
  };
}

module.exports = {
  CARD_SCHEMES,
  validateGovernmentCard,
  maskCardNumber,
  hashCardNumber,
};
