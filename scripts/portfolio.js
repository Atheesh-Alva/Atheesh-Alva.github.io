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

function renderProfile(profile) {
  const fullName = `${profile.givenName} ${profile.familyName}`;
  document.getElementById('profile-given-name').textContent = profile.givenName;
  document.getElementById('profile-family-name').textContent = profile.familyName;
  document.getElementById('nav-logo').textContent = `${profile.givenName} ${profile.familyName}`;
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

function applyEnglishContent(translations) {
  document.querySelectorAll('[data-i18n]').forEach(element => {
    const value = translations[element.dataset.i18n];
    if (value !== undefined) element.innerHTML = value;
  });
  document.getElementById('contact').dataset.bgWord = translations['contact.bgWord'] || '';
}

function initializeInteractions() {
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');
  const closeMenu = () => {
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  };

  menuToggle.addEventListener('click', () => {
    const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    navLinks.classList.toggle('open', !isOpen);
    menuToggle.setAttribute('aria-expanded', String(!isOpen));
  });
  navLinks.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
      closeMenu();
      menuToggle.focus();
    }
  });

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));
  } else {
    document.querySelectorAll('.reveal').forEach(element => element.classList.add('visible'));
  }

  document.querySelectorAll('.skills-grid .skill-card, .projects-grid .project-card')
    .forEach((element, index) => {
      element.style.transitionDelay = `${index * 0.1}s`;
    });

  document.querySelectorAll('.cs-item').forEach(item => {
    const header = item.querySelector('.cs-item-header');
    const panel = item.querySelector('.cs-panel');
    const index = item.dataset.cs;
    const title = item.querySelector('.cs-item-title');
    header.id = `case-study-trigger-${index}`;
    header.setAttribute('aria-labelledby', `case-study-title-${index}`);
    title.id = `case-study-title-${index}`;
    header.setAttribute('aria-controls', `case-study-panel-${index}`);
    panel.id = `case-study-panel-${index}`;
    panel.setAttribute('aria-labelledby', title.id);
    panel.inert = true;

    header.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.cs-item').forEach(otherItem => {
        otherItem.classList.remove('open');
        otherItem.querySelector('.cs-panel').style.maxHeight = '0';
        otherItem.querySelector('.cs-panel').inert = true;
        otherItem.querySelector('.cs-panel').setAttribute('aria-hidden', 'true');
        otherItem.querySelector('.cs-item-header').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        item.classList.add('open');
        panel.inert = false;
        panel.setAttribute('aria-hidden', 'false');
        header.setAttribute('aria-expanded', 'true');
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
    renderProfile(portfolio.profile);
    renderStatistics(portfolio.statistics, portfolio.profile.experienceStartDate);
    renderSkills(portfolio.skills);
    renderProjects(portfolio.projects);
    renderCaseStudies(portfolio.caseStudies);
    applyEnglishContent(portfolio.translations.en);
    initializeInteractions();
    document.documentElement.classList.add('js-enabled');
  } catch (error) {
    console.error('Unable to load portfolio content.', error);
    contentError.textContent = 'Portfolio content could not be loaded. Please refresh the page.';
    contentError.hidden = false;
  }
}

initializePortfolio();
