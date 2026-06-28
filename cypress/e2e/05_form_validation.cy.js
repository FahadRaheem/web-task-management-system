// ─────────────────────────────────────────────────────────────
// 05 - Form Validation Tests
// Covers: Required fields, input types, boundary values
// ─────────────────────────────────────────────────────────────

describe('Form Validation', () => {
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
    cy.fixture('data').then((d) => {
      data = d;
      cy.loginViaApi(d.user.email, d.user.password);
    });
  });

  // ── Registration Form ────────────────────────────────────────

  describe('Registration Form Validation', () => {
    it('marks name, email, and password fields as required', () => {
      cy.visit('/register');
      cy.get('input[name="name"]').should('have.attr', 'required');
      cy.get('input[name="email"]').should('have.attr', 'required');
      cy.get('input[name="password"]').should('have.attr', 'required');
    });

    it('email field uses type="email"', () => {
      cy.visit('/register');
      cy.get('input[name="email"]').should('have.attr', 'type', 'email');
    });

    it('password field uses type="password"', () => {
      cy.visit('/register');
      cy.get('input[name="password"]').should('have.attr', 'type', 'password');
    });

    it('rejects password shorter than 6 characters', () => {
      cy.visit('/register');
      cy.get('input[name="name"]').type('Test');
      cy.get('input[name="email"]').type('test@val.com');
      cy.get('input[name="password"]').type('12345');
      cy.get('button[type="submit"]').click();
      cy.get('.auth-error').should('be.visible');
    });

    it('accepts a valid password of exactly 6 characters', () => {
      const email = `val6_${Date.now()}@test.com`;
      cy.visit('/register');
      cy.get('input[name="name"]').type('Val User');
      cy.get('input[name="email"]').type(email);
      cy.get('input[name="password"]').type('abc123');
      cy.get('button[type="submit"]').click();
      cy.url().should('include', '/dashboard');
    });
  });

  // ── Login Form ───────────────────────────────────────────────

  describe('Login Form Validation', () => {
    it('marks email and password fields as required', () => {
      cy.visit('/login');
      cy.get('input[name="email"]').should('have.attr', 'required');
      cy.get('input[name="password"]').should('have.attr', 'required');
    });

    it('email field uses type="email"', () => {
      cy.visit('/login');
      cy.get('input[name="email"]').should('have.attr', 'type', 'email');
    });

    it('password field uses type="password"', () => {
      cy.visit('/login');
      cy.get('input[name="password"]').should('have.attr', 'type', 'password');
    });

    it('shows error message for invalid credentials', () => {
      cy.visit('/login');
      cy.get('input[name="email"]').type('wrong@example.com');
      cy.get('input[name="password"]').type('wrongpassword');
      cy.get('button[type="submit"]').click();
      cy.get('.auth-error').should('be.visible');
    });
  });

  // ── Task Form ────────────────────────────────────────────────

  describe('Task Form Validation', () => {
    beforeEach(() => {
      cy.visit('/tasks');
      cy.contains('button', '+ New Task').click();
      cy.get('.modal').should('be.visible');
    });

    it('shows an error when submitting with empty title', () => {
      cy.contains('button', 'Create Task').click();
      cy.get('.form-error').should('contain', 'Title is required');
    });

    it('does not close the modal on validation failure', () => {
      cy.contains('button', 'Create Task').click();
      cy.get('.modal').should('be.visible');
    });

    it('error disappears after typing a valid title and submitting', () => {
      cy.contains('button', 'Create Task').click();
      cy.get('.form-error').should('be.visible');
      cy.get('input[name="title"]').type('Now it has a title');
      cy.contains('button', 'Create Task').click();
      cy.get('.modal').should('not.exist');
    });

    it('priority select has all 3 options (low, medium, high)', () => {
      cy.get('select[name="priority"]').within(() => {
        cy.get('option[value="low"]').should('exist');
        cy.get('option[value="medium"]').should('exist');
        cy.get('option[value="high"]').should('exist');
      });
    });

    it('status select has all 3 options (todo, in-progress, completed)', () => {
      cy.get('select[name="status"]').within(() => {
        cy.get('option[value="todo"]').should('exist');
        cy.get('option[value="in-progress"]').should('exist');
        cy.get('option[value="completed"]').should('exist');
      });
    });

    it('deadline field uses datetime-local input type', () => {
      cy.get('input[name="deadline"]').should('have.attr', 'type', 'datetime-local');
    });

    it('allows creating task without a description', () => {
      cy.get('input[name="title"]').type('No Description Task');
      cy.get('textarea[name="description"]').should('have.value', '');
      cy.contains('button', 'Create Task').click();
      cy.get('.modal').should('not.exist');
      cy.contains('.task-card-title', 'No Description Task').should('be.visible');
    });

    it('trims whitespace-only title and shows validation error', () => {
      cy.get('input[name="title"]').type('   ');
      cy.contains('button', 'Create Task').click();
      cy.get('.form-error').should('be.visible');
    });

    it('correctly parses comma-separated tags', () => {
      cy.get('input[name="title"]').type('Tagged Task');
      cy.get('input[name="tags"]').type('alpha, beta, gamma');
      cy.contains('button', 'Create Task').click();
      cy.get('.modal').should('not.exist');
      cy.contains('.task-card-title', 'Tagged Task')
        .parents('.task-card')
        .within(() => {
          cy.contains('.badge-tag', 'alpha').should('exist');
          cy.contains('.badge-tag', 'beta').should('exist');
          cy.contains('.badge-tag', 'gamma').should('exist');
        });
    });
  });
});
