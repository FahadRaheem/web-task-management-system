// ─────────────────────────────────────────────────────────────
// 01 - Authentication Tests
// Covers: Registration, Login, Validation, Logout
// ─────────────────────────────────────────────────────────────

describe('Authentication', () => {
  let data;

  before(() => {
    cy.fixture('data').then((d) => { data = d; });
  });

  // ── Registration ────────────────────────────────────────────

  describe('Registration', () => {
    it('renders the registration page correctly', () => {
      cy.visit('/register');
      cy.contains('Create account').should('be.visible');
      cy.get('input[name="name"]').should('exist');
      cy.get('input[name="email"]').should('exist');
      cy.get('input[name="password"]').should('exist');
      cy.get('button[type="submit"]').should('contain', 'Create Account');
    });

    it('shows a link to the login page', () => {
      cy.visit('/register');
      cy.contains('Sign in').should('have.attr', 'href', '/login');
    });

    it('shows validation error when fields are empty', () => {
      cy.visit('/register');
      // HTML5 required validation prevents submission — check fields are required
      cy.get('input[name="name"]').should('have.attr', 'required');
      cy.get('input[name="email"]').should('have.attr', 'required');
      cy.get('input[name="password"]').should('have.attr', 'required');
    });

    it('shows error for password shorter than 6 characters', () => {
      cy.visit('/register');
      cy.get('input[name="name"]').type('Short Pass User');
      cy.get('input[name="email"]').type('short@example.com');
      cy.get('input[name="password"]').type('abc');
      cy.get('button[type="submit"]').click();
      cy.get('.auth-error').should('contain', 'Password must be at least 6 characters');
    });

    it('successfully registers a new user and redirects to dashboard', () => {
      // Use a unique email each run to avoid duplicate conflicts
      const uniqueEmail = `cypress_${Date.now()}@example.com`;
      cy.visit('/register');
      cy.get('input[name="name"]').type(data.user.name);
      cy.get('input[name="email"]').type(uniqueEmail);
      cy.get('input[name="password"]').type(data.user.password);
      cy.get('button[type="submit"]').click();
      cy.url().should('include', '/dashboard');
      cy.contains('Dashboard').should('be.visible');
    });

    it('shows error when registering with an existing email', () => {
      // Re-register with the fixture email (used in later tests, may already exist)
      cy.request({
        method: 'POST',
        url: 'http://localhost:5000/api/auth/register',
        body: { name: data.user.name, email: data.user.email, password: data.user.password },
        failOnStatusCode: false,
      });
      cy.visit('/register');
      cy.get('input[name="name"]').type('Duplicate User');
      cy.get('input[name="email"]').type(data.user.email);
      cy.get('input[name="password"]').type(data.user.password);
      cy.get('button[type="submit"]').click();
      cy.get('.auth-error').should('contain', 'already registered');
    });
  });

  // ── Login ────────────────────────────────────────────────────

  describe('Login', () => {
    before(() => {
      // Ensure test user exists
      cy.request({
        method: 'POST',
        url: 'http://localhost:5000/api/auth/register',
        body: { name: data.user.name, email: data.user.email, password: data.user.password },
        failOnStatusCode: false,
      });
    });

    it('renders the login page correctly', () => {
      cy.visit('/login');
      cy.contains('Welcome back').should('be.visible');
      cy.get('input[name="email"]').should('exist');
      cy.get('input[name="password"]').should('exist');
      cy.get('button[type="submit"]').should('contain', 'Sign In');
    });

    it('shows a link to the registration page', () => {
      cy.visit('/login');
      cy.contains('Create one').should('have.attr', 'href', '/register');
    });

    it('shows error for wrong password', () => {
      cy.visit('/login');
      cy.get('input[name="email"]').type(data.user.email);
      cy.get('input[name="password"]').type('wrongpassword');
      cy.get('button[type="submit"]').click();
      cy.get('.auth-error').should('contain', 'Invalid email or password');
    });

    it('shows error for non-existent email', () => {
      cy.visit('/login');
      cy.get('input[name="email"]').type('nobody@nowhere.com');
      cy.get('input[name="password"]').type('somepassword');
      cy.get('button[type="submit"]').click();
      cy.get('.auth-error').should('be.visible');
    });

    it('successfully logs in and redirects to dashboard', () => {
      cy.login(data.user.email, data.user.password);
      cy.url().should('include', '/dashboard');
      cy.contains('Dashboard').should('be.visible');
    });

    it('persists session after page reload', () => {
      cy.loginViaApi(data.user.email, data.user.password);
      cy.reload();
      cy.url().should('include', '/dashboard');
      cy.contains('Dashboard').should('be.visible');
    });

    it('redirects logged-in users away from login page', () => {
      cy.loginViaApi(data.user.email, data.user.password);
      cy.visit('/login');
      cy.url().should('include', '/dashboard');
    });
  });

  // ── Logout ───────────────────────────────────────────────────

  describe('Logout', () => {
    it('logs out and redirects to login page', () => {
      cy.loginViaApi(data.user.email, data.user.password);
      cy.logout();
      cy.url().should('include', '/login');
    });

    it('clears the session token on logout', () => {
      cy.loginViaApi(data.user.email, data.user.password);
      cy.logout();
      cy.window().then((win) => {
        expect(win.localStorage.getItem('token')).to.be.null;
      });
    });

    it('redirects unauthenticated users to login when accessing protected routes', () => {
      cy.clearLocalStorage();
      cy.visit('/dashboard');
      cy.url().should('include', '/login');
    });
  });
});
