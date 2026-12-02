const contentError = document.getElementById('content-error');

function cloneTemplate(id) {
  const template = document.getElementById(id);
  if (!template?.content.firstElementChild) {
    throw new Error(`Missing or empty template: ${id}`);
  }
  return template.content.firstElementChild.cloneNode(true);
}

function fillFields(element, fields) {
  for (const [name, value] of Object.entries(fields)) {
    const target = element.querySelector(`[data-field="${name}"]`);
    if (target) target.textContent = value;
  }
}

function renderLanguages(languages) {
  const dropdown = document.getElementById('langDropdown');
  for (const language of languages) {
    const option = document.createElement('div');
    option.className = 'lang-option';
    option.dataset.lang = language.code;

    const info = document.createElement('div');
    info.className = 'lang-opt-info';
    const nativeName = document.createElement('span');
    nativeName.className = 'lang-native';
    nativeName.textContent = language.nativeName;
    info.append(nativeName);

    if (language.code !== 'en') {
      const englishName = document.createElement('span');
      englishName.className = 'lang-en-name';
      englishName.textContent = language.englishName;
      info.append(englishName);
    }

    const check = document.createElement('span');
    check.className = 'lang-check';
    check.textContent = '✓';
    option.append(info, check);
    dropdown.append(option);
  }
}

function renderProfile(profile) {
  const fullName = `${profile.givenName} ${profile.familyName}`;
  document.getElementById('profile-given-name').textContent = profile.givenName;
  document.getElementById('profile-family-name').textContent = profile.familyName;
  document.getElementById('profile-primary-stack').textContent = profile.primaryStack.join(' · ');
  document.getElementById('footer-name').textContent = fullName;
  document.getElementById('contact-email').href = `mailto:${profile.email}`;
  document.getElementById('contact-email').textContent = profile.email;
  document.getElementById('footer-year').textContent = new Date().getFullYear();

  const links = document.getElementById('profile-links');
  for (const link of profile.profiles) {
    const anchor = cloneTemplate('profile-link-template');
    anchor.href = link.url;
    fillFields(anchor, { name: link.name });
    links.append(anchor);
  }
}

function calculateExperience(startDate) {
  const [year, month, day = 1] = startDate.split('-').map(Number);
  const start = new Date(year, month - 1, day);
  const now = new Date();
  let years = now.getFullYear() - start.getFullYear();
  if (
    now.getMonth() < start.getMonth() ||
    (now.getMonth() === start.getMonth() && now.getDate() < start.getDate())
  ) {
    years -= 1;
  }
  return `${years}+`;
}

function renderStatistics(statistics, startDate) {
  const container = document.getElementById('statistics-list');
  for (const statistic of statistics) {
    const element = cloneTemplate('stat-template');
    const value = statistic.type === 'experience'
      ? calculateExperience(startDate)
      : statistic.value;
    fillFields(element, { value });
    element.querySelector('[data-i18n]').dataset.i18n = statistic.labelKey;
    container.append(element);
  }
}

function renderSkills(skills) {
  const container = document.getElementById('skills-grid');
  for (const skill of skills) {
    const element = cloneTemplate('skill-template');
    fillFields(element, skill);
    element.style.setProperty('--level', `${Math.min(100, Math.max(0, skill.level))}%`);
    container.append(element);
  }
}

function renderProjects(projects) {
  const container = document.getElementById('projects-grid');
  projects.forEach((project, index) => {
    const element = cloneTemplate('project-template');
    fillFields(element, {
      number: String(index + 1).padStart(2, '0'),
      name: project.name,
    });

    element.querySelector('.project-desc').dataset.i18n = project.descriptionKey;
    const tags = element.querySelector('[data-slot="tags"]');
    for (const label of project.tags) {
      const tag = document.createElement('span');
      tag.className = 'tag';
      tag.textContent = label;
      tags.append(tag);
    }

    const links = element.querySelector('[data-slot="links"]');
    for (const link of project.links) {
      const anchor = document.createElement('a');
      anchor.className = 'project-link';
      anchor.href = link.url;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.dataset.i18n = link.labelKey;
      links.append(anchor);
    }
    container.append(element);
  });
}

