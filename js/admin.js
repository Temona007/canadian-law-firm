/**
 * Team portal — view and search intake submissions
 */
(function () {
  const listEl = document.getElementById('submissionsList');
  const emptyState = document.getElementById('emptyState');
  const countEl = document.getElementById('submissionCount');
  const searchInput = document.getElementById('searchInput');
  const modal = document.getElementById('detailModal');
  const modalBody = document.getElementById('modalBody');
  const modalTitle = document.getElementById('modalTitle');

  let allSubmissions = [];

  function renderList(filter = '') {
    const q = filter.toLowerCase().trim();
    const filtered = q
      ? allSubmissions.filter(s =>
          s.fullName?.toLowerCase().includes(q) ||
          s.email?.toLowerCase().includes(q) ||
          s.id?.toLowerCase().includes(q) ||
          s.program?.toLowerCase().includes(q)
        )
      : allSubmissions;

    countEl.textContent = `${allSubmissions.length} submission${allSubmissions.length !== 1 ? 's' : ''}`;

    if (filtered.length === 0) {
      listEl.innerHTML = '';
      emptyState.classList.remove('hidden');
      listEl.classList.add('hidden');
      return;
    }

    emptyState.classList.add('hidden');
    listEl.classList.remove('hidden');

    listEl.innerHTML = filtered.map((s, i) => `
      <div class="submission-card" data-id="${s.id}" style="animation-delay:${i * 0.05}s">
        <div>
          <div class="submission-name">${esc(s.fullName)}</div>
          <div class="submission-meta">${esc(s.email)} · ${esc(s.phone || '')}</div>
          <div class="submission-tags">
            <span class="tag tag-program">${esc(formatLabel(PROGRAM_LABELS, s.program))}</span>
            <span class="tag">${esc(s.nationality || '')}</span>
            ${s.languageTest === 'yes' ? '<span class="tag">Language test ✓</span>' : ''}
          </div>
        </div>
        <div>
          <div class="submission-date">${formatDate(s.submittedAt)}</div>
          <div class="submission-ref">${esc(s.id)}</div>
        </div>
      </div>
    `).join('');

    listEl.querySelectorAll('.submission-card').forEach(card => {
      card.addEventListener('click', () => openDetail(card.dataset.id));
    });
  }

  function openDetail(id) {
    const s = allSubmissions.find(x => x.id === id);
    if (!s) return;

    modalTitle.textContent = s.fullName;
    modalBody.innerHTML = buildDetailHTML(s);
    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modal.classList.add('hidden');
    document.body.style.overflow = '';
  }

  function buildDetailHTML(s) {
    const sections = [
      {
        title: 'Personal Information',
        fields: [
          ['Full Name', s.fullName],
          ['Email', s.email],
          ['Phone', s.phone],
          ['Date of Birth', s.dateOfBirth],
        ]
      },
      {
        title: 'Background',
        fields: [
          ['Citizenship', s.nationality],
          ['Country of Birth', s.countryOfBirth],
          ['Current Residence', s.currentCountry],
          ['Status in Canada', s.currentStatus || 'N/A'],
        ]
      },
      {
        title: 'Program & Education',
        fields: [
          ['Program', formatLabel(PROGRAM_LABELS, s.program)],
          ['Education', formatLabel(EDUCATION_LABELS, s.education)],
          ['Field of Study', s.fieldOfStudy],
        ]
      }
    ];

    if (s.program === 'study') {
      sections[2].fields.push(['Intended Program', s.intendedProgram], ['Start Date', s.intendedStart]);
    }
    if (s.program === 'family') {
      sections[2].fields.push(['Sponsor Relationship', s.sponsorRelation], ['Sponsor Status', s.sponsorStatus]);
    }
    if (s.program === 'express-entry') {
      sections.push({
        title: 'Work Experience',
        fields: [
          ['Years of Experience', s.workExperience],
          ['Occupation / NOC', s.nocCode],
        ]
      });
    }

    if (s.languageTest === 'yes') {
      sections.push({
        title: 'Language Test',
        fields: [
          ['Test Type', s.testType?.toUpperCase()],
          ['Listening', s.scoreListening],
          ['Reading', s.scoreReading],
          ['Writing', s.scoreWriting],
          ['Speaking', s.scoreSpeaking],
          ['Test Date', s.testDate],
        ]
      });
    } else if (s.languageTest === 'no') {
      sections.push({
        title: 'Language Test',
        fields: [['Status', 'No test taken yet']]
      });
    }

    if (s.additionalNotes) {
      sections.push({
        title: 'Additional Notes',
        fields: [['Notes', s.additionalNotes]]
      });
    }

    sections.push({
      title: 'Submission',
      fields: [
        ['Reference', s.id],
        ['Submitted', formatDate(s.submittedAt)],
      ]
    });

    return sections.map(sec => `
      <div class="detail-section">
        <h3>${sec.title}</h3>
        <div class="detail-grid">
          ${sec.fields.map(([label, val]) => `
            <div class="detail-item">
              <dt>${label}</dt>
              <dd>${esc(String(val || '—'))}</dd>
            </div>
          `).join('')}
        </div>
      </div>
    `).join('');
  }

  function esc(str) {
    const d = document.createElement('div');
    d.textContent = str;
    return d.innerHTML;
  }

  function load() {
    allSubmissions = getSubmissions();
    renderList(searchInput.value);
  }

  searchInput.addEventListener('input', () => renderList(searchInput.value));

  document.getElementById('btnSeedDemo').addEventListener('click', () => {
    seedDemoData();
    load();
  });

  document.getElementById('btnSeedEmpty').addEventListener('click', () => {
    seedDemoData();
    load();
  });

  document.getElementById('btnClear').addEventListener('click', () => {
    if (confirm('Clear all submissions? This cannot be undone.')) {
      clearSubmissions();
      load();
    }
  });

  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('modalCloseBtn').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeModal();
  });

  load();
})();
