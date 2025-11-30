// Test the improved NLP analysis
const testContract = `Service Agreement between Company A and Company B. 
Payment terms: Invoice due within 30 days. 
Either party may terminate with 60 days notice.
Confidential information must be protected for 2 years.
Liability is limited to amounts paid under this agreement.`;

console.log("Testing improved NLP analysis:");
console.log("Contract:", testContract);
console.log("\n--- Analysis Results ---");

// Simulate the improved analysis logic
const complianceRules = {
  termination: {
    pattern: /(termination|terminate|end|expire|expiry|notice)/i,
    required_elements: [
      { term: 'notice period', patterns: [/(\d+)\s*(day|week|month|year)s?\s*(notice|period)/i, /notice.*(\d+)\s*(day|week|month|year)/i] },
      { term: 'termination cause', patterns: [/cause/i, /breach/i, /default/i, /violation/i] },
      { term: 'termination procedure', patterns: [/written\s*notice/i, /procedure/i, /process/i, /method/i] }
    ],
    weight: 0.9
  },
  payment: {
    pattern: /(payment|pay|invoice|remuneration|compensation|fee|due)/i,
    required_elements: [
      { term: 'payment terms', patterns: [/payment.*terms/i, /invoice/i, /due/i] },
      { term: 'due date', patterns: [/due.*(\d+)\s*(day|week|month)/i, /within.*(\d+)\s*(day|week|month)/i] },
      { term: 'payment method', patterns: [/method/i, /wire/i, /check/i, /transfer/i] },
      { term: 'late fees', patterns: [/late.*fee/i, /penalty/i, /interest/i] }
    ],
    weight: 0.8
  },
  confidentiality: {
    pattern: /(confidential|non-disclosure|proprietary|secret|protect)/i,
    required_elements: [
      { term: 'confidential definition', patterns: [/confidential.*information/i, /proprietary/i, /trade.*secret/i] },
      { term: 'confidentiality duration', patterns: [/(\d+)\s*(year|month).*confidential/i, /confidential.*(\d+)\s*(year|month)/i, /protect.*(\d+)\s*(year|month)/i] },
      { term: 'confidentiality exceptions', patterns: [/exception/i, /public.*domain/i, /disclosure.*required/i] }
    ],
    weight: 0.7
  },
  liability: {
    pattern: /(liability|liable|responsible|damages|indemnif|limit)/i,
    required_elements: [
      { term: 'liability limitation', patterns: [/limit.*liability/i, /liability.*limit/i, /limited.*to/i] },
      { term: 'damages exclusion', patterns: [/exclus/i, /indirect.*damages/i, /consequential.*damages/i] },
      { term: 'mutual liability', patterns: [/mutual/i, /both.*parties/i] }
    ],
    weight: 0.85
  }
};

Object.entries(complianceRules).forEach(([area, rule]) => {
  console.log(`\n${area.toUpperCase()}:`);
  console.log(`  Pattern found: ${rule.pattern.test(testContract)}`);
  
  const elementsFound = [];
  rule.required_elements.forEach(element => {
    let found = false;
    for (const pattern of element.patterns) {
      if (pattern.test(testContract)) {
        found = true;
        break;
      }
    }
    if (found) {
      elementsFound.push(element.term);
    }
  });
  
  console.log(`  Elements found: ${elementsFound.join(', ') || 'None'}`);
  console.log(`  Coverage: ${Math.round((elementsFound.length / rule.required_elements.length) * 100)}%`);
});