function renderCaseStudies(caseStudies) {
  const container = document.getElementById('case-studies');
  for (const caseStudy of caseStudies) {
    const element = cloneTemplate('case-study-template');
    fillFields(element, caseStudy);
    element.dataset.cs = caseStudy.number;

    const tags = element.querySelector('[data-slot="tags"]');
    for (const label of caseStudy.tags) {
      const tag = document.createElement('span');
      tag.className = 'cs-tag';
      tag.textContent = label;
      tags.append(tag);
    }

    const pills = element.querySelector('[data-slot="pills"]');
    for (const item of caseStudy.pills || []) {
      const pill = document.createElement('span');
      pill.className = item.negative ? 'cs-pill negative' : 'cs-pill';
      pill.textContent = item.text;
      pills.append(pill);
    }

    if (!pills.childElementCount) pills.remove();

    const metrics = element.querySelector('[data-slot="metrics"]');
    for (const metric of caseStudy.metrics || []) {
      const metricElement = document.createElement('div');
      metricElement.className = 'cs-metric';
      const label = document.createElement('div');
      label.className = 'cs-metric-label';
      label.textContent = metric.label;
      const values = document.createElement('div');
      values.className = 'cs-before-after';
      for (const [className, text] of [
        ['cs-before', metric.before],
        ['cs-arrow', '→'],
        ['cs-after', metric.after],
        ['cs-delta', metric.delta],
      ]) {
        const value = document.createElement('span');
        value.className = className;
        value.textContent = text;
        values.append(value);
      }
      metricElement.append(label, values);
      metrics.append(metricElement);
    }

    if (!metrics.childElementCount) metrics.remove();

    const findings = element.querySelector('[data-slot="findings"]');
    for (const finding of caseStudy.findings) {
      const item = document.createElement('div');
      item.className = 'cs-finding';
      const title = document.createElement('div');
      title.className = 'cs-finding-title';
      title.textContent = finding.title;
      const description = document.createElement('div');
      description.className = 'cs-finding-text';
      description.textContent = finding.description;
      item.append(title, description);
      findings.append(item);
    }

    const phases = element.querySelector('[data-slot="phases"]');
    for (const phase of caseStudy.phases) {
      const item = document.createElement('div');
      item.className = 'cs-step';
      const label = document.createElement('div');
      label.className = 'cs-step-tag';
      label.textContent = phase.label;
      const title = document.createElement('div');
      title.className = 'cs-step-title';
      title.textContent = phase.title;
      const description = document.createElement('div');
      description.className = 'cs-step-desc';
      description.textContent = phase.description;
      item.append(label, title, description);
      phases.append(item);
    }

    container.append(element);
  }
}

function applyLanguage(languageCode, portfolio, animate = true) {
  const translations = portfolio.translations[languageCode] || portfolio.translations.en;
  const overlay = document.getElementById('page-transition');
  if (animate) overlay.classList.add('active');

  const update = () => {
    document.querySelectorAll('[data-i18n]').forEach(element => {
      const key = element.dataset.i18n;
      const value = translations[key] ?? portfolio.translations.en[key];
      if (key && value !== undefined) element.innerHTML = value;
    });

    const contact = document.getElementById('contact');
    contact.dataset.bgWord = translations['contact.bgWord'] || '';
    document.documentElement.lang = languageCode;
    document.body.classList.toggle('lang-hi', languageCode === 'hi');

    document.querySelectorAll('.lang-option').forEach(option => {
      option.classList.toggle('active', option.dataset.lang === languageCode);
    });
    const selectedLanguage = portfolio.languages.find(item => item.code === languageCode);
    document.getElementById('langCurrentLabel').textContent =
      selectedLanguage?.nativeName || portfolio.languages[0].nativeName;

    if (animate) overlay.classList.remove('active');
  };

  if (animate) window.setTimeout(update, 300);
  else update();
}

