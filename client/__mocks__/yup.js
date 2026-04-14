// Simple chainable mock
const createChainableMock = () => {
  const mock = () => mock;
  mock.email = () => mock;
  mock.required = () => mock;
  mock.min = () => mock;
  mock.max = () => mock;
  mock.matches = () => mock;
  mock.default = () => mock;
  mock.oneOf = () => mock;
  mock.test = () => mock;
  return mock;
};

module.exports = {
  object: () => ({
    shape: () => ({
      validate: () => Promise.resolve({}),
      cast: () => ({}),
    }),
  }),
  string: createChainableMock,
  boolean: createChainableMock,
  number: createChainableMock,
  date: createChainableMock,
  array: () => ({
    of: () => createChainableMock(),
  }),
  mixed: createChainableMock,
};