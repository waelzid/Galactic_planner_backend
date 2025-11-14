import { Request } from 'express';

export interface CalendarEvent {
  id?: number;
  title: string;
  start: Date;
  end: Date;
  description?: string;
  userId: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface User {
  id: number;
  username: string;
  email: string;
}

export interface AuthRequest extends Request {
  user?: User;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface JWTPayload {
  userId: number;
  username: string;
  email: string;
}