function initializeInteractions(portfolio) {
  const switcher = document.getElementById('langSwitcher');
  const trigger = document.getElementById('langTrigger');
  const dropdown = document.getElementById('langDropdown');

  trigger.setAttribute('aria-expanded', 'false');
  trigger.addEventListener('click', event => {
    event.stopPropagation();
    switcher.classList.toggle('open');
    trigger.setAttribute('aria-expanded', String(switcher.classList.contains('open')));
  });
  document.addEventListener('click', () => {
    switcher.classList.remove('open');
    trigger.setAttribute('aria-expanded', 'false');
  });
  dropdown.addEventListener('click', event => event.stopPropagation());
  dropdown.querySelectorAll('.lang-option').forEach(option => {
    option.addEventListener('click', () => {
      applyLanguage(option.dataset.lang, portfolio);
      switcher.classList.remove('open');
      trigger.setAttribute('aria-expanded', 'false');
    });
  });

  const cursor = document.getElementById('cursor');
  const ring = document.getElementById('cursor-ring');
  let mouseX = 0;
  let mouseY = 0;
  let ringX = 0;
  let ringY = 0;
  document.addEventListener('mousemove', event => {
    mouseX = event.clientX;
    mouseY = event.clientY;
  });
  (function animateCursor() {
    cursor.style.left = `${mouseX}px`;
    cursor.style.top = `${mouseY}px`;
    ringX += (mouseX - ringX) * 0.12;
    ringY += (mouseY - ringY) * 0.12;
    ring.style.left = `${ringX}px`;
    ring.style.top = `${ringY}px`;
    requestAnimationFrame(animateCursor);
  })();
  document.querySelectorAll('a, button, .skill-card, .project-card').forEach(element => {
    element.addEventListener('mouseenter', () => {
      cursor.style.transform = 'translate(-50%,-50%) scale(2.5)';
      cursor.style.opacity = '0.5';
      ring.style.transform = 'translate(-50%,-50%) scale(1.5)';
    });
    element.addEventListener('mouseleave', () => {
      cursor.style.transform = 'translate(-50%,-50%) scale(1)';
      cursor.style.opacity = '1';
      ring.style.transform = 'translate(-50%,-50%) scale(1)';
    });
  });

  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));

  document.querySelectorAll('.skills-grid .skill-card, .projects-grid .project-card')
    .forEach((element, index) => {
      element.style.transitionDelay = `${index * 0.1}s`;
    });

  document.querySelectorAll('.cs-item').forEach(item => {
    const header = item.querySelector('.cs-item-header');
    const panel = item.querySelector('.cs-panel');
    header.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.cs-item').forEach(otherItem => {
        otherItem.classList.remove('open');
        otherItem.querySelector('.cs-panel').style.maxHeight = '0';
      });
      if (!isOpen) {
        item.classList.add('open');
        panel.style.maxHeight = `${panel.scrollHeight}px`;
      }
    });
  });
}

async function initializePortfolio() {
  try {
    const response = await fetch('./portfolio.json');
    if (!response.ok) throw new Error(`portfolio.json returned ${response.status}`);
    const portfolio = await response.json();
    if (!portfolio.translations?.en || !Array.isArray(portfolio.skills)) {
      throw new Error('portfolio.json is missing required content');
    }

    document.title = portfolio.site.title;
    document.getElementById('site-description').content = portfolio.site.description;
    renderProfile(portfolio.profile);
    renderLanguages(portfolio.languages);
    renderStatistics(portfolio.statistics, portfolio.profile.experienceStartDate);
    renderSkills(portfolio.skills);
    renderProjects(portfolio.projects);
    renderCaseStudies(portfolio.caseStudies);
    applyLanguage('en', portfolio, false);
    initializeInteractions(portfolio);
  } catch (error) {
    console.error('Unable to load portfolio content.', error);
    contentError.textContent = 'Portfolio content could not be loaded. Please refresh the page.';
    contentError.hidden = false;
  }
}

initializePortfolio();
