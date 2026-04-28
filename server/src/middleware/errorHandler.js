export const notFound = (req, res) => {
  res.status(404).json({ message: "Route not found." });
};

export const errorHandler = (error, req, res, next) => {
  const statusCode =
    error.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
  const message = error.message || "Internal server error.";

  res.status(statusCode).json({
    message,
    ...(process.env.NODE_ENV !== "production" ? { stack: error.stack } : {})
  });
};
