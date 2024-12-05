import { Request, Response, NextFunction } from "express";
import { check, validationResult, ValidationChain } from "express-validator";

export const validateSignIn:
  | ValidationChain[]
  | ((req: Request, res: Response, next: NextFunction) => void)[] = [
  check("email").isEmail().withMessage("Invalid email"),
  check("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];
