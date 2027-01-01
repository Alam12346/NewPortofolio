function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  return trimmed.length > 0 && !trimmed.startsWith('#');
}

const SOCIAL_ICONS = {
  linkedin:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93zM6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37z"/></svg>',
  github:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5c.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34c-.46-1.16-1.11-1.47-1.11-1.47c-.91-.62.07-.6.07-.6c1 .07 1.53 1.03 1.53 1.03c.87 1.52 2.34 1.07 2.91.83c.09-.65.35-1.09.63-1.34c-2.22-.25-4.55-1.11-4.55-4.92c0-1.11.38-2 1.03-2.71c-.1-.25-.45-1.29.1-2.64c0 0 .84-.27 2.75 1.02c.79-.22 1.65-.33 2.5-.33s1.71.11 2.5.33c1.91-1.29 2.75-1.02 2.75-1.02c.55 1.35.2 2.39.1 2.64c.65.71 1.03 1.6 1.03 2.71c0 3.82-2.34 4.66-4.57 4.91c.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2"/></svg>',
  instagram:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4zm9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8A1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5a5 5 0 0 1-5 5a5 5 0 0 1-5-5a5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3a3 3 0 0 0 3 3a3 3 0 0 0 3-3a3 3 0 0 0-3-3"/></svg>'
};

const SKILL_BADGES = {
  HTML: { abbr: 'H5', color: '#f97316' },
  CSS: { abbr: 'CS', color: '#38bdf8' },
  JavaScript: { abbr: 'JS', color: '#facc15' },
  ReactJS: { abbr: 'Re', color: '#22d3ee' },
  Bootstrap: { abbr: 'Bs', color: '#a855f7' },
  WordPress: { abbr: 'WP', color: '#60a5fa' },
  MySQL: { abbr: 'DB', color: '#2dd4bf' },
  'Android (Kotlin)': { abbr: 'Kt', color: '#4ade80' },
  Figma: { abbr: 'Fg', color: '#f472b6' },
  Java: { abbr: 'Jv', color: '#fb7185' }
};

function renderLinkButton(label, url, variant = 'primary', emptyNotice = 'Tautan belum tersedia.') {
  const valid = isValidUrl(url);
  if (valid) {
    return `<a class="modal-btn modal-btn--${variant}" href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`;
  }
  return `<a class="modal-btn modal-btn--${variant} is-disabled" href="#" aria-disabled="true" data-disabled-notice="${escapeHtml(emptyNotice)}">${escapeHtml(label)}</a>`;
}

function renderAboutSections(about = {}) {
  const name = escapeHtml(about.name || 'Syukur Sidiq Nur Alam');
  const heroImage = escapeHtml(about.heroImage || './assets/textures/about-hero.webp');
  const profilePhoto = escapeHtml(about.profilePhoto || './assets/textures/profile-photo.webp');
  const bio = escapeHtml(about.bio || '');
  const socials = Array.isArray(about.socials) ? about.socials : [];
  const skills = Array.isArray(about.skills) ? about.skills : [];
  const education = Array.isArray(about.education) ? about.education : [];

  const socialsHtml = socials
    .map((item) => {
      const key = String(item.platform || '').toLowerCase();
      const icon = SOCIAL_ICONS[key] || escapeHtml(key);
      const valid = isValidUrl(item.url);
      const label = key.charAt(0).toUpperCase() + key.slice(1);
      if (valid) {
        return `<a class="social-icon-btn" href="${escapeHtml(item.url)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}">${icon}</a>`;
      }
      return `<a class="social-icon-btn is-disabled" href="#" aria-disabled="true" aria-label="${escapeHtml(label)} (belum tersedia)" title="${escapeHtml(label)} belum diisi" data-disabled-notice="Tautan ${escapeHtml(label)} belum diisi.">${icon}</a>`;
    })
    .join('');

  const skillsHtml = skills
    .map((skill) => {
      const meta = SKILL_BADGES[skill] || { abbr: skill.slice(0, 2).toUpperCase(), color: '#38bdf8' };
      return `
        <div class="skill-card">
          <span class="skill-badge" style="--badge-color:${meta.color}">${escapeHtml(meta.abbr)}</span>
          <span class="skill-name">${escapeHtml(skill)}</span>
        </div>
      `;
    })
    .join('');

  const educationHtml = education
    .map(
      (edu) => `
        <article class="edu-item">
          <span class="edu-dot" aria-hidden="true"></span>
          <div class="edu-card">
            <div class="edu-period">${escapeHtml(edu.period)}</div>
            <h4 class="edu-institution">${escapeHtml(edu.institution)}</h4>
            <div class="edu-program">${escapeHtml(edu.program)}</div>
            <p class="edu-desc">${escapeHtml(edu.description)}</p>
          </div>
        </article>
      `
    )
    .join('');

  return `
    <section class="about-hero" style="background-image:url('${heroImage}')">
      <div class="about-hero-overlay">
        <p class="about-kicker">Interactive Developer Portfolio</p>
        <h1 class="about-title">${name}</h1>
        <div class="social-row">${socialsHtml}</div>
      </div>
    </section>

    <section class="modal-section">
      <h2 class="section-heading">ABOUT</h2>
      <div class="about-bio-grid">
        <img class="about-photo" src="${profilePhoto}" alt="${name}" loading="lazy" />
        <div class="about-bio-content">
          <p class="about-bio-text">${bio}</p>
          <div class="about-actions">
            ${renderLinkButton('Download Resume', about.resumeUrl, 'primary', 'File Resume PDF belum diunggah.')}
          </div>
        </div>
      </div>
    </section>

    <section class="modal-section">
      <h2 class="section-heading">What I Learned</h2>
      <div class="skills-grid">${skillsHtml}</div>
    </section>

    <section class="modal-section">
      <h2 class="section-heading">EDUCATION</h2>
      <div class="edu-timeline">${educationHtml}</div>
    </section>
  `;
}

