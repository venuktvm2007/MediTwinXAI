/**
 * MediTwinXAI - Clinical Report Text Parser & Educational XAI Engine
 *
 * Strictly educational and non-diagnostic:
 * - Never invents missing measurement values or reference ranges.
 * - Compares values ONLY against reference intervals printed on the report.
 * - Separates extracted Report Findings from AI-Generated Educational Explanations.
 * - Detects urgent/critical warning keywords without attempting emergency triage.
 */

const MARKER_KNOWLEDGE = {
  hemoglobin: {
    canonicalName: 'Hemoglobin (Hb)',
    aliases: ['hemoglobin', 'haemoglobin', 'hb', 'hgb'],
    role: 'Iron-containing protein inside red blood cells that carries oxygen from the lungs to tissues.',
    educationalNote:
      'Hemoglobin measurements are commonly included in a Complete Blood Count (CBC) to look at oxygen-carrying capacity. Hydration status, altitude, age, sex, and lab methodology can influence reference intervals.',
    questionHint: 'whether my hemoglobin level fits my individual baseline and age/sex reference interval',
  },
  wbc: {
    canonicalName: 'White Blood Cells (WBC)',
    aliases: ['white blood cells', 'white blood cell', 'wbc', 'leukocytes', 'leukocyte count'],
    role: 'Immune system cells that help defend the body against infections and inflammation.',
    educationalNote:
      'White blood cell counts reflect circulating immune cells at the time of the draw. Temporary shifts can happen around minor infections, stress, medications, or recent physical exertion.',
    questionHint: 'whether my white blood cell count is consistent with how I have been feeling recently',
  },
  rbc: {
    canonicalName: 'Red Blood Cell Count (RBC)',
    aliases: ['red blood cell count', 'red blood cells', 'rbc', 'erythrocytes'],
    role: 'Total concentration of red blood cells responsible for transporting oxygen.',
    educationalNote:
      'RBC count is usually reviewed alongside hemoglobin, hematocrit, and cell size indices (like MCV) rather than in isolation.',
    questionHint: 'how my red blood cell count compares with my hemoglobin and hematocrit values',
  },
  hematocrit: {
    canonicalName: 'Hematocrit (HCT)',
    aliases: ['hematocrit', 'haematocrit', 'hct', 'pcv'],
    role: 'Percentage of total blood volume made up of red blood cells.',
    educationalNote:
      'Hematocrit can shift slightly depending on fluid intake (hydration) as well as red blood cell volume.',
    questionHint: 'whether hydration or other CBC indices affect how to interpret my hematocrit',
  },
  platelets: {
    canonicalName: 'Platelets (PLT)',
    aliases: ['platelets', 'platelet count', 'plt', 'thrombocytes'],
    role: 'Small cell fragments that help blood clot normally after an injury.',
    educationalNote:
      'Platelet numbers vary across healthy individuals and different analyzers, so clinicians look at trends over time and clinical symptoms.',
    questionHint: 'if my platelet count falls comfortably within this laboratory’s expected range for me',
  },
  glucose: {
    canonicalName: 'Fasting Glucose',
    aliases: ['fasting glucose', 'glucose fasting', 'blood glucose', 'glucose', 'plasma glucose'],
    role: 'Amount of sugar (glucose) circulating in the blood at the time of testing.',
    educationalNote:
      'Glucose levels depend heavily on whether the sample was truly fasting, recent meals, stress, sleep, and timing. Reference intervals differ between fasting and non-fasting samples.',
    questionHint: 'whether this glucose reading reflects a fasting state and if an HbA1c test is relevant',
  },
  hba1c: {
    canonicalName: 'Hemoglobin A1c (HbA1c)',
    aliases: ['hba1c', 'hemoglobin a1c', 'a1c', 'glycated hemoglobin'],
    role: 'Reflects average blood sugar levels over roughly the past 2 to 3 months.',
    educationalNote:
      'HbA1c smooths out day-to-day glucose fluctuations, though certain red blood cell traits or anemia can affect accuracy.',
    questionHint: 'what target HbA1c range is considered appropriate for my health profile',
  },
  total_cholesterol: {
    canonicalName: 'Total Cholesterol',
    aliases: ['total cholesterol', 'cholesterol total', 'cholesterol'],
    role: 'Combined measure of cholesterol carried by different lipoproteins (LDL, HDL, and others).',
    educationalNote:
      'Total cholesterol is generally interpreted alongside its individual components (HDL, LDL, and triglycerides) rather than as a single standalone number.',
    questionHint: 'how my total cholesterol breaks down across HDL, LDL, and triglyceride fractions',
  },
  ldl: {
    canonicalName: 'LDL Cholesterol',
    aliases: ['ldl cholesterol', 'ldl-c', 'ldl', 'low density lipoprotein'],
    role: 'Low-density lipoprotein cholesterol, often discussed when reviewing cardiovascular risk factors.',
    educationalNote:
      'Clinicians interpret LDL values alongside overall health history, blood pressure, family history, and other lipid markers—target goals vary from person to person.',
    questionHint: 'what LDL target range makes sense given my broader cardiovascular history',
  },
  hdl: {
    canonicalName: 'HDL Cholesterol',
    aliases: ['hdl cholesterol', 'hdl-c', 'hdl', 'high density lipoprotein'],
    role: 'High-density lipoprotein cholesterol, which helps transport excess cholesterol back to the liver.',
    educationalNote:
      'Reference thresholds for HDL can differ by sex and laboratory guideline, and are evaluated as part of the complete lipid profile.',
    questionHint: 'how my HDL level fits into my overall lipid profile',
  },
  triglycerides: {
    canonicalName: 'Triglycerides',
    aliases: ['triglycerides', 'triglyceride', 'tg'],
    role: 'A type of lipid (fat) in the blood used for energy storage.',
    educationalNote:
      'Triglycerides can rise noticeably after recent meals or alcohol intake, so fasting status before the blood draw is important when reviewing the number.',
    questionHint: 'whether fasting timing or dietary factors could explain this triglyceride reading',
  },
  creatinine: {
    canonicalName: 'Creatinine',
    aliases: ['creatinine', 'serum creatinine', 'creat'],
    role: 'Waste product from normal muscle metabolism filtered by the kidneys.',
    educationalNote:
      'Creatinine reference intervals depend on muscle mass, age, sex, and hydration, and are often used with eGFR to estimate kidney filtration.',
    questionHint: 'how my creatinine looks in the context of my muscle mass, hydration, and eGFR',
  },
  bun: {
    canonicalName: 'Blood Urea Nitrogen (BUN)',
    aliases: ['bun', 'blood urea nitrogen', 'urea nitrogen', 'urea'],
    role: 'Nitrogen waste formed from protein breakdown and cleared by the kidneys.',
    educationalNote:
      'BUN can vary with hydration, dietary protein intake, and kidney clearance.',
    questionHint: 'whether my BUN level aligns with my creatinine and hydration status',
  },
  egfr: {
    canonicalName: 'eGFR',
    aliases: ['egfr', 'estimated gfr', 'glomerular filtration rate'],
    role: 'Calculated estimate of how efficiently the kidneys filter blood.',
    educationalNote:
      'eGFR is computed from creatinine along with age and standardized equations; single readings may fluctuate with hydration or acute illness.',
    questionHint: 'how my eGFR trend looks across visits',
  },
  sodium: {
    canonicalName: 'Sodium (Na)',
    aliases: ['sodium', 'na', 'serum sodium'],
    role: 'Essential electrolyte that helps regulate fluid balance, nerves, and muscles.',
    educationalNote:
      'Sodium levels are tightly regulated by the body and can be influenced by fluid status and medications.',
    questionHint: 'whether any medications or hydration habits relate to my sodium result',
  },
  potassium: {
    canonicalName: 'Potassium (K)',
    aliases: ['potassium', 'k', 'serum potassium'],
    role: 'Key electrolyte needed for normal nerve signaling, muscle function, and heart rhythm.',
    educationalNote:
      'Sample handling (such as hemolysis during the blood draw) can sometimes falsely elevate potassium, while true shifts warrant prompt clinical review.',
    questionHint: 'whether my potassium level is accurate or needs a repeat check',
  },
  tsh: {
    canonicalName: 'TSH (Thyroid Stimulating Hormone)',
    aliases: ['tsh', 'thyroid stimulating hormone', 'thyrotropin'],
    role: 'Pituitary hormone that signals the thyroid gland to regulate metabolism.',
    educationalNote:
      'TSH fluctuates gently throughout the day and is often paired with Free T4 when clinicians evaluate thyroid balance.',
    questionHint: 'whether my TSH falls within an appropriate range for my age and symptoms',
  },
  vitamin_d: {
    canonicalName: 'Vitamin D (25-OH)',
    aliases: ['vitamin d', 'vitamin d (25-oh)', '25-oh vitamin d', '25-hydroxyvitamin d', 'vit d'],
    role: 'Fat-soluble vitamin important for bone health, calcium absorption, and muscle function.',
    educationalNote:
      'Vitamin D ranges and sufficiency thresholds can vary between laboratories, geographic seasons, and clinical guidelines.',
    questionHint: 'what vitamin D range is recommended for me and whether dietary or sun factors matter',
  },
  alt: {
    canonicalName: 'ALT (Alanine Aminotransferase)',
    aliases: ['alt', 'sgpt', 'alanine aminotransferase'],
    role: 'Enzyme primarily found in liver cells, commonly included in metabolic liver panels.',
    educationalNote:
      'Mild fluctuations can occur with medications, supplements, or strenuous exercise; clinicians review ALT together with AST and overall health history.',
    questionHint: 'whether any medications, supplements, or recent exercise could affect my ALT result',
  },
  ast: {
    canonicalName: 'AST (Aspartate Aminotransferase)',
    aliases: ['ast', 'sgot', 'aspartate aminotransferase'],
    role: 'Enzyme found in the liver, heart, and skeletal muscles.',
    educationalNote:
      'Because AST is present in muscle tissue as well as liver cells, heavy workouts before a blood draw can sometimes influence it.',
    questionHint: 'how my AST compares with ALT and other liver panel markers',
  },
};

