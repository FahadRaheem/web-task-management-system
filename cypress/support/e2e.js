// Import custom commands
import './commands';

// Suppress uncaught exception errors from the app
// (React dev mode sometimes throws benign errors)
Cypress.on('uncaught:exception', (err) => {
  // Return false to prevent Cypress failing the test
  if (err.message.includes('ResizeObserver') || err.message.includes('hydrat')) {
    return false;
  }
});