function renderProjectsSection(projects = []) {
  if (!projects.length) {
    return '<p class="empty-state">Belum ada data proyek.</p>';
  }

  const cards = projects
    .map((proj) => {
      const tags = (proj.techStack || [])
        .map((tech) => `<span class="tech-tag">${escapeHtml(tech)}</span>`)
        .join('');
      const roleHtml = proj.role ? `<span class="card-role">${escapeHtml(proj.role)}</span>` : '';

      return `
        <article class="info-card">
          <div class="card-top-row">
            <span class="category-badge category-badge--cyan">${escapeHtml(proj.category || 'Project')}</span>
            ${roleHtml}
          </div>
          <h3 class="card-title">${escapeHtml(proj.title)}</h3>
          <p class="card-summary">${escapeHtml(proj.summary)}</p>
          <div class="tech-tags">${tags}</div>
          <div class="card-actions">
            ${renderLinkButton('Live Demo', proj.demoUrl, 'primary', 'Live Demo belum tersedia.')}
            ${renderLinkButton('Source Code', proj.repoUrl, 'secondary', 'Source Code belum tersedia.')}
          </div>
        </article>
      `;
    })
    .join('');

  return `<div class="cards-grid">${cards}</div>`;
}

function renderCertificatesSection(certificates = []) {
  if (!certificates.length) {
    return '<p class="empty-state">Belum ada data sertifikat.</p>';
  }

  const cards = certificates
    .map(
      (cert) => `
        <article class="info-card">
          <div class="card-top-row">
            <span class="category-badge category-badge--purple">${escapeHtml(cert.category || 'Sertifikat')}</span>
            <span class="card-year">${escapeHtml(cert.year)}</span>
          </div>
          <h3 class="card-title">${escapeHtml(cert.title)}</h3>
          <p class="card-issuer">${escapeHtml(cert.issuer)}</p>
          <div class="card-actions">
            ${renderLinkButton('Lihat Kredensial', cert.credentialUrl, 'primary', 'Tautan kredensial belum diisi.')}
          </div>
        </article>
      `
    )
    .join('');

  return `<div class="cards-grid">${cards}</div>`;
}

