/**
 * @vitest-environment jsdom
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  activeNavSectionForScroll,
  activeNavSectionFromViewport,
  dismissStatusBarOverlays,
  initCloseTab,
  initCrmExperienceStat,
  initMobileMenu,
  initNavLinkClicks,
  initProjectImageLightbox,
  initProjectSearch,
  equalizeProjectCards,
  initStatusTooltips,
  initTheme,
  orderedDashboardSections,
  pageHasHomeSections,
  projectItemMatches,
  reorderContentSections,
  sectionsForNavTab,
  setActiveNavSection,
  updateClock,
} from '../src/scripts/enhance-core.js';

afterEach(() => {
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('data-theme');
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('projectItemMatches', () => {
  it('matches empty term against anything', () => {
    expect(projectItemMatches('', 'Assist', 'Upsert')).toBe(true);
    expect(projectItemMatches('   ', 'Assist', 'Upsert')).toBe(true);
  });

  it('matches name or company case-insensitively', () => {
    expect(projectItemMatches('assist', 'Upsert Assist', 'Upsert, LLC')).toBe(true);
    expect(projectItemMatches('upsert', 'Engage', 'Upsert, LLC')).toBe(true);
    expect(projectItemMatches('zoom', 'Engage', 'Upsert, LLC')).toBe(false);
  });
});

describe('updateClock', () => {
  it('writes a time string into #current-time', () => {
    document.body.innerHTML = '<span id="current-time"></span>';
    updateClock();
    expect(document.getElementById('current-time').textContent).toMatch(/\d/);
  });

  it('no-ops when the clock element is missing', () => {
    expect(() => updateClock()).not.toThrow();
  });
});

describe('initTheme', () => {
  beforeEach(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    document.body.innerHTML = `
      <button id="theme-toggle" type="button">
        <i id="theme-icon" class="fas fa-moon"></i>
      </button>
    `;
  });

  it('applies a stored theme and syncs the icon', () => {
    localStorage.setItem('theme', 'dark');
    initTheme();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(document.getElementById('theme-icon').className).toBe('fas fa-sun');
  });

  it('toggles theme on click and persists to localStorage', () => {
    initTheme();
    document.getElementById('theme-toggle').click();
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(localStorage.getItem('theme')).toBe('dark');
    expect(document.getElementById('theme-icon').className).toBe('fas fa-sun');

    document.getElementById('theme-toggle').click();
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
    expect(localStorage.getItem('theme')).toBe('light');
    expect(document.getElementById('theme-icon').className).toBe('fas fa-moon');
  });
});

describe('initMobileMenu', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <button id="mobile-menu-toggle" type="button">Menu</button>
      <div id="mobile-menu-overlay" hidden>
        <div id="mobile-menu">
          <button id="mobile-menu-close" type="button">Close</button>
          <a href="/projects/">Projects</a>
        </div>
      </div>
    `;
    initMobileMenu();
  });

  it('opens the menu with .active and aria-expanded', () => {
    const overlay = document.getElementById('mobile-menu-overlay');
    const toggle = document.getElementById('mobile-menu-toggle');

    toggle.click();
    expect(overlay.hidden).toBe(false);
    expect(overlay.classList.contains('active')).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('closes via the close button', () => {
    const overlay = document.getElementById('mobile-menu-overlay');
    document.getElementById('mobile-menu-toggle').click();
    document.getElementById('mobile-menu-close').click();

    expect(overlay.hidden).toBe(true);
    expect(overlay.classList.contains('active')).toBe(false);
    expect(document.getElementById('mobile-menu-toggle').getAttribute('aria-expanded')).toBe(
      'false'
    );
  });

  it('closes on Escape and overlay backdrop click', () => {
    const overlay = document.getElementById('mobile-menu-overlay');
    document.getElementById('mobile-menu-toggle').click();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(overlay.classList.contains('active')).toBe(false);

    document.getElementById('mobile-menu-toggle').click();
    overlay.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(overlay.classList.contains('active')).toBe(false);
  });

  it('closes when a nav link is clicked', () => {
    const overlay = document.getElementById('mobile-menu-overlay');
    document.getElementById('mobile-menu-toggle').click();
    overlay.querySelector('a').click();
    expect(overlay.classList.contains('active')).toBe(false);
  });
});

describe('initCrmExperienceStat', () => {
  it('recomputes span from data-crm-experience-since on load', () => {
    document.body.innerHTML = `
      <div class="stat-value" id="crm-experience-value" data-crm-experience-since="2008">—</div>
      <div class="stat-footer" id="crm-experience-footer"></div>
    `;
    initCrmExperienceStat(document, new Date('2026-06-01'));
    expect(document.getElementById('crm-experience-value').textContent).toBe('18+');
  });
});

describe('initProjectImageLightbox', () => {
  it('opens and closes the preview overlay', () => {
    document.body.innerHTML = `
      <button type="button" data-project-image-lightbox data-full-src="/img/test.png">
        <img src="/img/test.png" alt="Test shot" />
      </button>
      <div class="modal-overlay image-lightbox-overlay" id="project-image-lightbox" hidden>
        <button type="button" id="project-image-lightbox-close">Close</button>
        <img id="project-image-lightbox-img" alt="" />
      </div>
    `;
    initProjectImageLightbox();

    document.querySelector('[data-project-image-lightbox]').click();
    const overlay = document.getElementById('project-image-lightbox');
    const preview = document.getElementById('project-image-lightbox-img');
    expect(overlay.classList.contains('active')).toBe(true);
    expect(preview.getAttribute('src')).toBe('/img/test.png');

    document.getElementById('project-image-lightbox-close').click();
    expect(overlay.classList.contains('active')).toBe(false);
    expect(preview.hasAttribute('src')).toBe(false);
  });
});

describe('pageHasHomeSections', () => {
  it('is false on project pages without homepage sections', () => {
    document.body.innerHTML = '<main class="dashboard"></main>';
    expect(pageHasHomeSections()).toBe(false);
  });

  it('is true when the homepage hero or about section exists', () => {
    document.body.innerHTML = '<section class="hero-section"></section>';
    expect(pageHasHomeSections()).toBe(true);
  });
});

describe('initNavLinkClicks', () => {
  it('lets Terminal navigate away from project pages and closes the lightbox', () => {
    document.body.innerHTML = `
      <div class="dashboard">
        <nav class="status-nav-tabs">
          <a class="nav-link" href="/" data-section="home">Terminal</a>
          <a class="nav-link" href="/#about" data-section="about">About.js</a>
        </nav>
        <button type="button" data-project-image-lightbox data-full-src="/img/test.png">
          <img src="/img/test.png" alt="Test shot" />
        </button>
        <div class="modal-overlay active" id="project-image-lightbox">
          <img id="project-image-lightbox-img" src="/img/test.png" alt="" />
        </div>
      </div>
    `;
    initNavLinkClicks();

    const terminal = document.querySelector('[data-section="home"]');
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    terminal.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(false);
    expect(document.getElementById('project-image-lightbox').classList.contains('active')).toBe(
      false
    );
  });

  it('still scrolls Terminal in place on the homepage', () => {
    document.body.innerHTML = `
      <div class="dashboard">
        <nav class="status-nav-tabs">
          <a class="nav-link" href="/" data-section="home">Terminal</a>
        </nav>
        <section class="hero-section" id="top"></section>
        <section id="about"></section>
      </div>
    `;
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    initNavLinkClicks();

    const terminal = document.querySelector('[data-section="home"]');
    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    terminal.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(scrollTo).toHaveBeenCalled();
  });
});

describe('dismissStatusBarOverlays', () => {
  it('closes an open image lightbox', () => {
    document.body.innerHTML = `
      <div class="modal-overlay active" id="project-image-lightbox">
        <img id="project-image-lightbox-img" src="/img/test.png" alt="" />
      </div>
    `;
    dismissStatusBarOverlays();
    expect(document.getElementById('project-image-lightbox').classList.contains('active')).toBe(
      false
    );
  });
});

describe('initProjectSearch', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <input data-project-search type="search" />
      <ul data-project-list>
        <li data-project-item data-project-name="Assist" data-project-company="Upsert, LLC">Assist</li>
        <li data-project-item data-project-name="Engage" data-project-company="Upsert, LLC">Engage</li>
        <li data-project-item data-project-name="Legacy Portal" data-project-company="Acme">Portal</li>
      </ul>
    `;
    initProjectSearch();
  });

  it('hides items that do not match the query', () => {
    const input = document.querySelector('[data-project-search]');
    const items = document.querySelectorAll('[data-project-item]');

    input.value = 'assist';
    input.dispatchEvent(new Event('input', { bubbles: true }));

    expect(items[0].hidden).toBe(false);
    expect(items[1].hidden).toBe(true);
    expect(items[2].hidden).toBe(true);
  });

  it('matches company names and restores all when cleared', () => {
    const input = document.querySelector('[data-project-search]');
    const items = document.querySelectorAll('[data-project-item]');

    input.value = 'acme';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(items[0].hidden).toBe(true);
    expect(items[2].hidden).toBe(false);

    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect([...items].every((item) => !item.hidden)).toBe(true);
  });
});

describe('nav scroll spy', () => {
  it('picks the last region whose top is above the scroll probe', () => {
    const regions = [
      { sectionId: 'home', top: 0 },
      { sectionId: 'about', top: 800 },
      { sectionId: 'projects', top: 1600 },
    ];
    expect(activeNavSectionForScroll(regions, 0, 96)).toBe('home');
    expect(activeNavSectionForScroll(regions, 900, 96)).toBe('about');
    expect(activeNavSectionForScroll(regions, 2000, 96)).toBe('projects');
  });

  it('uses viewport position so the section at the header line wins', () => {
    document.body.innerHTML = `
      <header class="status-bar" style="height:110px"></header>
      <nav class="status-nav-tabs">
        <a class="nav-link" data-section="home"></a>
        <a class="nav-link" data-section="projects"></a>
        <a class="nav-link" data-section="skills"></a>
      </nav>
      <main class="dashboard">
        <section class="hero-section" style="height:400px"></section>
        <section id="projects" style="height:800px"></section>
        <section id="skills" style="height:400px"></section>
      </main>
    `;

    const projects = document.getElementById('projects');
    const skills = document.getElementById('skills');
    Object.defineProperty(projects, 'getBoundingClientRect', {
      configurable: true,
      value: () => ({ top: -200, left: 0, right: 0, bottom: 0, width: 0, height: 800 }),
    });
    Object.defineProperty(skills, 'getBoundingClientRect', {
      configurable: true,
      value: () => ({ top: 100, left: 0, right: 0, bottom: 0, width: 0, height: 400 }),
    });

    expect(activeNavSectionFromViewport(document, window, 110)).toBe('skills');
  });

  it('prefers the lower section when scroll stops slightly below the header line', () => {
    document.body.innerHTML = `
      <nav class="status-nav-tabs">
        <a class="nav-link" data-section="projects"></a>
        <a class="nav-link" data-section="skills"></a>
      </nav>
      <main class="dashboard">
        <section id="projects" style="height:800px"></section>
        <section id="skills" style="height:400px"></section>
      </main>
    `;

    Object.defineProperty(window, 'pageYOffset', { configurable: true, value: 1200 });
    const projects = document.getElementById('projects');
    const skills = document.getElementById('skills');
    Object.defineProperty(projects, 'getBoundingClientRect', {
      configurable: true,
      value: () => ({ top: -600, left: 0, right: 0, bottom: 0, width: 0, height: 800 }),
    });
    Object.defineProperty(skills, 'getBoundingClientRect', {
      configurable: true,
      value: () => ({ top: 145, left: 0, right: 0, bottom: 0, width: 0, height: 400 }),
    });

    expect(activeNavSectionFromViewport(document, window, 110)).toBe('skills');
  });

  it('sorts regions by top before choosing active section', () => {
    const regions = [
      { sectionId: 'skills', top: 3200 },
      { sectionId: 'about', top: 800 },
      { sectionId: 'distinctions', top: 4100 },
      { sectionId: 'projects', top: 1600 },
    ];
    expect(activeNavSectionForScroll(regions, 3300, 110)).toBe('skills');
    expect(activeNavSectionForScroll(regions, 4200, 110)).toBe('distinctions');
  });

  it('sets active class on matching nav links', () => {
    document.body.innerHTML = `
      <nav class="status-nav-tabs">
        <a class="nav-link" data-section="home"></a>
        <a class="nav-link active" data-section="about"></a>
      </nav>
    `;
    setActiveNavSection('home');
    expect(document.querySelector('[data-section="home"]').classList.contains('active')).toBe(true);
    expect(document.querySelector('[data-section="about"]').classList.contains('active')).toBe(false);
  });
});

describe('nav section ordering', () => {
  it('bundles hero and stats under home', () => {
    document.body.innerHTML = `
      <main class="dashboard">
        <section class="hero-section"></section>
        <section class="stats-grid"></section>
        <section id="about"></section>
        <section id="skills"></section>
      </main>
    `;
    const dashboard = document.querySelector('.dashboard');
    const homeBlocks = sectionsForNavTab('home', dashboard);
    expect(homeBlocks.map((el) => el.className || el.id)).toEqual(['hero-section', 'stats-grid']);
  });

  it('reorders dashboard sections to match tab order', () => {
    document.body.innerHTML = `
      <nav class="status-nav-tabs">
        <a class="nav-link" data-section="home"></a>
        <a class="nav-link" data-section="skills"></a>
        <a class="nav-link" data-section="about"></a>
      </nav>
      <main class="dashboard">
        <section class="hero-section"></section>
        <section class="stats-grid"></section>
        <section id="about"></section>
        <section id="skills"></section>
      </main>
    `;
    reorderContentSections();
    const ids = [...document.querySelector('.dashboard').children].map(
      (el) => el.id || el.className
    );
    expect(ids).toEqual(['hero-section', 'stats-grid', 'skills', 'about']);
  });

  it('orderedDashboardSections keeps stats immediately after hero', () => {
    document.body.innerHTML = `
      <main class="dashboard">
        <section class="hero-section"></section>
        <section class="stats-grid"></section>
        <section id="about"></section>
      </main>
    `;
    const ordered = orderedDashboardSections(['about', 'home'], document.querySelector('.dashboard'));
    expect(ordered.map((el) => el.id || el.className)).toEqual([
      'about',
      'hero-section',
      'stats-grid',
    ]);
  });
});

describe('initCloseTab', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <nav class="status-nav-tabs">
        <a class="nav-link active" data-section="about" href="/#about">
          <span class="nav-path">About.js</span>
          <button type="button" class="nav-close-btn" data-section="about">×</button>
        </a>
      </nav>
      <section id="about"></section>
      <dialog id="close-tab-modal">
        <form method="dialog">
          <p id="close-tab-message"></p>
          <button id="close-tab-cancel-btn" type="submit" value="cancel">Keep it</button>
          <button id="close-tab-confirm-btn" type="submit" value="close">Close</button>
        </form>
      </dialog>
    `;
    initCloseTab();
  });

  it('opens the dialog when close is clicked without navigating', () => {
    const link = document.querySelector('.nav-link');
    const closeBtn = document.querySelector('.nav-close-btn');
    const modal = document.getElementById('close-tab-modal');
    const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true });
    closeBtn.dispatchEvent(clickEvent);
    expect(modal.open).toBe(true);
    expect(clickEvent.defaultPrevented).toBe(true);
    expect(link.getAttribute('href')).toBe('/#about');
    expect(document.getElementById('close-tab-message').textContent).toContain('About.js');
  });

  it('hides the section after confirm', async () => {
    document.querySelector('.nav-close-btn').click();
    document.getElementById('close-tab-confirm-btn').click();
    await Promise.resolve();
    expect(document.getElementById('about').style.display).toBe('none');
    expect(document.querySelector('.nav-link').style.display).toBe('none');
  });
});

describe('initHomeProjectsGrid', () => {
  it('expands the home grid when View more is clicked', async () => {
    const { initHomeProjectsGrid } = await import('../src/scripts/enhance-core.js');
    document.body.innerHTML = `
      <div class="home-projects-grid" data-home-projects-grid>
        <article class="project-card">One</article>
      </div>
      <button type="button" data-home-projects-expand>View more</button>
    `;
    initHomeProjectsGrid();

    const grid = document.querySelector('[data-home-projects-grid]');
    const button = document.querySelector('[data-home-projects-expand]');
    button.click();

    expect(grid.hasAttribute('data-expanded')).toBe(true);
    expect(button.hidden).toBe(false);
    expect(button.textContent).toBe('Show less');

    button.click();
    expect(grid.hasAttribute('data-expanded')).toBe(false);
    expect(button.textContent).toBe('View more');
  });
});

describe('initStatusTooltips', () => {
  it('shows the status tooltip as soon as the pointer enters', () => {
    document.body.innerHTML = `
      <span class="project-status online" data-tooltip="Online" aria-label="Status: Online"></span>
    `;
    initStatusTooltips();
    const dot = document.querySelector('.project-status');
    dot.dispatchEvent(new Event('pointerenter'));
    const tip = document.getElementById('status-tooltip');
    expect(tip.classList.contains('show')).toBe(true);
    expect(tip.textContent).toBe('Online');
    expect(dot.getAttribute('title')).toBeNull();
  });
});

describe('equalizeProjectCards', () => {
  it('sets every side-by-side card to the tallest height', () => {
    document.body.innerHTML = `
      <div class="projects-grid">
        <article class="project-card" id="a"></article>
        <article class="project-card" id="b"></article>
      </div>
    `;
    const a = document.getElementById('a');
    const b = document.getElementById('b');
    a.getBoundingClientRect = () => ({ left: 0, height: 100, top: 0, right: 10, bottom: 100, width: 10, x: 0, y: 0, toJSON() {} });
    b.getBoundingClientRect = () => ({ left: 20, height: 180, top: 0, right: 30, bottom: 180, width: 10, x: 20, y: 0, toJSON() {} });
    equalizeProjectCards();
    expect(a.style.minHeight).toBe('180px');
    expect(b.style.minHeight).toBe('180px');
  });

  it('leaves a single column at content height', () => {
    document.body.innerHTML = `
      <div class="projects-grid">
        <article class="project-card" id="a"></article>
        <article class="project-card" id="b"></article>
      </div>
    `;
    const a = document.getElementById('a');
    const b = document.getElementById('b');
    a.getBoundingClientRect = () => ({ left: 0, height: 100, top: 0, right: 10, bottom: 100, width: 10, x: 0, y: 0, toJSON() {} });
    b.getBoundingClientRect = () => ({ left: 0, height: 180, top: 200, right: 10, bottom: 380, width: 10, x: 0, y: 200, toJSON() {} });
    equalizeProjectCards();
    expect(a.style.minHeight).toBe('');
    expect(b.style.minHeight).toBe('');
  });
});
