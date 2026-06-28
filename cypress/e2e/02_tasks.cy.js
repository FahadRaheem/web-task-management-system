// ─────────────────────────────────────────────────────────────
// 02 - Task Management Tests
// Covers: Create, Read, Update, Delete tasks
// ─────────────────────────────────────────────────────────────

describe('Task Management', () => {
  let data;

  before(() => {
    cy.fixture('data').then((d) => {
      data = d;
      // Ensure user exists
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

  // ── Create ───────────────────────────────────────────────────

  describe('Create Task', () => {
    it('opens the new task modal when clicking "+ New Task"', () => {
      cy.visit('/tasks');
      cy.contains('button', '+ New Task').click();
      cy.get('.modal').should('be.visible');
      cy.get('.modal-header h2').should('contain', 'New Task');
    });

    it('closes the modal when clicking Cancel', () => {
      cy.visit('/tasks');
      cy.contains('button', '+ New Task').click();
      cy.get('.modal').should('be.visible');
      cy.contains('button', 'Cancel').click();
      cy.get('.modal').should('not.exist');
    });

    it('closes the modal when clicking the X button', () => {
      cy.visit('/tasks');
      cy.contains('button', '+ New Task').click();
      cy.get('.modal-close').click();
      cy.get('.modal').should('not.exist');
    });

    it('shows error when submitting without a title', () => {
      cy.visit('/tasks');
      cy.contains('button', '+ New Task').click();
      cy.contains('button', 'Create Task').click();
      cy.get('.form-error').should('contain', 'Title is required');
    });

    it('creates a task with title only', () => {
      cy.visit('/tasks');
      cy.contains('button', '+ New Task').click();
      cy.get('input[name="title"]').type('Quick Task');
      cy.contains('button', 'Create Task').click();
      cy.get('.modal').should('not.exist');
      cy.contains('.task-card-title', 'Quick Task').should('be.visible');
    });

    it('creates a task with all fields filled', () => {
      cy.createTask({
        title: data.task.title,
        description: data.task.description,
        priority: data.task.priority,
        status: data.task.status,
        tags: 'cypress, testing, automation',
      });
      cy.contains('.task-card-title', data.task.title).should('be.visible');
      cy.contains('.badge-priority-high', 'High').should('be.visible');
    });

    it('creates a task with a deadline', () => {
      cy.visit('/tasks');
      cy.contains('button', '+ New Task').click();
      cy.get('input[name="title"]').type('Deadline Task');
      cy.get('input[name="deadline"]').type('2099-12-31T23:59');
      cy.contains('button', 'Create Task').click();
      cy.get('.modal').should('not.exist');
      cy.contains('.task-card-title', 'Deadline Task').should('be.visible');
      cy.contains('.badge-deadline-normal', 'Dec 31').should('be.visible');
    });

    it('creates a high priority task and shows the correct badge', () => {
      cy.visit('/tasks');
      cy.contains('button', '+ New Task').click();
      cy.get('input[name="title"]').type('High Priority Task');
      cy.get('select[name="priority"]').select('high');
      cy.contains('button', 'Create Task').click();
      cy.contains('.task-card-title', 'High Priority Task')
        .parents('.task-card')
        .find('.badge-priority-high')
        .should('contain', 'High');
    });

    it('can open the new task modal from the dashboard too', () => {
      cy.visit('/dashboard');
      cy.contains('a', '+ New Task').click();
      cy.url().should('include', '/tasks');
    });
  });

  // ── Read / Display ───────────────────────────────────────────

  describe('Read / Display Tasks', () => {
    before(() => {
      cy.fixture('data').then((d) => {
        cy.loginViaApi(d.user.email, d.user.password);
        cy.createTask(d.task);
        cy.createTask(d.taskSecond);
      });
    });

    it('displays tasks on the tasks page', () => {
      cy.visit('/tasks');
      cy.get('.task-card').should('have.length.greaterThan', 0);
    });

    it('shows task title, priority badge, and status badge', () => {
      cy.visit('/tasks');
      cy.get('.task-card').first().within(() => {
        cy.get('.task-card-title').should('exist');
        cy.get('.badge').should('have.length.greaterThan', 1);
      });
    });

    it('shows a task count in the page subtitle', () => {
      cy.visit('/tasks');
      cy.get('.page-sub').invoke('text').should('match', /\d+ task/);
    });

    it('shows the empty state when no tasks exist after filtering', () => {
      cy.visit('/tasks');
      cy.get('.search-input').type('zzzzz_no_task_like_this_exists');
      cy.get('.empty-state').should('be.visible');
    });
  });

  // ── Update / Edit ────────────────────────────────────────────

  describe('Update Task', () => {
    beforeEach(() => {
      cy.createTask(data.task);
    });

    it('opens the edit modal with existing task data pre-filled', () => {
      cy.visit('/tasks');
      cy.contains('.task-card-title', data.task.title)
        .parents('.task-card')
        .find('.icon-btn')
        .click();
      cy.contains('Edit').click();
      cy.get('.modal-header h2').should('contain', 'Edit Task');
      cy.get('input[name="title"]').should('have.value', data.task.title);
    });

    it('updates the task title successfully', () => {
      cy.visit('/tasks');
      cy.contains('.task-card-title', data.task.title)
        .parents('.task-card')
        .find('.icon-btn')
        .click();
      cy.contains('Edit').click();
      cy.get('input[name="title"]').clear().type(data.taskUpdated.title);
      cy.contains('button', 'Save Changes').click();
      cy.get('.modal').should('not.exist');
      cy.contains('.task-card-title', data.taskUpdated.title).should('be.visible');
    });

    it('updates the task priority', () => {
      cy.visit('/tasks');
      cy.get('.task-card').first().find('.icon-btn').click();
      cy.contains('Edit').click();
      cy.get('select[name="priority"]').select('low');
      cy.contains('button', 'Save Changes').click();
      cy.get('.task-card').first().find('.badge-priority-low').should('contain', 'Low');
    });

    it('updates task status to In Progress', () => {
      cy.visit('/tasks');
      cy.get('.task-card').first().find('.icon-btn').click();
      cy.contains('Edit').click();
      cy.get('select[name="status"]').select('in-progress');
      cy.contains('button', 'Save Changes').click();
      cy.get('.task-card').first().find('.badge-status-in-progress').should('be.visible');
    });

    it('marks a task as complete using the checkbox button', () => {
      cy.visit('/tasks');
      cy.get('.task-card').first().within(() => {
        cy.get('.check-btn').click();
        cy.get('.check-btn').should('have.class', 'checked');
        cy.get('.badge-status-completed').should('exist');
      });
    });

    it('unchecks a completed task back to To Do', () => {
      cy.visit('/tasks');
      cy.get('.task-card').first().within(() => {
        cy.get('.check-btn').click(); // complete
        cy.get('.check-btn').click(); // back to todo
        cy.get('.check-btn').should('not.have.class', 'checked');
      });
    });
  });

  // ── Delete ───────────────────────────────────────────────────

  describe('Delete Task', () => {
    beforeEach(() => {
      cy.createTask(data.task);
    });

    it('shows a confirmation dialog before deleting', () => {
      cy.visit('/tasks');
      cy.contains('.task-card-title', data.task.title)
        .parents('.task-card')
        .find('.icon-btn')
        .click();
      cy.contains('Delete').click();
      cy.get('.confirm-modal').should('be.visible');
      cy.get('.confirm-modal').should('contain', 'Delete Task');
    });

    it('cancels deletion when clicking Cancel in the confirm dialog', () => {
      cy.visit('/tasks');
      const initialCount = cy.get('.task-card').its('length');
      cy.contains('.task-card-title', data.task.title)
        .parents('.task-card')
        .find('.icon-btn')
        .click();
      cy.contains('Delete').click();
      cy.get('.confirm-modal').contains('button', 'Cancel').click();
      cy.get('.confirm-modal').should('not.exist');
      cy.contains('.task-card-title', data.task.title).should('be.visible');
    });

    it('deletes the task after confirming', () => {
      cy.visit('/tasks');
      cy.contains('.task-card-title', data.task.title)
        .parents('.task-card')
        .find('.icon-btn')
        .click();
      cy.contains('Delete').click();
      cy.get('.confirm-modal').contains('button', 'Delete Task').click();
      cy.contains('.task-card-title', data.task.title).should('not.exist');
    });
  });
});
