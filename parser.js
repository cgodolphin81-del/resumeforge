/* ResumeForge — CV/Resume Parsing Engine */

const CVParser = (() => {
  // Section header patterns
  const SECTION_PATTERNS = {
    summary: /^(professional\s+summary|summary|profile|objective|about\s+me|personal\s+statement|career\s+objective)/i,
    experience: /^(work\s+experience|experience|employment|employment\s+history|work\s+history|professional\s+experience|career\s+history|relevant\s+experience)/i,
    education: /^(education|academic|qualifications|academic\s+background|educational\s+background)/i,
    skills: /^(skills|technical\s+skills|core\s+competencies|competencies|key\s+skills|areas\s+of\s+expertise|proficiencies)/i,
    certifications: /^(certifications?|licenses?|certificates?|professional\s+certifications?|accreditations?)/i,
    languages: /^(languages?|language\s+skills|language\s+proficiency)/i,
    projects: /^(projects?|key\s+projects?|personal\s+projects?)/i,
    volunteer: /^(volunteer|volunteering|community\s+service)/i,
    interests: /^(interests?|hobbies|activities)/i,
    references: /^(references?)/i,
  };

  const EMAIL_RE = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/;
  const PHONE_RE = /(?:\+?\d{1,3}[\s\-.]?)?\(?\d{2,4}\)?[\s\-.]?\d{3,4}[\s\-.]?\d{3,4}/;
  const LINKEDIN_RE = /(?:linkedin\.com\/in\/[\w\-]+|linkedin:\s*[\w\-]+)/i;
  const DATE_RE = /(?:(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s*\.?\s*\d{4}|\d{1,2}\/\d{4}|\d{4})\s*(?:[-–—to]+\s*(?:(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\s*\.?\s*\d{4}|\d{1,2}\/\d{4}|\d{4}|[Pp]resent|[Cc]urrent|[Nn]ow))?/g;

  function extractEmail(text) {
    const m = text.match(EMAIL_RE);
    return m ? m[0] : '';
  }

  function extractPhone(text) {
    const m = text.match(PHONE_RE);
    return m ? m[0].trim() : '';
  }

  function extractLinkedIn(text) {
    const m = text.match(LINKEDIN_RE);
    return m ? m[0] : '';
  }

  function detectSectionType(line) {
    const cleaned = line.replace(/[:\-–—|#*_]/g, '').trim();
    for (const [type, re] of Object.entries(SECTION_PATTERNS)) {
      if (re.test(cleaned)) return type;
    }
    return null;
  }

  function isSectionHeader(line) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.length > 60) return false;
    if (/^[A-Z\s&\/\-–:]{3,}$/.test(trimmed)) return true; // ALL CAPS
    if (/^#{1,3}\s/.test(trimmed)) return true;
    if (detectSectionType(trimmed)) return true;
    return false;
  }

  function extractDates(text) {
    const matches = text.match(DATE_RE);
    return matches || [];
  }

  function isBullet(line) {
    return /^\s*[•●◦▪▸\-\*\+►→]\s/.test(line) || /^\s*\d+[.)]\s/.test(line);
  }

  function splitIntoSections(lines) {
    const sections = [];
    let current = { type: 'header', lines: [] };

    for (const line of lines) {
      if (isSectionHeader(line)) {
        if (current.lines.length) sections.push(current);
        const type = detectSectionType(line) || 'unknown';
        current = { type, title: line.trim(), lines: [] };
      } else {
        current.lines.push(line);
      }
    }
    if (current.lines.length) sections.push(current);
    return sections;
  }

  function parseExperienceBlock(lines) {
    const entries = [];
    let entry = null;

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      const dates = extractDates(trimmed);
      const hasDates = dates.length > 0;
      const isBulletLine = isBullet(trimmed);

      if (!isBulletLine && (hasDates || (!entry && trimmed.length < 80))) {
        if (entry) entries.push(entry);
        entry = { company: '', role: '', dates: dates.join(' '), bullets: [] };

        if (hasDates) {
          const withoutDate = trimmed.replace(DATE_RE, '').replace(/[|,\-–—]\s*$/, '').trim();
          const parts = withoutDate.split(/\s*[|,\-–—]\s*/);
          if (parts.length >= 2) {
            entry.role = parts[0].trim();
            entry.company = parts[1].trim();
          } else {
            entry.role = parts[0] || '';
          }
        } else {
          entry.role = trimmed;
        }
      } else if (entry) {
        if (isBulletLine) {
          entry.bullets.push(trimmed.replace(/^\s*[•●◦▪▸\-\*\+►→]\s*/, '').replace(/^\s*\d+[.)]\s*/, ''));
        } else if (!entry.company && trimmed.length < 60) {
          entry.company = trimmed;
        } else {
          entry.bullets.push(trimmed);
        }
      }
    }
    if (entry) entries.push(entry);
    return entries;
  }

  function parseEducationBlock(lines) {
    const entries = [];
    let entry = null;

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;

      const dates = extractDates(trimmed);
      const hasDates = dates.length > 0;
      const isBulletLine = isBullet(trimmed);

      if (!isBulletLine && !entry) {
        entry = { institution: trimmed.replace(DATE_RE, '').trim(), degree: '', dates: dates.join(' '), details: '' };
      } else if (!isBulletLine && entry && !entry.degree) {
        if (hasDates) {
          entry.degree = trimmed.replace(DATE_RE, '').trim();
          entry.dates = dates.join(' ');
        } else {
          entry.degree = trimmed;
        }
      } else if (entry && hasDates && !entry.dates) {
        entry.dates = dates.join(' ');
      } else if (entry && (isBulletLine || trimmed.length < 80)) {
        entry.details += (entry.details ? '\n' : '') + trimmed;
      } else {
        if (entry) entries.push(entry);
        entry = { institution: trimmed.replace(DATE_RE, '').trim(), degree: '', dates: dates.join(' '), details: '' };
      }
    }
    if (entry) entries.push(entry);
    return entries;
  }

  function parseSkills(lines) {
    const skills = [];
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      // Split by commas, pipes, bullets, semicolons
      const parts = trimmed
        .replace(/^\s*[•●◦▪▸\-\*\+►→]\s*/, '')
        .split(/[,;|•●◦▪]/)
        .map(s => s.trim())
        .filter(s => s && s.length < 50);
      skills.push(...parts);
    }
    return [...new Set(skills)];
  }

  function parseRawText(text) {
    const lines = text.split('\n');
    const result = {
      personalInfo: { name: '', email: '', phone: '', address: '', linkedin: '' },
      summary: '',
      experience: [],
      education: [],
      skills: [],
      certifications: [],
      languages: [],
    };

    // Extract contact info from full text
    result.personalInfo.email = extractEmail(text);
    result.personalInfo.phone = extractPhone(text);
    result.personalInfo.linkedin = extractLinkedIn(text);

    // Name is typically first non-empty line
    for (const line of lines) {
      const t = line.trim();
      if (t && !EMAIL_RE.test(t) && !PHONE_RE.test(t) && t.length < 50) {
        result.personalInfo.name = t;
        break;
      }
    }

    // Extract address heuristic (line with city/state/zip pattern)
    const addrRe = /\b[A-Z][a-z]+(?:\s[A-Z][a-z]+)*,\s*[A-Z]{2}\s*\d{5}/;
    const addrMatch = text.match(addrRe);
    if (addrMatch) result.personalInfo.address = addrMatch[0];

    const sections = splitIntoSections(lines);

    for (const sec of sections) {
      const content = sec.lines.filter(l => l.trim());
      switch (sec.type) {
        case 'summary':
          result.summary = content.join(' ').trim();
          break;
        case 'experience':
          result.experience = parseExperienceBlock(sec.lines);
          break;
        case 'education':
          result.education = parseEducationBlock(sec.lines);
          break;
        case 'skills':
          result.skills = parseSkills(sec.lines);
          break;
        case 'certifications':
          result.certifications = content.map(l => l.replace(/^\s*[•●◦▪▸\-\*\+►→]\s*/, '').trim());
          break;
        case 'languages':
          result.languages = content.map(l => l.replace(/^\s*[•●◦▪▸\-\*\+►→]\s*/, '').trim());
          break;
        case 'header':
          // If no sections found yet, might contain summary/address
          if (!result.summary && content.length > 2) {
            const nonContactLines = content.filter(l =>
              !EMAIL_RE.test(l) && !PHONE_RE.test(l) && !LINKEDIN_RE.test(l) &&
              l.trim() !== result.personalInfo.name && l.trim().length > 20
            );
            if (nonContactLines.length) {
              result.summary = nonContactLines.join(' ').trim();
            }
          }
          break;
      }
    }

    return result;
  }

  async function parseWithAI(text, apiKey) {
    const prompt = `Parse this CV/resume text into structured JSON. Return ONLY valid JSON with this structure:
{
  "personalInfo": {"name":"","email":"","phone":"","address":"","linkedin":""},
  "summary": "",
  "experience": [{"company":"","role":"","dates":"","bullets":["..."]}],
  "education": [{"institution":"","degree":"","dates":"","details":""}],
  "skills": ["..."],
  "certifications": ["..."],
  "languages": ["..."]
}

CV Text:
${text.substring(0, 8000)}`;

    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.1 }
      })
    });

    if (!res.ok) throw new Error(`Gemini API error: ${res.status}`);
    const data = await res.json();
    const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    // Extract JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Could not parse AI response');
    return JSON.parse(jsonMatch[0]);
  }

  return { parseRawText, parseWithAI };
})();

if (typeof module !== 'undefined') module.exports = CVParser;
