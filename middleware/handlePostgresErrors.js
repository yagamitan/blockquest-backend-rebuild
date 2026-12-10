const ERRORS = {
  INVALID_TYPE: "22P02",
  NUMERIC_VALUE_OUT_OF_RANGE: "22003",
  UNIQUE_VIOLATION: "23505",
  FOREIGN_KEY_VIOLATION: "23503",
};

/** Uses PostgreSQL error codes to send slightly better error messages */
export default function handlePostgresErrors(err, req, res, next) {
  switch (err.code) {
    case ERRORS.INVALID_TYPE:
    case ERRORS.NUMERIC_VALUE_OUT_OF_RANGE:
      return res.status(400).send("Invalid value provided.");
    case ERRORS.FOREIGN_KEY_VIOLATION:
    case ERRORS.UNIQUE_VIOLATION:
      return res.status(400).send("This value conflicts with existing data.");
    default:
      next(err);
  }
}
