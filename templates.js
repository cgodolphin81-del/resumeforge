/* ResumeForge — Resume Templates (HTML preview + PDF generation) */

const Templates = {
  /* ═══════════════════════════════════════════
     CLASSIC — Traditional single-column
     ═══════════════════════════════════════════ */
  classic: {
    name: 'Classic',
    renderPreview(data) {
      return `
        <div style="font-family:Georgia,'Times New Roman',serif;color:#1a1a1a;font-size:11px;line-height:1.55">
          <div style="text-align:center;margin-bottom:14px">
            <div style="font-size:22px;font-weight:bold;letter-spacing:1px;text-transform:uppercase">${esc(data.fullName)}</div>
            ${data.title ? `<div style="font-size:12px;color:#555;margin-top:2px">${esc(data.title)}</div>` : ''}
            <div style="font-size:9px;color:#666;margin-top:4px">
              ${[data.email, data.phone, data.location, data.website].filter(Boolean).map(esc).join(' &nbsp;|&nbsp; ')}
            </div>
          </div>
          ${data.summary ? section('Professional Summary', `<p style="margin:0;font-size:10.5px;color:#333">${esc(data.summary)}</p>`) : ''}
          ${data.experience.length ? section('Experience', data.experience.map(e => `
            <div style="margin-bottom:10px">
              <div style="display:flex;justify-content:space-between"><strong>${esc(e.jobTitle)}</strong><span style="font-size:9px;color:#666">${esc(e.startDate)}–${esc(e.endDate || 'Present')}</span></div>
              <div style="font-style:italic;color:#555;font-size:10px">${esc(e.company)}${e.location ? ', ' + esc(e.location) : ''}</div>
              ${e.description ? `<p style="margin:4px 0 0;font-size:10px;color:#444">${esc(e.description)}</p>` : ''}
            </div>
          `).join('')) : ''}
          ${data.education.length ? section('Education', data.education.map(e => `
            <div style="margin-bottom:8px">
              <div style="display:flex;justify-content:space-between"><strong>${esc(e.degree)}</strong><span style="font-size:9px;color:#666">${esc(e.startDate)}–${esc(e.endDate || 'Present')}</span></div>
              <div style="font-style:italic;color:#555;font-size:10px">${esc(e.school)}${e.location ? ', ' + esc(e.location) : ''}</div>
              ${e.gpa ? `<div style="font-size:9.5px;color:#555">GPA: ${esc(e.gpa)}</div>` : ''}
            </div>
          `).join('')) : ''}
          ${data.skills.length ? section('Skills', `<div style="font-size:10px;color:#333">${data.skills.map(esc).join(' &nbsp;• &nbsp;')}</div>`) : ''}
        </div>`;
    },
    renderPDF(doc, data) {
      const W = doc.internal.pageSize.getWidth();
      let y = 18;
      // Name
      doc.setFont('times', 'bold'); doc.setFontSize(20);
      doc.text(data.fullName || 'Your Name', W / 2, y, { align: 'center' }); y += 6;
      if (data.title) { doc.setFont('times', 'normal'); doc.setFontSize(11); doc.setTextColor(100); doc.text(data.title, W / 2, y, { align: 'center' }); y += 5; }
      doc.setFontSize(8.5); doc.setTextColor(120);
      const contact = [data.email, data.phone, data.location, data.website].filter(Boolean).join('  |  ');
      if (contact) { doc.text(contact, W / 2, y, { align: 'center' }); y += 4; }
      doc.setDrawColor(180); doc.line(15, y, W - 15, y); y += 6;
      doc.setTextColor(30);

      if (data.summary) { y = pdfSection(doc, 'PROFESSIONAL SUMMARY', y, W); y = pdfPara(doc, data.summary, 15, y, W - 30, 9.5); y += 4; }
      if (data.experience.length) {
        y = pdfSection(doc, 'EXPERIENCE', y, W);
        data.experience.forEach(e => {
          y = checkPage(doc, y, 25);
          doc.setFont('times', 'bold'); doc.setFontSize(10); doc.text(e.jobTitle || '', 15, y);
          doc.setFont('times', 'normal'); doc.setFontSize(8); doc.text(`${e.startDate || ''}–${e.endDate || 'Present'}`, W - 15, y, { align: 'right' }); y += 4;
          doc.setFont('times', 'italic'); doc.setFontSize(9); doc.setTextColor(90); doc.text(`${e.company || ''}${e.location ? ', ' + e.location : ''}`, 15, y); y += 4;
          doc.setTextColor(50); doc.setFont('times', 'normal');
          if (e.description) { y = pdfPara(doc, e.description, 15, y, W - 30, 9); }
          y += 3;
        });
      }
      if (data.education.length) {
        y = pdfSection(doc, 'EDUCATION', y, W);
        data.education.forEach(e => {
          y = checkPage(doc, y, 20);
          doc.setFont('times', 'bold'); doc.setFontSize(10); doc.text(e.degree || '', 15, y);
          doc.setFont('times', 'normal'); doc.setFontSize(8); doc.text(`${e.startDate || ''}–${e.endDate || 'Present'}`, W - 15, y, { align: 'right' }); y += 4;
          doc.setFont('times', 'italic'); doc.setFontSize(9); doc.setTextColor(90); doc.text(`${e.school || ''}${e.location ? ', ' + e.location : ''}`, 15, y); y += 4;
          doc.setTextColor(50); doc.setFont('times', 'normal');
          if (e.gpa) { doc.setFontSize(8.5); doc.text('GPA: ' + e.gpa, 15, y); y += 4; }
          y += 2;
        });
      }
      if (data.skills.length) {
        y = pdfSection(doc, 'SKILLS', y, W);
        doc.setFont('times', 'normal'); doc.setFontSize(9.5);
        y = pdfPara(doc, data.skills.join('  •  '), 15, y, W - 30, 9.5);
      }
    }
  },

  /* ═══════════════════════════════════════════
     MODERN — Two-column with colour accent
     ═══════════════════════════════════════════ */
  modern: {
    name: 'Modern',
    renderPreview(data) {
      const accent = '#1a56db';
      return `
        <div style="font-family:'Helvetica Neue',Arial,sans-serif;font-size:10.5px;color:#222;line-height:1.5;display:grid;grid-template-columns:200px 1fr;min-height:100%">
          <div style="background:${accent};color:#fff;padding:18px 14px">
            <div style="font-size:16px;font-weight:700;margin-bottom:2px">${esc(data.fullName)}</div>
            ${data.title ? `<div style="font-size:9.5px;opacity:.85;margin-bottom:12px">${esc(data.title)}</div>` : ''}
            <div style="font-size:8.5px;opacity:.9;line-height:1.7">
              ${data.email ? `<div>✉ ${esc(data.email)}</div>` : ''}
              ${data.phone ? `<div>☎ ${esc(data.phone)}</div>` : ''}
              ${data.location ? `<div>📍 ${esc(data.location)}</div>` : ''}
              ${data.website ? `<div>🌐 ${esc(data.website)}</div>` : ''}
            </div>
            ${data.skills.length ? `
              <div style="margin-top:14px;border-top:1px solid rgba(255,255,255,.3);padding-top:10px">
                <div style="font-size:9px;font-weight:700;text-transform:uppercase;letter-spacing:1px;margin-bottom:6px">Skills</div>
                ${data.skills.map(s => `<div style="background:rgba(255,255,255,.2);border-radius:3px;padding:2px 6px;margin-bottom:3px;font-size:8.5px">${esc(s)}</div>`).join('')}
              </div>` : ''}
          </div>
          <div style="padding:18px 16px">
            ${data.summary ? modernSection('About', `<p style="margin:0;font-size:10px;color:#444">${esc(data.summary)}</p>`, accent) : ''}
            ${data.experience.length ? modernSection('Experience', data.experience.map(e => `
              <div style="margin-bottom:10px">
                <div style="font-weight:700">${esc(e.jobTitle)}</div>
                <div style="font-size:9px;color:${accent};font-weight:600">${esc(e.company)}${e.location ? ' — ' + esc(e.location) : ''} <span style="color:#999;float:right">${esc(e.startDate)}–${esc(e.endDate || 'Present')}</span></div>
                ${e.description ? `<p style="margin:3px 0 0;font-size:9.5px;color:#555">${esc(e.description)}</p>` : ''}
              </div>
            `).join(''), accent) : ''}
            ${data.education.length ? modernSection('Education', data.education.map(e => `
              <div style="margin-bottom:8px">
                <div style="font-weight:700">${esc(e.degree)}</div>
                <div style="font-size:9px;color:${accent};font-weight:600">${esc(e.school)}${e.location ? ' — ' + esc(e.location) : ''} <span style="color:#999;float:right">${esc(e.startDate)}–${esc(e.endDate || 'Present')}</span></div>
                ${e.gpa ? `<div style="font-size:9px;color:#666">GPA: ${esc(e.gpa)}</div>` : ''}
              </div>
            `).join(''), accent) : ''}
          </div>
        </div>`;
    },
    renderPDF(doc, data) {
      const W = doc.internal.pageSize.getWidth();
      const H = doc.internal.pageSize.getHeight();
      const sideW = 65; const mainX = sideW + 8;
      // Sidebar bg
      doc.setFillColor(26, 86, 219); doc.rect(0, 0, sideW, H, 'F');
      // Name
      doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(14);
      let sy = 20;
      const nameLines = doc.splitTextToSize(data.fullName || 'Your Name', sideW - 12);
      doc.text(nameLines, 6, sy); sy += nameLines.length * 5 + 2;
      if (data.title) { doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.text(doc.splitTextToSize(data.title, sideW - 12), 6, sy); sy += 6; }
      sy += 4; doc.setFontSize(7.5);
      [data.email, data.phone, data.location, data.website].filter(Boolean).forEach(c => { doc.text(doc.splitTextToSize(c, sideW - 12), 6, sy); sy += 4; });
      if (data.skills.length) {
        sy += 6; doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.text('SKILLS', 6, sy); sy += 2;
        doc.setDrawColor(255, 255, 255); doc.setLineWidth(0.3); doc.line(6, sy, sideW - 6, sy); sy += 5;
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5);
        data.skills.forEach(s => { doc.text(s, 6, sy); sy += 4; });
      }
      // Main
      let y = 18; doc.setTextColor(30);
      const mw = W - mainX - 12;
      if (data.summary) { y = pdfSection(doc, 'ABOUT', y, W, mainX); y = pdfPara(doc, data.summary, mainX, y, mw, 9); y += 5; }
      if (data.experience.length) {
        y = pdfSection(doc, 'EXPERIENCE', y, W, mainX);
        data.experience.forEach(e => {
          y = checkPage(doc, y, 22);
          doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.text(e.jobTitle || '', mainX, y); y += 4;
          doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(26, 86, 219);
          doc.text(`${e.company || ''}${e.location ? ' — ' + e.location : ''}`, mainX, y);
          doc.setTextColor(140); doc.text(`${e.startDate || ''}–${e.endDate || 'Present'}`, W - 12, y, { align: 'right' }); y += 4;
          doc.setTextColor(60);
          if (e.description) { y = pdfPara(doc, e.description, mainX, y, mw, 8.5); }
          y += 3;
        });
      }
      if (data.education.length) {
        y = pdfSection(doc, 'EDUCATION', y, W, mainX);
        data.education.forEach(e => {
          y = checkPage(doc, y, 18);
          doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.text(e.degree || '', mainX, y); y += 4;
          doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(26, 86, 219);
          doc.text(`${e.school || ''}${e.location ? ' — ' + e.location : ''}`, mainX, y);
          doc.setTextColor(140); doc.text(`${e.startDate || ''}–${e.endDate || 'Present'}`, W - 12, y, { align: 'right' }); y += 4;
          doc.setTextColor(60);
          if (e.gpa) { doc.setFontSize(8); doc.text('GPA: ' + e.gpa, mainX, y); y += 4; }
          y += 2;
        });
      }
    }
  },

  /* ═══════════════════════════════════════════
     MINIMAL — Clean, lots of whitespace
     ═══════════════════════════════════════════ */
  minimal: {
    name: 'Minimal',
    renderPreview(data) {
      return `
        <div style="font-family:'Helvetica Neue',Arial,sans-serif;font-size:10.5px;color:#333;line-height:1.6;padding:6px">
          <div style="margin-bottom:16px">
            <div style="font-size:24px;font-weight:300;color:#111;letter-spacing:2px">${esc(data.fullName)}</div>
            ${data.title ? `<div style="font-size:11px;color:#888;font-weight:300;margin-top:2px">${esc(data.title)}</div>` : ''}
            <div style="font-size:8.5px;color:#aaa;margin-top:6px;letter-spacing:.5px">
              ${[data.email, data.phone, data.location, data.website].filter(Boolean).map(esc).join(' &nbsp;&nbsp;·&nbsp;&nbsp; ')}
            </div>
          </div>
          ${data.summary ? minSection('Profile', `<p style="margin:0;color:#555;font-size:10px">${esc(data.summary)}</p>`) : ''}
          ${data.experience.length ? minSection('Experience', data.experience.map(e => `
            <div style="margin-bottom:12px">
              <div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font-weight:600;font-size:10.5px">${esc(e.jobTitle)}</span><span style="font-size:8.5px;color:#aaa">${esc(e.startDate)}–${esc(e.endDate || 'Present')}</span></div>
              <div style="color:#888;font-size:9.5px">${esc(e.company)}${e.location ? ' · ' + esc(e.location) : ''}</div>
              ${e.description ? `<p style="margin:4px 0 0;font-size:9.5px;color:#666">${esc(e.description)}</p>` : ''}
            </div>
          `).join('')) : ''}
          ${data.education.length ? minSection('Education', data.education.map(e => `
            <div style="margin-bottom:8px">
              <div style="display:flex;justify-content:space-between;align-items:baseline"><span style="font-weight:600;font-size:10.5px">${esc(e.degree)}</span><span style="font-size:8.5px;color:#aaa">${esc(e.startDate)}–${esc(e.endDate || 'Present')}</span></div>
              <div style="color:#888;font-size:9.5px">${esc(e.school)}${e.location ? ' · ' + esc(e.location) : ''}</div>
            </div>
          `).join('')) : ''}
          ${data.skills.length ? minSection('Skills', `<div style="font-size:9.5px;color:#666">${data.skills.map(esc).join(' &nbsp;·&nbsp; ')}</div>`) : ''}
        </div>`;
    },
    renderPDF(doc, data) {
      const W = doc.internal.pageSize.getWidth();
      let y = 22;
      doc.setFont('helvetica', 'normal'); doc.setFontSize(22); doc.setTextColor(30);
      doc.text(data.fullName || 'Your Name', 20, y); y += 6;
      if (data.title) { doc.setFontSize(10); doc.setTextColor(140); doc.text(data.title, 20, y); y += 5; }
      doc.setFontSize(7.5); doc.setTextColor(170);
      const contact = [data.email, data.phone, data.location, data.website].filter(Boolean).join('    ·    ');
      if (contact) { doc.text(contact, 20, y); y += 4; }
      y += 6;

      const mw = W - 40;
      if (data.summary) { y = minPdfSection(doc, 'PROFILE', y, W); y = pdfPara(doc, data.summary, 20, y, mw, 9.5); y += 6; }
      if (data.experience.length) {
        y = minPdfSection(doc, 'EXPERIENCE', y, W);
        data.experience.forEach(e => {
          y = checkPage(doc, y, 22);
          doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(30); doc.text(e.jobTitle || '', 20, y);
          doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(170); doc.text(`${e.startDate || ''}–${e.endDate || 'Present'}`, W - 20, y, { align: 'right' }); y += 4;
          doc.setFontSize(8.5); doc.setTextColor(140); doc.text(`${e.company || ''}${e.location ? ' · ' + e.location : ''}`, 20, y); y += 4;
          doc.setTextColor(80);
          if (e.description) { y = pdfPara(doc, e.description, 20, y, mw, 8.5); }
          y += 4;
        });
      }
      if (data.education.length) {
        y = minPdfSection(doc, 'EDUCATION', y, W);
        data.education.forEach(e => {
          y = checkPage(doc, y, 18);
          doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(30); doc.text(e.degree || '', 20, y);
          doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(170); doc.text(`${e.startDate || ''}–${e.endDate || 'Present'}`, W - 20, y, { align: 'right' }); y += 4;
          doc.setFontSize(8.5); doc.setTextColor(140); doc.text(`${e.school || ''}${e.location ? ' · ' + e.location : ''}`, 20, y); y += 5;
        });
      }
      if (data.skills.length) {
        y = minPdfSection(doc, 'SKILLS', y, W);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(80);
        y = pdfPara(doc, data.skills.join('  ·  '), 20, y, mw, 9);
      }
    }
  }
};

