/** Checks if the request body contains the required fields */
export default function requireBody(fields) {
  return (req, res, next) => {
    if (!req.body) return res.status(400).send("Request body is required.");

    const missing = fields.filter((field) => {
      const value = req.body[field];
      return typeof value !== "string" || value.trim() === "";
    });
    if (missing.length > 0)
      return res.status(400).send(`Missing fields: ${missing.join(", ")}`);

    next();
  };
}
