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

export const validateSignUp:
  | ValidationChain[]
  | ((req: Request, res: Response, next: NextFunction) => void)[] = [
  check("firstName").notEmpty().withMessage("First name is required"),
  check("lastName").notEmpty().withMessage("Last name is required"),
  check("birthDate").isISO8601().withMessage("Invalid birth date"),
  check("gender")
    .isIn(["male", "female", "other"])
    .withMessage("Invalid gender"),
  check("address").notEmpty().withMessage("Address is required"),
  check("email").isEmail().withMessage("Invalid email"),
  check("phone").isMobilePhone("any").withMessage("Invalid phone number"),
  check("role").notEmpty().withMessage("Role is required"),
  check("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
  check("socials")
    .optional()
    .isString()
    .withMessage("Socials must be a string"),
  check("walletAddress")
    .optional()
    .isString()
    .withMessage("Wallet address must be a string"),
  (req: Request, res: Response, next: NextFunction) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  },
];
