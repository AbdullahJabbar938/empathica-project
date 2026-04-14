const React = require('react');

// Create a mock store context
let mockState = {};

module.exports = {
  Provider: ({ children, store }) => {
    // Store the store's state for useSelector to access
    if (store) {
      mockState = store.getState();
    }
    return children;
  },
  
  useSelector: (selector) => {
    // Call the selector with our mock state
    return selector ? selector(mockState) : mockState;
  },
  
  useDispatch: () => {
    return () => {}; // Return empty function for dispatch
  },
  
  connect: () => (Component) => Component,
};