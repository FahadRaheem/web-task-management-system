// ─────────────────────────────────────────────
// Custom Cypress Commands for TaskFlow
// ─────────────────────────────────────────────

/**
 * Register a new user via the UI
 */
Cypress.Commands.add('register', (name, email, password) => {
  cy.visit('/register');
  cy.get('input[name="name"]').clear().type(name);
  cy.get('input[name="email"]').clear().type(email);
  cy.get('input[name="password"]').clear().type(password);
  cy.get('button[type="submit"]').click();
  cy.url().should('include', '/dashboard');
});

/**
 * Login via the UI
 */
Cypress.Commands.add('login', (email, password) => {
  cy.visit('/login');
  cy.get('input[name="email"]').clear().type(email);
  cy.get('input[name="password"]').clear().type(password);
  cy.get('button[type="submit"]').click();
  cy.url().should('include', '/dashboard');
});

/**
 * Login via API (fast - skips UI, sets token in localStorage)
 */
Cypress.Commands.add('loginViaApi', (email, password) => {
  cy.request('POST', 'http://localhost:5000/api/auth/login', { email, password })
    .then(({ body }) => {
      window.localStorage.setItem('token', body.token);
    });
  cy.visit('/dashboard');
  cy.url().should('include', '/dashboard');
});

/**
 * Create a task via the UI modal
 */
Cypress.Commands.add('createTask', (task) => {
  cy.visit('/tasks');
  cy.contains('button', '+ New Task').click();
  cy.get('.modal').should('be.visible');
  cy.get('input[name="title"]').clear().type(task.title);
  if (task.description) {
    cy.get('textarea[name="description"]').clear().type(task.description);
  }
  if (task.priority) {
    cy.get('select[name="priority"]').select(task.priority);
  }
  if (task.status) {
    cy.get('select[name="status"]').select(task.status);
  }
  if (task.deadline) {
    cy.get('input[name="deadline"]').type(task.deadline);
  }
  if (task.tags) {
    cy.get('input[name="tags"]').clear().type(task.tags);
  }
  cy.contains('button', 'Create Task').click();
  cy.get('.modal').should('not.exist');
  cy.contains('.task-card-title', task.title).should('be.visible');
});

/**
 * Logout via the sidebar button
 */
Cypress.Commands.add('logout', () => {
  cy.get('.logout-btn').click();
  cy.url().should('include', '/login');
});
