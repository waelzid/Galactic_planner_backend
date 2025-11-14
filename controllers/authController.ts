import { Request, Response } from 'express';
import { AuthService } from '../services/authService';
import { Logger } from '../utils/logger';
import { body, validationResult } from 'express-validator';

export class AuthController {
  static validateLogin = [
    body('username').trim().notEmpty().withMessage('Username is required'),
    body('password').notEmpty().withMessage('Password is required'),
  ];

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { username, password } = req.body;

      const user = await AuthService.validateUser({ username, password });

      if (!user) {
        res.status(401).json({ error: 'Invalid credentials' });
        return;
      }

      const token = AuthService.generateToken(user);

      Logger.info(`User logged in: ${user.username}`);

      res.json({
        message: 'Login successful',
        token,
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
        },
      });
    } catch (error) {
      Logger.error('Login error:', error);
      res.status(500).json({ error: 'Login failed' });
    }
  }

  static async verifyToken(req: Request, res: Response): Promise<void> {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ error: 'No token provided' });
        return;
      }

      const token = authHeader.substring(7);
      const decoded = AuthService.verifyToken(token);

      res.json({
        valid: true,
        user: {
          id: decoded.userId,
          username: decoded.username,
          email: decoded.email,
        },
      });
    } catch (error) {
      res.status(401).json({ valid: false, error: 'Invalid token' });
    }
  }
}