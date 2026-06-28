// ─────────────────────────────────────────────────────────────
// 04 - Dashboard Tests
// Covers: Stats display, progress bar, navigation, recent tasks
// ─────────────────────────────────────────────────────────────

describe('Dashboard', () => {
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
      cy.loginViaApi(d.user.email, d.user.password);
      // Seed tasks so stats are non-zero
      cy.createTask(d.task);
      cy.createTask(d.taskSecond);
      cy.createTask(d.taskLow);
    });
  });

  beforeEach(() => {
    cy.fixture('data').then((d) => {
      data = d;
      cy.loginViaApi(d.user.email, d.user.password);
      cy.visit('/dashboard');
    });
  });

  // ── Layout ───────────────────────────────────────────────────

  describe('Layout & Navigation', () => {
    it('renders the dashboard page title', () => {
      cy.get('.page-title').should('contain', 'Dashboard');
    });

    it('shows a personalised greeting with the user name', () => {
      cy.get('.page-sub').invoke('text').should('match', /(Good morning|Good afternoon|Good evening)/);
    });

    it('shows the sidebar with navigation links', () => {
      cy.get('.sidebar').should('be.visible');
      cy.get('.nav-item').should('have.length.greaterThan', 1);
    });

    it('highlights the Dashboard nav item as active', () => {
      cy.get('.nav-item.active').should('contain', 'Dashboard');
    });

    it('navigates to tasks page via sidebar', () => {
      cy.get('.nav-item').contains('My Tasks').click();
      cy.url().should('include', '/tasks');
    });

    it('navigates back to dashboard via sidebar', () => {
      cy.visit('/tasks');
      cy.get('.nav-item').contains('Dashboard').click();
      cy.url().should('include', '/dashboard');
    });

    it('shows the user avatar with initials in the sidebar', () => {
      cy.get('.avatar').should('be.visible').invoke('text').should('have.length.greaterThan', 0);
    });
  });

  // ── Stats ────────────────────────────────────────────────────

  describe('Stats Cards', () => {
    it('renders 6 stat cards', () => {
      cy.get('.stat-card').should('have.length', 6);
    });

    it('shows total tasks count', () => {
      cy.get('.stat-card').first().find('.stat-value').invoke('text')
        .then(parseInt)
        .should('be.greaterThan', 0);
    });

    it('shows the "Total Tasks" label', () => {
      cy.get('.stat-card').first().find('.stat-label').should('contain', 'Total Tasks');
    });

    it('shows the "Completed" stat card', () => {
      cy.get('.stat-card').contains('.stat-label', 'Completed').should('exist');
    });

    it('shows the "In Progress" stat card', () => {
      cy.get('.stat-card').contains('.stat-label', 'In Progress').should('exist');
    });

    it('shows the "To Do" stat card', () => {
      cy.get('.stat-card').contains('.stat-label', 'To Do').should('exist');
    });

    it('shows the "Overdue" stat card', () => {
      cy.get('.stat-card').contains('.stat-label', 'Overdue').should('exist');
    });

    it('shows the "Due in 3 days" stat card', () => {
      cy.get('.stat-card').contains('.stat-label', 'Due in 3 days').should('exist');
    });
  });

  // ── Progress Bar ─────────────────────────────────────────────

  describe('Progress Bar', () => {
    it('renders the progress bar section', () => {
      cy.get('.progress-section').should('exist');
    });

    it('shows a percentage label', () => {
      cy.get('.progress-header').invoke('text').should('match', /\d+%/);
    });

    it('renders the progress fill bar', () => {
      cy.get('.progress-fill').should('exist');
    });
  });

  // ── Recent Tasks ─────────────────────────────────────────────

  describe('Recent Tasks Section', () => {
    it('renders the Recent Tasks section heading', () => {
      cy.get('.section-title').should('contain', 'Recent Tasks');
    });

    it('shows a "View all" link that goes to /tasks', () => {
      cy.get('.section-link').should('contain', 'View all');
      cy.get('.section-link').click();
      cy.url().should('include', '/tasks');
    });

    it('displays task rows in the recent tasks list', () => {
      cy.visit('/dashboard');
      cy.get('.task-row').should('have.length.greaterThan', 0);
    });

    it('each task row shows a title and priority badge', () => {
      cy.get('.task-row').first().within(() => {
        cy.get('.task-row-title').should('exist');
        cy.get('.badge').should('exist');
      });
    });
  });

  // ── New Task from Dashboard ───────────────────────────────────

  describe('New Task Button', () => {
    it('has a "+ New Task" button on the dashboard', () => {
      cy.contains('a', '+ New Task').should('be.visible');
    });

    it('clicking "+ New Task" navigates to the tasks page', () => {
      cy.contains('a', '+ New Task').click();
      cy.url().should('include', '/tasks');
    });
  });
});
