// ─────────────────────────────────────────────────────────────
// 06 - Navigation Tests
// Covers: Routing, page titles, protected routes, 404 handling
// ─────────────────────────────────────────────────────────────

describe('Navigation & Routing', () => {
  let data;

  before(() => {
    cy.fixture('data').then((d) => {
      data = d;
      cy.request({
        method: 'POST',
        url: 'http://localhost:5000/api/auth/register',
        body: { name: d.user.name, email: d.user.email, password: d.user.password },
        failOnStatusCode: false,
      });
    });
  });

  beforeEach(() => {
    cy.fixture('data').then((d) => { data = d; });
  });

  // ── Public Routes ────────────────────────────────────────────

  describe('Public Routes (unauthenticated)', () => {
    it('/ redirects unauthenticated user to /login', () => {
      cy.clearLocalStorage();
      cy.visit('/');
      cy.url().should('include', '/login');
    });

    it('/dashboard redirects unauthenticated user to /login', () => {
      cy.clearLocalStorage();
      cy.visit('/dashboard');
      cy.url().should('include', '/login');
    });

    it('/tasks redirects unauthenticated user to /login', () => {
      cy.clearLocalStorage();
      cy.visit('/tasks');
      cy.url().should('include', '/login');
    });

    it('/login is accessible without authentication', () => {
      cy.clearLocalStorage();
      cy.visit('/login');
      cy.url().should('include', '/login');
      cy.get('button[type="submit"]').should('exist');
    });

    it('/register is accessible without authentication', () => {
      cy.clearLocalStorage();
      cy.visit('/register');
      cy.url().should('include', '/register');
      cy.get('button[type="submit"]').should('exist');
    });

    it('unknown route redirects unauthenticated user to /login', () => {
      cy.clearLocalStorage();
      cy.visit('/some/random/page');
      cy.url().should('include', '/login');
    });
  });

  // ── Protected Routes ─────────────────────────────────────────

  describe('Protected Routes (authenticated)', () => {
    beforeEach(() => {
      cy.loginViaApi(data.user.email, data.user.password);
    });

    it('/ redirects authenticated user to /dashboard', () => {
      cy.visit('/');
      cy.url().should('include', '/dashboard');
    });

    it('/login redirects authenticated user to /dashboard', () => {
      cy.visit('/login');
      cy.url().should('include', '/dashboard');
    });

    it('/register redirects authenticated user to /dashboard', () => {
      cy.visit('/register');
      cy.url().should('include', '/dashboard');
    });

    it('/dashboard is accessible when authenticated', () => {
      cy.visit('/dashboard');
      cy.url().should('include', '/dashboard');
      cy.get('.page-title').should('contain', 'Dashboard');
    });

    it('/tasks is accessible when authenticated', () => {
      cy.visit('/tasks');
      cy.url().should('include', '/tasks');
      cy.get('.page-title').should('contain', 'My Tasks');
    });

    it('unknown route redirects authenticated user to /dashboard', () => {
      cy.visit('/some/random/page');
      cy.url().should('include', '/dashboard');
    });
  });

  // ── Sidebar Navigation ────────────────────────────────────────

  describe('Sidebar Navigation', () => {
    beforeEach(() => {
      cy.loginViaApi(data.user.email, data.user.password);
    });

    it('sidebar is visible on desktop', () => {
      cy.viewport(1280, 800);
      cy.visit('/dashboard');
      cy.get('.sidebar').should('be.visible');
    });

    it('clicking "My Tasks" navigates to /tasks', () => {
      cy.visit('/dashboard');
      cy.get('.nav-item').contains('My Tasks').click();
      cy.url().should('include', '/tasks');
      cy.get('.nav-item.active').should('contain', 'My Tasks');
    });

    it('clicking "Dashboard" navigates to /dashboard', () => {
      cy.visit('/tasks');
      cy.get('.nav-item').contains('Dashboard').click();
      cy.url().should('include', '/dashboard');
      cy.get('.nav-item.active').should('contain', 'Dashboard');
    });

    it('logo text "TaskFlow" is visible in the sidebar', () => {
      cy.visit('/dashboard');
      cy.get('.logo-text').should('contain', 'TaskFlow');
    });

    it('logout button is visible in the sidebar footer', () => {
      cy.visit('/dashboard');
      cy.get('.logout-btn').should('be.visible');
    });
  });

  // ── Page Titles & Content ─────────────────────────────────────

  describe('Page Titles', () => {
    beforeEach(() => {
      cy.loginViaApi(data.user.email, data.user.password);
    });

    it('dashboard shows "Dashboard" as page title', () => {
      cy.visit('/dashboard');
      cy.get('.page-title').should('contain', 'Dashboard');
    });

    it('tasks page shows "My Tasks" as page title', () => {
      cy.visit('/tasks');
      cy.get('.page-title').should('contain', 'My Tasks');
    });

    it('login page shows "Welcome back"', () => {
      cy.clearLocalStorage();
      cy.visit('/login');
      cy.get('.auth-title').should('contain', 'Welcome back');
    });

    it('register page shows "Create account"', () => {
      cy.clearLocalStorage();
      cy.visit('/register');
      cy.get('.auth-title').should('contain', 'Create account');
    });
  });
});
