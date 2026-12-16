import type {
  Request,
  Response,
  NextFunction,
} from "express";

import type { ZodType } from "zod";

interface ValidationSchemas {
  body?: ZodType;
  params?: ZodType;
  query?: ZodType;
}

export function validate(schemas: ValidationSchemas) {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ): void => {
    try {
      res.locals.validated = {
        body: schemas.body?.parse(req.body),
        params: schemas.params?.parse(req.params),
        query: schemas.query?.parse(req.query),
      };

      next();
    } catch (error: unknown) {
      next(error);
    }
  };
}