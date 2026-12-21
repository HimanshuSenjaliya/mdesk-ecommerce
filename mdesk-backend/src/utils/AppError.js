/** Error with an HTTP status, turned into a JSON response by the error middleware. */
class AppError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }
}
module.exports = AppError;