function renderLocationSection(location = {}) {
  const preview = escapeHtml(location.mapPreviewImage || './assets/textures/wall-map.webp');
  const domicile = escapeHtml(location.domicile || 'Bandung, Jawa Barat, Indonesia');
  const note = location.note ? `<p class="location-note">${escapeHtml(location.note)}</p>` : '';

  return `
    <div class="location-card">
      <div class="location-map-wrap">
        <img class="location-map-img" src="${preview}" alt="Peta wilayah ${domicile}" loading="lazy" />
        <span class="location-pin" aria-hidden="true">📍</span>
      </div>
      <div class="location-details">
        <span class="category-badge category-badge--gold">Wilayah Domisili</span>
        <h3 class="location-address">${domicile}</h3>
        ${note}
        <div class="card-actions">
          ${renderLinkButton('Buka di Google Maps', location.googleMapsUrl, 'primary', 'Tautan Google Maps belum diisi.')}
        </div>
      </div>
    </div>
  `;
}

/**
 * Renders responsive HTML glassmorphism overlays for ABOUT, PROJECTS, SERTIFIKAT, LOCATION, and QUICK_CV.
 */
export function createModalManager(appState, { onOpen, onClose, onNotify } = {}) {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) {
    return { open: () => {}, close: () => {} };
  }

  function close() {
    if (appState.activeModal === null) return;
    appState.activeModal = null;
    modalRoot.innerHTML = '';
    modalRoot.classList.remove('is-open');
    onClose?.();
  }

  function open(modalType) {
    const data = appState.data || {};
    let title = '';
    let accent = 'cyan';
    let closeLabel = 'Tutup';
    let bodyHtml = '';

    if (modalType === 'ABOUT') {
      title = 'ABOUT ME';
      accent = 'cyan';
      closeLabel = 'Kembali ke Kamar (Esc)';
      bodyHtml = renderAboutSections(data.about);
    } else if (modalType === 'PROJECTS') {
      title = 'PROJECTS';
      accent = 'cyan';
      bodyHtml = renderProjectsSection(data.projects);
    } else if (modalType === 'SERTIFIKAT') {
      title = 'SERTIFIKAT';
      accent = 'purple';
      bodyHtml = renderCertificatesSection(data.certificates);
    } else if (modalType === 'LOCATION') {
      title = data.location?.title || 'Domisili / Alamat';
      accent = 'gold';
      bodyHtml = renderLocationSection(data.location);
    } else if (modalType === 'QUICK_CV') {
      title = 'Mode CV Cepat';
      accent = 'cyan';
      bodyHtml = `
        ${renderAboutSections(data.about)}
        <section class="modal-section">
          <h2 class="section-heading">PROJECTS</h2>
          ${renderProjectsSection(data.projects)}
        </section>
        <section class="modal-section">
          <h2 class="section-heading">SERTIFIKAT</h2>
          ${renderCertificatesSection(data.certificates)}
        </section>
        <section class="modal-section">
          <h2 class="section-heading">DOMISILI</h2>
          ${renderLocationSection(data.location)}
        </section>
      `;
    } else {
      return;
    }

    appState.activeModal = modalType;
    appState.hasInteracted = true;

    modalRoot.innerHTML = `
      <div class="modal-backdrop" data-modal-backdrop>
        <section class="modal-panel modal-panel--${accent}" role="dialog" aria-modal="true" aria-labelledby="modal-heading">
          <header class="modal-header">
            <h2 id="modal-heading" class="modal-title">${escapeHtml(title)}</h2>
            <button type="button" class="modal-close-btn" data-modal-close>${escapeHtml(closeLabel)}</button>
          </header>
          <div class="modal-body">
            ${bodyHtml}
          </div>
        </section>
      </div>
    `;
    modalRoot.classList.add('is-open');

    const closeBtn = modalRoot.querySelector('[data-modal-close]');
    const backdrop = modalRoot.querySelector('[data-modal-backdrop]');

    closeBtn?.addEventListener('click', close);
    backdrop?.addEventListener('click', (event) => {
      if (event.target === backdrop) close();
    });

    // Guard "#" disabled links inside modal so page never jumps to top
    modalRoot.querySelectorAll('[data-disabled-notice]').forEach((el) => {
      el.addEventListener('click', (event) => {
        event.preventDefault();
        onNotify?.(el.getAttribute('data-disabled-notice') || 'Tautan belum tersedia.');
      });
    });

    closeBtn?.focus({ preventScroll: true });
    onOpen?.(modalType);
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape' && appState.activeModal !== null) {
      close();
    }
  }

  window.addEventListener('keydown', handleKeyDown);

  return {
    open,
    close,
    dispose: () => {
      window.removeEventListener('keydown', handleKeyDown);
    }
  };
}
