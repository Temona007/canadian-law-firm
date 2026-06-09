/**
 * Multi-step intake form with conditional logic
 */
(function () {
  const TOTAL_STEPS = 6;
  let currentStep = 1;

  const form = document.getElementById('intakeForm');
  const steps = form.querySelectorAll('.step:not(.success-step)');
  const progressFill = document.getElementById('progressFill');
  const progressLabel = document.getElementById('progressLabel');
  const progressWrap = document.getElementById('progressWrap');
  const btnBack = document.getElementById('btnBack');
  const btnNext = document.getElementById('btnNext');
  const btnSubmit = document.getElementById('btnSubmit');
  const formNav = document.getElementById('formNav');
  const summaryPreview = document.getElementById('summaryPreview');

  populateCountrySelects();

  function getFormData() {
    const fd = new FormData(form);
    const data = {};
    fd.forEach((val, key) => {
      if (data[key] !== undefined) return;
      data[key] = val;
    });
    return data;
  }

  function getFieldValue(name) {
    const el = form.elements[name];
    if (!el) return '';
    if (el.type === 'radio') {
      const checked = form.querySelector(`input[name="${name}"]:checked`);
      return checked ? checked.value : '';
    }
    return el.value;
  }

  function updateConditionals() {
    const data = getFormData();
    document.querySelectorAll('.conditional-block').forEach(block => {
      const rule = block.dataset.showWhen;
      if (!rule) return;
      const [field, value] = rule.split(':');
      const current = data[field] || getFieldValue(field);
      block.classList.toggle('visible', current === value);
    });
  }

  form.addEventListener('change', updateConditionals);
  form.addEventListener('input', updateConditionals);

  function showStep(n) {
    steps.forEach(step => {
      const stepNum = parseInt(step.dataset.step, 10);
      step.classList.toggle('active', stepNum === n);
    });

    currentStep = n;
    const pct = (n / TOTAL_STEPS) * 100;
    progressFill.style.width = `${pct}%`;
    progressLabel.textContent = `Step ${n} of ${TOTAL_STEPS}`;

    btnBack.disabled = n === 1;
    btnNext.classList.toggle('hidden', n === TOTAL_STEPS);
    btnSubmit.classList.toggle('hidden', n !== TOTAL_STEPS);

    if (n === TOTAL_STEPS) buildSummary();
    updateConditionals();

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function clearErrors(stepEl) {
    stepEl.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
    stepEl.querySelectorAll('.field-error').forEach(el => el.remove());
  }

  function showError(input, message) {
    input.classList.add('error');
    const err = document.createElement('p');
    err.className = 'field-error';
    err.textContent = message;
    input.parentElement.appendChild(err);
  }

  function validateStep(n) {
    const stepEl = form.querySelector(`.step[data-step="${n}"]`);
    clearErrors(stepEl);
    let valid = true;

    const requiredFields = stepEl.querySelectorAll('[required]');
    requiredFields.forEach(field => {
      if (field.closest('.conditional-block:not(.visible)')) return;

      if (field.type === 'radio') {
        const group = form.querySelectorAll(`input[name="${field.name}"]`);
        const checked = [...group].some(r => r.checked);
        if (!checked) {
          valid = false;
          const container = field.closest('.choice-grid, .toggle-group, .field-group');
          if (container && !container.querySelector('.field-error')) {
            const err = document.createElement('p');
            err.className = 'field-error';
            err.textContent = 'Please make a selection';
            container.appendChild(err);
          }
        }
      } else if (field.type === 'checkbox') {
        if (!field.checked) {
          valid = false;
          showError(field, 'You must agree to continue');
        }
      } else if (!field.value.trim()) {
        valid = false;
        showError(field, 'This field is required');
      }
    });

    if (n === 1) {
      const email = form.elements.email;
      if (email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
        valid = false;
        showError(email, 'Please enter a valid email');
      }
    }

    return valid;
  }

  function buildSummary() {
    const d = getFormData();
    const items = [
      ['Name', d.fullName],
      ['Email', d.email],
      ['Program', formatLabel(PROGRAM_LABELS, d.program)],
      ['Citizenship', d.nationality],
      ['Education', formatLabel(EDUCATION_LABELS, d.education)],
    ];

    if (d.languageTest === 'yes') {
      items.push(['Language test', `${d.testType?.toUpperCase()} — L:${d.scoreListening || '—'} R:${d.scoreReading || '—'} W:${d.scoreWriting || '—'} S:${d.scoreSpeaking || '—'}`]);
    }

    summaryPreview.innerHTML = '<dl>' + items.map(([label, val]) =>
      `<dt>${label}</dt><dd>${val || '—'}</dd>`
    ).join('') + '</dl>';
  }

  btnNext.addEventListener('click', () => {
    if (!validateStep(currentStep)) return;
    updateConditionals();
    if (currentStep < TOTAL_STEPS) showStep(currentStep + 1);
  });

  btnBack.addEventListener('click', () => {
    if (currentStep > 1) showStep(currentStep - 1);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validateStep(TOTAL_STEPS)) return;

    btnSubmit.disabled = true;
    btnSubmit.textContent = 'Submitting…';

    setTimeout(() => {
      const data = getFormData();
      data.consent = form.elements.consent.checked;

      const submission = saveSubmission(data);
      const emails = EmailService.sendConfirmation(submission);

      steps.forEach(s => s.classList.remove('active'));
      const successStep = form.querySelector('.success-step');
      successStep.classList.add('active');

      progressWrap.classList.add('hidden');
      formNav.classList.add('hidden');

      document.getElementById('referenceId').textContent = submission.id;
      document.getElementById('successMessage').textContent =
        `Thank you, ${submission.fullName.split(' ')[0]}. We've received your intake form.`;

      document.getElementById('emailNotice').innerHTML =
        `<strong>Confirmation emails sent</strong><br>` +
        `A copy was sent to <strong>${submission.email}</strong> and our office at <strong>${OFFICE_EMAIL}</strong>.<br>` +
        `<span style="font-size:12px;color:var(--color-text-tertiary);">(Demo mode — emails are simulated and logged locally)</span>`;

      btnSubmit.disabled = false;
      btnSubmit.textContent = 'Submit intake';
    }, 800);
  });

  updateConditionals();
  showStep(1);
})();
