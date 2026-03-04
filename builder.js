/* ResumeForge — Builder Logic */
(function () {
  'use strict';

  /* ─── State ─── */
  let currentStep = 0;
  let currentTemplate = 'classic';
  const steps = ['personal', 'experience', 'education', 'skills', 'summary'];

  const state = {
    fullName: '', title: '', email: '', phone: '', location: '', website: '',
    summary: '',
    experience: [{ jobTitle: '', company: '', location: '', startDate: '', endDate: '', description: '' }],
    education: [{ degree: '', school: '', location: '', startDate: '', endDate: '', gpa: '' }],
    skills: []
  };

  /* ─── Init ─── */
  document.addEventListener('DOMContentLoaded', () => {
    renderSteps();
    renderFormSections();
    bindTemplateButtons();
    bindExportButton();
    showStep(0);
    updatePreview();
  });

  /* ─── Steps Navigation ─── */
  function renderSteps() {
    const bar = document.getElementById('steps-bar');
    const labels = ['Personal Info', 'Experience', 'Education', 'Skills', 'Summary'];
    bar.innerHTML = labels.map((l, i) => `<button data-step="${i}">${l}</button>`).join('');
    bar.querySelectorAll('button').forEach(b => b.addEventListener('click', () => showStep(+b.dataset.step)));
  }

  function showStep(i) {
    currentStep = i;
    document.querySelectorAll('.steps button').forEach((b, idx) => b.classList.toggle('active', idx === i));
    document.querySelectorAll('.form-section').forEach((s, idx) => s.classList.toggle('active', idx === i));
  }

  function nextStep() { if (currentStep < steps.length - 1) showStep(currentStep + 1); }
  function prevStep() { if (currentStep > 0) showStep(currentStep - 1); }

  /* ─── Form Rendering ─── */
  function renderFormSections() {
    const wrap = document.getElementById('form-sections');
    wrap.innerHTML = `
      ${formSection(0, 'Personal Information', `
        <div class="form-row">
          ${field('fullName', 'Full Name', 'text', 'John Doe')}
          ${field('title', 'Job Title', 'text', 'Senior Software Engineer')}
        </div>
        <div class="form-row">
          ${field('email', 'Email', 'email', 'john@example.com')}
          ${field('phone', 'Phone', 'tel', '+1 (555) 123-4567')}
        </div>
        <div class="form-row">
          ${field('location', 'Location', 'text', 'San Francisco, CA')}
          ${field('website', 'Website / LinkedIn', 'text', 'linkedin.com/in/johndoe')}
        </div>
      `)}
      ${formSection(1, 'Work Experience', `<div id="experience-entries"></div><button class="add-entry" onclick="ResumeBuilder.addExperience()">+ Add Experience</button>`)}
      ${formSection(2, 'Education', `<div id="education-entries"></div><button class="add-entry" onclick="ResumeBuilder.addEducation()">+ Add Education</button>`)}
      ${formSection(3, 'Skills', `
        <div class="form-group">
          <label>Add skills one at a time</label>
          <div class="skills-input-wrap">
            <input type="text" id="skill-input" placeholder="e.g. JavaScript" onkeydown="if(event.key==='Enter'){event.preventDefault();ResumeBuilder.addSkill()}">
            <button class="btn btn-primary btn-sm" onclick="ResumeBuilder.addSkill()">Add</button>
          </div>
          <div class="skills-tags" id="skills-tags"></div>
        </div>
      `)}
      ${formSection(4, 'Professional Summary', `
        <div class="form-group">
          <label>Write a compelling 2-3 sentence summary</label>
          <textarea id="summary-input" rows="5" placeholder="Results-driven software engineer with 8+ years of experience..." oninput="ResumeBuilder.updateField('summary',this.value)"></textarea>
        </div>
      `)}
    `;
    renderExperienceEntries();
    renderEducationEntries();
    renderSkillTags();
    // bind personal fields
    wrap.querySelectorAll('[data-field]').forEach(el => {
      el.addEventListener('input', () => { state[el.dataset.field] = el.value; updatePreview(); });
    });
  }

  function formSection(i, title, content) {
    return `<div class="form-section" data-step="${i}">
      <h2>${title}</h2>${content}
      <div class="form-nav">
        ${i > 0 ? `<button class="btn btn-outline" onclick="ResumeBuilder.prevStep()">← Back</button>` : '<span></span>'}
        ${i < 4 ? `<button class="btn btn-primary" onclick="ResumeBuilder.nextStep()">Next →</button>` : `<button class="btn btn-success btn-lg" onclick="ResumeBuilder.exportPDF()">📄 Download PDF</button>`}
      </div>
    </div>`;
  }

  function field(key, label, type, placeholder) {
    return `<div class="form-group"><label>${label}</label><input type="${type}" data-field="${key}" placeholder="${placeholder}"></div>`;
  }

  /* ─── Experience ─── */
  function renderExperienceEntries() {
    const c = document.getElementById('experience-entries');
    if (!c) return;
    c.innerHTML = state.experience.map((e, i) => `
      <div class="entry-card">
        ${state.experience.length > 1 ? `<button class="btn btn-danger btn-sm remove-entry" onclick="ResumeBuilder.removeExperience(${i})">✕</button>` : ''}
        <div class="form-row">
          <div class="form-group"><label>Job Title</label><input value="${esc(e.jobTitle)}" oninput="ResumeBuilder.updateExp(${i},'jobTitle',this.value)" placeholder="Software Engineer"></div>
          <div class="form-group"><label>Company</label><input value="${esc(e.company)}" oninput="ResumeBuilder.updateExp(${i},'company',this.value)" placeholder="Google"></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Location</label><input value="${esc(e.location)}" oninput="ResumeBuilder.updateExp(${i},'location',this.value)" placeholder="Mountain View, CA"></div>
          <div class="form-group"><label>Start Date</label><input value="${esc(e.startDate)}" oninput="ResumeBuilder.updateExp(${i},'startDate',this.value)" placeholder="Jan 2020"></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>End Date</label><input value="${esc(e.endDate)}" oninput="ResumeBuilder.updateExp(${i},'endDate',this.value)" placeholder="Present"></div>
          <div class="form-group"></div>
        </div>
        <div class="form-group"><label>Description</label><textarea oninput="ResumeBuilder.updateExp(${i},'description',this.value)" placeholder="Key achievements and responsibilities...">${esc(e.description)}</textarea></div>
      </div>
    `).join('');
  }

  function addExperience() { state.experience.push({ jobTitle: '', company: '', location: '', startDate: '', endDate: '', description: '' }); renderExperienceEntries(); }
  function removeExperience(i) { state.experience.splice(i, 1); renderExperienceEntries(); updatePreview(); }
  function updateExp(i, key, val) { state.experience[i][key] = val; updatePreview(); }

  /* ─── Education ─── */
  function renderEducationEntries() {
    const c = document.getElementById('education-entries');
    if (!c) return;
    c.innerHTML = state.education.map((e, i) => `
      <div class="entry-card">
        ${state.education.length > 1 ? `<button class="btn btn-danger btn-sm remove-entry" onclick="ResumeBuilder.removeEducation(${i})">✕</button>` : ''}
        <div class="form-row">
          <div class="form-group"><label>Degree</label><input value="${esc(e.degree)}" oninput="ResumeBuilder.updateEdu(${i},'degree',this.value)" placeholder="B.S. Computer Science"></div>
          <div class="form-group"><label>School</label><input value="${esc(e.school)}" oninput="ResumeBuilder.updateEdu(${i},'school',this.value)" placeholder="Stanford University"></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Location</label><input value="${esc(e.location)}" oninput="ResumeBuilder.updateEdu(${i},'location',this.value)" placeholder="Stanford, CA"></div>
          <div class="form-group"><label>GPA</label><input value="${esc(e.gpa)}" oninput="ResumeBuilder.updateEdu(${i},'gpa',this.value)" placeholder="3.8/4.0"></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Start Date</label><input value="${esc(e.startDate)}" oninput="ResumeBuilder.updateEdu(${i},'startDate',this.value)" placeholder="Sep 2016"></div>
          <div class="form-group"><label>End Date</label><input value="${esc(e.endDate)}" oninput="ResumeBuilder.updateEdu(${i},'endDate',this.value)" placeholder="Jun 2020"></div>
        </div>
      </div>
    `).join('');
  }

  function addEducation() { state.education.push({ degree: '', school: '', location: '', startDate: '', endDate: '', gpa: '' }); renderEducationEntries(); }
  function removeEducation(i) { state.education.splice(i, 1); renderEducationEntries(); updatePreview(); }
  function updateEdu(i, key, val) { state.education[i][key] = val; updatePreview(); }

  /* ─── Skills ─── */
  function addSkill() {
    const inp = document.getElementById('skill-input');
    const val = inp.value.trim();
    if (val && !state.skills.includes(val)) { state.skills.push(val); inp.value = ''; renderSkillTags(); updatePreview(); }
  }
  function removeSkill(i) { state.skills.splice(i, 1); renderSkillTags(); updatePreview(); }
  function renderSkillTags() {
    const c = document.getElementById('skills-tags');
    if (!c) return;
    c.innerHTML = state.skills.map((s, i) => `<span class="skill-tag">${esc(s)}<button onclick="ResumeBuilder.removeSkill(${i})">×</button></span>`).join('');
  }

  /* ─── Field update ─── */
  function updateField(key, val) { state[key] = val; updatePreview(); }

  /* ─── Preview ─── */
  function updatePreview() {
    const el = document.getElementById('resume-preview');
    if (!el) return;
    const tpl = Templates[currentTemplate];
    el.innerHTML = tpl.renderPreview(state);
  }

  function bindTemplateButtons() {
    document.querySelectorAll('.template-select button').forEach(b => {
      b.addEventListener('click', () => {
        currentTemplate = b.dataset.template;
        document.querySelectorAll('.template-select button').forEach(x => x.classList.toggle('active', x === b));
        updatePreview();
      });
    });
  }

  /* ─── PDF Export ─── */
  function bindExportButton() {
    const btn = document.getElementById('export-pdf');
    if (btn) btn.addEventListener('click', exportPDF);
  }

  function exportPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    Templates[currentTemplate].renderPDF(doc, state);
    const name = (state.fullName || 'resume').replace(/\s+/g, '_');
    doc.save(`${name}_resume.pdf`);
  }

  /* ─── Escape helper ─── */
  function esc(s) { return (s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  /* ─── Public API ─── */
  window.ResumeBuilder = {
    nextStep, prevStep, addExperience, removeExperience, updateExp,
    addEducation, removeEducation, updateEdu, addSkill, removeSkill,
    updateField, exportPDF
  };
})();
