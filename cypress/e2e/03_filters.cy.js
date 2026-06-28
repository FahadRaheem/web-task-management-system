// ─────────────────────────────────────────────────────────────
// 03 - Filter & Search Tests
// Covers: Status filter, Priority filter, Search, Clear filters
// ─────────────────────────────────────────────────────────────

describe('Task Filters & Search', () => {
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
      // Seed 3 different tasks
      cy.createTask(d.task);       // high priority, todo
      cy.createTask(d.taskSecond); // medium priority, in-progress
      cy.createTask(d.taskLow);    // low priority, completed
    });
  });

  beforeEach(() => {
    cy.fixture('data').then((d) => {
      data = d;
      cy.loginViaApi(d.user.email, d.user.password);
      cy.visit('/tasks');
    });
  });

  // ── Search ───────────────────────────────────────────────────

  describe('Search', () => {
    it('renders the search input', () => {
      cy.get('.search-input').should('exist');
    });

    it('filters tasks by search keyword', () => {
      cy.get('.search-input').type(data.task.title.split(' ')[0]);
      cy.get('.task-card').each(($card) => {
        cy.wrap($card).find('.task-card-title').invoke('text')
          .then((text) => {
            expect(text.toLowerCase()).to.include(data.task.title.split(' ')[0].toLowerCase());
          });
      });
    });

    it('shows empty state when search yields no results', () => {
      cy.get('.search-input').type('zzz_no_match_xyz_abc_123');
      cy.get('.empty-state').should('be.visible');
      cy.get('.task-card').should('not.exist');
    });

    it('restores all tasks after clearing the search field', () => {
      cy.get('.search-input').type('zzz_no_match');
      cy.get('.empty-state').should('be.visible');
      cy.get('.search-input').clear();
      cy.get('.task-card').should('have.length.greaterThan', 0);
    });
  });

  // ── Status Filter ────────────────────────────────────────────

  describe('Status Filter', () => {
    it('renders the status dropdown', () => {
      cy.get('.filter-group select').first().should('exist');
    });

    it('filters to show only "To Do" tasks', () => {
      cy.get('.filter-group').contains('label', 'Status').siblings('select').select('todo');
      cy.get('.task-card').each(($card) => {
        cy.wrap($card).find('.badge-status-todo').should('exist');
      });
    });

    it('filters to show only "In Progress" tasks', () => {
      cy.get('.filter-group').contains('label', 'Status').siblings('select').select('in-progress');
      cy.get('.task-card').each(($card) => {
        cy.wrap($card).find('.badge-status-in-progress').should('exist');
      });
    });

    it('filters to show only "Completed" tasks', () => {
      cy.get('.filter-group').contains('label', 'Status').siblings('select').select('completed');
      cy.get('.task-card').each(($card) => {
        cy.wrap($card).find('.badge-status-completed').should('exist');
      });
    });

    it('shows all tasks when "All Statuses" is selected', () => {
      cy.get('.filter-group').contains('label', 'Status').siblings('select').select('all');
      cy.get('.task-card').should('have.length.greaterThan', 1);
    });
  });

  // ── Priority Filter ──────────────────────────────────────────

  describe('Priority Filter', () => {
    it('renders the priority dropdown', () => {
      cy.get('.filter-group').contains('label', 'Priority').siblings('select').should('exist');
    });

    it('filters to show only High priority tasks', () => {
      cy.get('.filter-group').contains('label', 'Priority').siblings('select').select('high');
      cy.get('.task-card').each(($card) => {
        cy.wrap($card).find('.badge-priority-high').should('exist');
      });
    });

    it('filters to show only Medium priority tasks', () => {
      cy.get('.filter-group').contains('label', 'Priority').siblings('select').select('medium');
      cy.get('.task-card').each(($card) => {
        cy.wrap($card).find('.badge-priority-medium').should('exist');
      });
    });

    it('filters to show only Low priority tasks', () => {
      cy.get('.filter-group').contains('label', 'Priority').siblings('select').select('low');
      cy.get('.task-card').each(($card) => {
        cy.wrap($card).find('.badge-priority-low').should('exist');
      });
    });
  });

  // ── Combined Filters ─────────────────────────────────────────

  describe('Combined Filters', () => {
    it('applies status AND priority filter together', () => {
      cy.get('.filter-group').contains('label', 'Status').siblings('select').select('todo');
      cy.get('.filter-group').contains('label', 'Priority').siblings('select').select('high');
      cy.get('.task-card').each(($card) => {
        cy.wrap($card).find('.badge-status-todo').should('exist');
        cy.wrap($card).find('.badge-priority-high').should('exist');
      });
    });

    it('shows "Clear filters" button when any filter is active', () => {
      cy.get('.filter-group').contains('label', 'Status').siblings('select').select('todo');
      cy.get('.clear-btn').should('be.visible');
    });

    it('clears all filters when clicking "Clear filters"', () => {
      cy.get('.filter-group').contains('label', 'Status').siblings('select').select('todo');
      cy.get('.filter-group').contains('label', 'Priority').siblings('select').select('high');
      cy.get('.search-input').type('cypress');
      cy.get('.clear-btn').click();
      cy.get('.filter-group').contains('label', 'Status').siblings('select').should('have.value', 'all');
      cy.get('.filter-group').contains('label', 'Priority').siblings('select').should('have.value', 'all');
      cy.get('.search-input').should('have.value', '');
      cy.get('.clear-btn').should('not.exist');
    });
  });
});
