import { connectAuthDB } from '../config/database';
import { LoginCredentials, User } from '../types';
import bcrypt from 'bcrypt';
import jwt, { Secret } from 'jsonwebtoken';
import { Logger } from '../utils/logger';

export class AuthService {
  static async validateUser(credentials: LoginCredentials): Promise<User | null> {
    try {
      const pool = await connectAuthDB();
      const result = await pool
        .request()
        .input('username', credentials.username)
        .query(`
          SELECT id, username, email, password_hash 
          FROM Users 
          WHERE username = @username
        `);

      if (result.recordset.length === 0) {
        return null;
      }

      const user = result.recordset[0];
      const isValidPassword = await bcrypt.compare(credentials.password, user.password_hash);

      if (!isValidPassword) {
        return null;
      }

      return {
        id: user.id,
        username: user.username,
        email: user.email,
      };
    } catch (error) {
      Logger.error('Error validating user:', error);
      throw error;
    }
  }

  static generateToken(user: User): string {
    const payload = {
      userId: user.id,
      username: user.username,
      email: user.email,
    };

    const secret: Secret = process.env.JWT_SECRET ?? 'fallback_secret';
    const options: jwt.SignOptions = { expiresIn: (process.env.JWT_EXPIRES_IN ?? '7d') as unknown as jwt.SignOptions['expiresIn'] };

    return jwt.sign(payload, secret, options);
  }

  static verifyToken(token: string): any {
    try {
      const secret = process.env.JWT_SECRET || 'fallback_secret';
      return jwt.verify(token, secret);
    } catch (error) {
      Logger.error('Token verification failed:', error);
      throw error;
    }
  }
}