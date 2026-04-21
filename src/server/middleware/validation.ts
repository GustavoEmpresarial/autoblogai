import { Request, Response, NextFunction } from 'express';
import { AnyZodObject, ZodError } from 'zod';

export const validate = (schema: AnyZodObject) => async (req: Request, res: Response, next: NextFunction) => {
  try {
    await schema.parseAsync(req.body);
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      return res.status(400).json({
        success: false,
        error: 'Erro de validação',
        details: error.errors.map(e => ({ path: e.path, message: e.message }))
      });
    }
    return res.status(500).json({ success: false, error: 'Erro interno na validação' });
  }
};
