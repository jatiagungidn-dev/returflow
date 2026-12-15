declare global {
  namespace Express {
    interface Request {
      validated?: { params?: Record<string, unknown>; body?: unknown };
    }
  }
}

export {};
