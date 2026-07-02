const validate = (schema, source = 'body') => (req, res, next) => {
  const { value, error } = schema.validate(req[source], {
    abortEarly: false,
    errors: { label: 'key' },
    stripUnknown: true, // strip unknown fields to keep inputs clean and prevent unwanted payload parameters
  });

  if (error) {
    error.isJoi = true;
    return next(error);
  }

  req[source] = value;
  next();
};

module.exports = validate;