/* ─── Helpers ─── */
function esc(s) { if (!s) return ''; const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }

function section(title, content) {
  return `<div style="margin-bottom:10px"><div style="font-size:10px;font-weight:bold;text-transform:uppercase;letter-spacing:1.5px;color:#1a56db;border-bottom:1.5px solid #1a56db;padding-bottom:3px;margin-bottom:6px">${title}</div>${content}</div>`;
}
function modernSection(title, content, accent) {
  return `<div style="margin-bottom:12px"><div style="font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:${accent};margin-bottom:5px;padding-bottom:3px;border-bottom:2px solid ${accent}">${title}</div>${content}</div>`;
}
function minSection(title, content) {
  return `<div style="margin-bottom:14px"><div style="font-size:9px;font-weight:400;text-transform:uppercase;letter-spacing:3px;color:#bbb;margin-bottom:6px">${title}</div>${content}</div>`;
}

/* PDF helpers */
function pdfSection(doc, title, y, W, x) {
  x = x || 15;
  y = checkPage(doc, y, 15);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(26, 86, 219);
  doc.text(title, x, y); y += 1.5;
  doc.setDrawColor(26, 86, 219); doc.setLineWidth(0.5); doc.line(x, y, W - 15, y); y += 5;
  doc.setTextColor(50); doc.setFont('helvetica', 'normal');
  return y;
}
function minPdfSection(doc, title, y, W) {
  y = checkPage(doc, y, 15);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(180);
  doc.text(title, 20, y);
  doc.setDrawColor(220); doc.setLineWidth(0.3); doc.line(20, y + 2, W - 20, y + 2); y += 7;
  doc.setTextColor(60);
  return y;
}
function pdfPara(doc, text, x, y, maxW, size) {
  doc.setFontSize(size || 9); doc.setFont('helvetica', 'normal');
  const lines = doc.splitTextToSize(text, maxW);
  lines.forEach(line => { y = checkPage(doc, y, 5); doc.text(line, x, y); y += size * 0.42 + 0.3; });
  return y;
}
function checkPage(doc, y, needed) {
  const H = doc.internal.pageSize.getHeight();
  if (y + needed > H - 15) { doc.addPage(); return 18; }
  return y;
}
