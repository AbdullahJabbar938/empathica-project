module.exports = {
  useForm: () => ({
    register: () => ({}),
    handleSubmit: (callback) => (e) => {
      if (e && e.preventDefault) e.preventDefault();
      return callback({});
    },
    formState: { errors: {}, isSubmitting: false },
    control: {},
    watch: () => ({}),
    setValue: () => {},
    reset: () => {},
    getValues: () => ({}),
  }),
  Controller: ({ render }) => render({ field: {}, fieldState: {} }),
};