const URGENT_PATTERNS = [
  { regex: /\bcritical\s*(high|low|value|alert|flag)?\b/gi, label: 'Critical flag' },
  { regex: /\bpanic\s*(value|range|alert)?\b/gi, label: 'Panic value notice' },
  { regex: /\burgent\b/gi, label: 'Urgent notice' },
  { regex: /\bcall\s+(your\s+)?(doctor|physician|provider|clinician)\s+immediately\b/gi, label: 'Immediate physician contact notice' },
  { regex: /\bimmediate\s+(medical\s+)?attention\b/gi, label: 'Immediate medical attention notice' },
  { regex: /\blife[- ]threatening\b/gi, label: 'Life-threatening notice' },
  { regex: /\bstat\b/g, label: 'STAT priority flag' },
];

const NON_MEASUREMENT_PREFIXES = [
  'date',
  'report date',
  'collection date',
  'collected',
  'test date',
  'patient',
  'name',
  'dob',
  'age',
  'sex',
  'gender',
  'id',
  'mrn',
  'phone',
  'fax',
  'address',
  'physician',
  'doctor',
  'lab',
  'panel',
  'specimen',
  'notice',
  'comment',
  'note',
  'page',
];

export function detectUrgentFlags(text) {
  if (!text) return { hasUrgentWarning: false, matchedPhrases: [] };
  const matchedSet = new Set();
  for (const item of URGENT_PATTERNS) {
    const matches = text.match(item.regex);
    if (matches && matches.length > 0) {
      matchedSet.add(item.label);
    }
  }
  return {
    hasUrgentWarning: matchedSet.size > 0,
    matchedPhrases: Array.from(matchedSet),
  };
}

export function extractReportDate(text) {
  if (!text) return null;

  const labeledMatch = text.match(
    /(?:collection\s*date|report\s*date|test\s*date|collected|date)\s*[:\-]\s*([0-9]{4}-[0-9]{2}-[0-9]{2}|[0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{2,4}|[A-Za-z]{3,9}\s+[0-9]{1,2},?\s+[0-9]{4}|[0-9]{1,2}\s+[A-Za-z]{3,9}\s+[0-9]{4})/i
  );

  const rawDate = labeledMatch
    ? labeledMatch[1]
    : (text.match(/\b([0-9]{4}-[0-9]{2}-[0-9]{2})\b/) || [])[1];

  if (!rawDate) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
    return rawDate;
  }

  // Handle DD/MM/YYYY or MM/DD/YYYY safely in local calendar time
  const slashParts = rawDate.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
  if (slashParts) {
    let p1 = parseInt(slashParts[1], 10);
    let p2 = parseInt(slashParts[2], 10);
    let yr = parseInt(slashParts[3], 10);
    if (yr < 100) yr += 2000;
    if (yr >= 1990 && yr <= 2035) {
      let month = p1;
      let day = p2;
      if (p1 > 12 && p2 <= 12) {
        day = p1;
        month = p2;
      }
      if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
        return `${yr}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      }
    }
  }

  const parsed = new Date(rawDate);
  if (!Number.isNaN(parsed.getTime())) {
    const year = parsed.getFullYear();
    if (year >= 1990 && year <= 2035) {
      const month = String(parsed.getMonth() + 1).padStart(2, '0');
      const day = String(parsed.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
  }
  return null;
}

export function normalizeMarkerInfo(rawName) {
  const cleaned = rawName
    .toLowerCase()
    .replace(/[\(\)\[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Pass 1: Exact alias match
  for (const [key, info] of Object.entries(MARKER_KNOWLEDGE)) {
    if (info.aliases.includes(cleaned)) {
      return { canonicalKey: key, info };
    }
  }

  // Pass 2: Longest word-boundary alias match (ensures "ldl cholesterol" beats "cholesterol", "k" doesn't match "kinase")
  let bestMatch = null;
  let bestLen = 0;
  for (const [key, info] of Object.entries(MARKER_KNOWLEDGE)) {
    for (const alias of info.aliases) {
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const boundaryRegex = new RegExp(`(?:^|\\b)${escaped}(?:\\b|$)`, 'i');
      if (boundaryRegex.test(cleaned) && alias.length > bestLen) {
        bestMatch = { canonicalKey: key, info };
        bestLen = alias.length;
      }
    }
  }
  if (bestMatch) return bestMatch;

  const fallbackKey = cleaned.replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  return { canonicalKey: fallbackKey || 'unknown_marker', info: null };
}

function normalizeUnitKey(unit) {
  return (unit || '')
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace('µ', 'u')
    .replace('μ', 'u');
}

function parseReferenceRange(rangeSection) {
  if (!rangeSection) {
    return { refMin: null, refMax: null, refText: null };
  }

  const cleaned = rangeSection
    .replace(/^(ref(?:erence)?(?:\s*range|\s*interval)?\s*[:\-]?\s*)/i, '')
    .replace(/[\[\]()]/g, '')
    .trim();

  // Range: min - max (supports hyphen, en-dash, "to")
  const betweenMatch = cleaned.match(
    /(-?\d+(?:\.\d+)?)\s*(?:-|–|—|\bto\b)\s*(-?\d+(?:\.\d+)?)/i
  );
  if (betweenMatch) {
    const min = parseFloat(betweenMatch[1]);
    const max = parseFloat(betweenMatch[2]);
    if (!Number.isNaN(min) && !Number.isNaN(max) && max >= min) {
      return { refMin: min, refMax: max, refText: `${min} - ${max}` };
    }
  }

  // Upper-bounded: < 200 or <= 100
  const upperMatch = cleaned.match(/^(?:<=|<|up\s*to)\s*(-?\d+(?:\.\d+)?)/i);
  if (upperMatch) {
    const max = parseFloat(upperMatch[1]);
    if (!Number.isNaN(max)) {
      const symbol = cleaned.includes('<=') ? '<=' : '<';
      return { refMin: null, refMax: max, refText: `${symbol} ${max}` };
    }
  }

  // Lower-bounded: > 40 or >= 40
  const lowerMatch = cleaned.match(/^(?:>=|>)\s*(-?\d+(?:\.\d+)?)/i);
  if (lowerMatch) {
    const min = parseFloat(lowerMatch[1]);
    if (!Number.isNaN(min)) {
      const symbol = cleaned.includes('>=') ? '>=' : '>';
      return { refMin: min, refMax: null, refText: `${symbol} ${min}` };
    }
  }

  return { refMin: null, refMax: null, refText: null };
}

function evaluateRangeStatus(value, refMin, refMax) {
  if (refMin === null && refMax === null) {
    return { status: 'not_stated', statusLabel: 'Range Not Stated' };
  }
  if (refMin !== null && value < refMin) {
    return { status: 'below', statusLabel: 'Below Reference Range' };
  }
  if (refMax !== null && value > refMax) {
    return { status: 'above', statusLabel: 'Above Reference Range' };
  }
  return { status: 'within', statusLabel: 'Within Reference Range' };
}

function cleanUnitToken(rawUnit) {
  if (!rawUnit) return '';
  return rawUnit
    .replace(/\b(high|low|normal|critical|abnormal|flag|h|l)\b/gi, '')
    .trim();
}

export function parseMeasurements(text) {
  if (!text) return [];
  const lines = text.split(/\r?\n/);
  const measurements = [];
  const seenPerReport = new Set();

  for (let i = 0; i < lines.length; i += 1) {
    const rawLine = lines[i].trim();
    if (!rawLine || rawLine.length < 4) continue;

    // Skip obvious metadata/header lines
    const lowerLine = rawLine.toLowerCase();
    if (
      NON_MEASUREMENT_PREFIXES.some(
        (prefix) => lowerLine.startsWith(`${prefix}:`) || lowerLine.startsWith(`${prefix} -`)
      )
    ) {
      continue;
    }

    // Pattern 1: "Name: 14.6 g/dL (Ref: 13.5 - 17.5)" or "Name | 14.6 | g/dL | 13.5 - 17.5"
    // Pattern 2: "Name   14.6   g/dL   13.5 - 17.5"
    const normalizedLine = rawLine.replace(
      /(-?\d+(?:\.\d+)?)\s+(?:H|L|HIGH|LOW)(?=\s+[A-Za-z%µμ])/i,
      '$1'
    );

    const lineMatch = normalizedLine.match(
      /^([A-Za-z][A-Za-z0-9\s()\/,\-'.]{1,48}?)\s*(?::|\||\t|\s{2,}|\s+(?=-?\d+(?:\.\d+)?(?:\s|$|[A-Za-z%µμ\/(])))+\s*(-?\d+(?:\.\d+)?)(?![\-A-Za-z])\s*([A-Za-z%µμ\/\^\d\.\*x×\-]{0,18})?(?:\s*(?:\||\(|\bRef\b|\bReference\b|\[|\s{2,})?\s*(.*))?$/i
    );

    if (!lineMatch) continue;

    const rawName = lineMatch[1].replace(/[:|]+$/, '').trim();
    const numericVal = parseFloat(lineMatch[2]);
    if (!rawName || Number.isNaN(numericVal)) continue;

    // Skip lines that look like street addresses or years (e.g., "Page 1")
    if (/^(page|step|section|table|fig|figure)$/i.test(rawName)) continue;

    let unit = cleanUnitToken(lineMatch[3] || '');
    let trailing = (lineMatch[4] || '').trim();

    // If unit accidentally swallowed part of a trailing word like "Ref"
    if (/^ref/i.test(unit)) {
      trailing = `${unit} ${trailing}`.trim();
      unit = '';
    }

    const { refMin, refMax, refText } = parseReferenceRange(trailing);
    const { status, statusLabel } = evaluateRangeStatus(numericVal, refMin, refMax);
    const { canonicalKey, info } = normalizeMarkerInfo(rawName);

    const dedupeKey = `${canonicalKey}_${numericVal}_${unit}`;
    if (seenPerReport.has(dedupeKey)) continue;
    seenPerReport.add(dedupeKey);

    measurements.push({
      id: `m-${i}-${canonicalKey}`,
      canonicalKey,
      name: rawName,
      displayName: info ? info.canonicalName : rawName,
      value: numericVal,
      unit: unit || '',
      unitKey: normalizeUnitKey(unit),
      refMin,
      refMax,
      refText,
      status,
      statusLabel,
      role: info
        ? info.role
        : 'Measurement extracted directly from your uploaded report text.',
      educationalNote: info
        ? info.educationalNote
        : 'MediTwinXAI includes general educational descriptions for common lab markers only. Ask a qualified healthcare professional how this measurement relates to your report.',
      questionHint: info ? info.questionHint : `what ${rawName} measures in this report`,
      sourceLine: rawLine,
    });
  }

  return measurements;
}

export function buildEducationalAnalysis(rawText, options = {}) {
  const urgentCheck = detectUrgentFlags(rawText);
  const detectedDate = extractReportDate(rawText);
  const reportDate = options.reportDate || detectedDate || null;
  const measurements = parseMeasurements(rawText);

  const counts = {
    total: measurements.length,
    within: measurements.filter((m) => m.status === 'within').length,
    below: measurements.filter((m) => m.status === 'below').length,
    above: measurements.filter((m) => m.status === 'above').length,
    notStated: measurements.filter((m) => m.status === 'not_stated').length,
  };

  const outOfRange = measurements.filter(
    (m) => m.status === 'below' || m.status === 'above'
  );
  const missingRanges = measurements.filter((m) => m.status === 'not_stated');

  // Strictly factual findings extracted from the document
  const findingsBullets = [];
  if (counts.total === 0) {
    findingsBullets.push(
      'No structured numeric measurements were automatically detected from the current text.'
    );
  } else {
    findingsBullets.push(
      `Extracted ${counts.total} measurement${counts.total === 1 ? '' : 's'} from the report text.`
    );
    if (counts.within > 0) {
      findingsBullets.push(
        `${counts.within} result${counts.within === 1 ? ' falls' : 's fall'} within the reference range printed on this report.`
      );
    }
    if (outOfRange.length > 0) {
      const list = outOfRange
        .map(
          (m) =>
            `${m.name} (${m.value}${m.unit ? ` ${m.unit}` : ''}, ${m.status === 'above' ? 'above' : 'below'} stated range ${m.refText})`
        )
        .join('; ');
      findingsBullets.push(
        `${outOfRange.length} result${outOfRange.length === 1 ? ' falls' : 's fall'} outside the stated reference range: ${list}.`
      );
    }
    if (missingRanges.length > 0) {
      findingsBullets.push(
        `${missingRanges.length} measurement${missingRanges.length === 1 ? ' did' : 's did'} not include a reference range in the extracted text, so no range comparison was assumed.`
      );
    }
  }

  // Clearly separated AI-generated plain-language educational summary
  let aiSummaryParagraph = '';
  if (counts.total === 0) {
    aiSummaryParagraph =
      'MediTwinXAI could not identify formatted test lines (such as "Marker: value unit (Ref: min - max)"). You can edit the extracted text to clarify spacing or review the original document with a qualified healthcare professional.';
  } else if (outOfRange.length === 0 && missingRanges.length === 0) {
    aiSummaryParagraph =
      'Based solely on the reference intervals printed in this report, all extracted measurements sit within the stated bounds. Even when values appear within range, routine review with a healthcare professional helps place results in the context of symptoms, medications, and personal history.';
  } else if (outOfRange.length > 0) {
    const names = outOfRange.map((m) => m.displayName).join(', ');
    aiSummaryParagraph = `Compared against the reference intervals printed on this report, ${names} appear${outOfRange.length === 1 ? 's' : ''} outside the stated interval. A result outside a printed range is not a diagnosis on its own—factors such as fasting timing, hydration, recent illness, and lab-specific intervals can influence readings, so this may be worth discussing with a healthcare professional.`;
  } else {
    aiSummaryParagraph =
      'All results with printed reference intervals appear within those bounds, while one or more measurements did not display a reference interval in the extracted text. Sharing the complete original report with a healthcare professional can clarify which laboratory target range applies.';
  }

  // Tailored cautious discussion questions
  const questions = [];
  if (outOfRange.length > 0) {
    outOfRange.slice(0, 3).forEach((m) => {
      questions.push(
        `My ${m.displayName} (${m.value}${m.unit ? ` ${m.unit}` : ''}) was ${m.status === 'above' ? 'above' : 'below'} the report's printed range (${m.refText})—could we discuss ${m.questionHint}?`
      );
    });
  }
  if (missingRanges.length > 0) {
    questions.push(
      `What reference range applies to ${missingRanges[0].displayName} (${missingRanges[0].value}${missingRanges[0].unit ? ` ${missingRanges[0].unit}` : ''}) for my age and health profile?`
    );
  }
  if (questions.length === 0 && measurements.length > 0) {
    questions.push(
      'How do these results compare with my prior baseline, and when would you recommend a routine follow-up panel?'
    );
    questions.push(
      'Were there any preparation factors (such as fasting, hydration, or timing) that are useful to keep in mind for next time?'
    );
  }

  return {
    urgentCheck,
    detectedDate,
    reportDate,
    measurements,
    counts,
    reportFindings: {
      title: 'Report Findings (Extracted from Document)',
      bullets: findingsBullets,
    },
    aiExplanations: {
      title: 'AI-Generated Plain-Language Explanation (Educational)',
      summary: aiSummaryParagraph,
      varianceNote:
        'Important context: Laboratory reference ranges can vary between testing facilities, measurement methods, age groups, biological sex, and individual health history.',
      questions,
    },
  };
}
