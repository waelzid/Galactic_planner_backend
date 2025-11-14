import { connectCalendarDB } from '../config/database';
import { CalendarEvent } from '../types';
import { Logger } from '../utils/logger';

export class EventService {
  static async getAllEvents(userId: number): Promise<CalendarEvent[]> {
    try {
      const pool = await connectCalendarDB();
      const result = await pool
        .request()
        .input('userId', userId)
        .query(`
          SELECT id, title, start, [end], description, userId, createdAt, updatedAt
          FROM Events
          WHERE userId = @userId
          ORDER BY start DESC
        `);

      return result.recordset;
    } catch (error) {
      Logger.error('Error fetching events:', error);
      throw error;
    }
  }

  static async getEventById(eventId: number, userId: number): Promise<CalendarEvent | null> {
    try {
      const pool = await connectCalendarDB();
      const result = await pool
        .request()
        .input('eventId', eventId)
        .input('userId', userId)
        .query(`
          SELECT id, title, start, [end], description, userId, createdAt, updatedAt
          FROM Events
          WHERE id = @eventId AND userId = @userId
        `);

      return result.recordset[0] || null;
    } catch (error) {
      Logger.error('Error fetching event:', error);
      throw error;
    }
  }

  static async createEvent(event: CalendarEvent): Promise<CalendarEvent> {
    try {
      const pool = await connectCalendarDB();
      const result = await pool
        .request()
        .input('title', event.title)
        .input('start', event.start)
        .input('end', event.end)
        .input('description', event.description || null)
        .input('userId', event.userId)
        .query(`
          INSERT INTO Events (title, start, [end], description, userId, createdAt, updatedAt)
          OUTPUT INSERTED.*
          VALUES (@title, @start, @end, @description, @userId, GETDATE(), GETDATE())
        `);

      return result.recordset[0];
    } catch (error) {
      Logger.error('Error creating event:', error);
      throw error;
    }
  }

  static async updateEvent(eventId: number, userId: number, updates: Partial<CalendarEvent>): Promise<CalendarEvent | null> {
    try {
      const pool = await connectCalendarDB();
      
      const setClauses: string[] = [];
      const request = pool.request()
        .input('eventId', eventId)
        .input('userId', userId);

      if (updates.title !== undefined) {
        setClauses.push('title = @title');
        request.input('title', updates.title);
      }
      if (updates.start !== undefined) {
        setClauses.push('start = @start');
        request.input('start', updates.start);
      }
      if (updates.end !== undefined) {
        setClauses.push('[end] = @end');
        request.input('end', updates.end);
      }
      if (updates.description !== undefined) {
        setClauses.push('description = @description');
        request.input('description', updates.description);
      }

      if (setClauses.length === 0) {
        return await this.getEventById(eventId, userId);
      }

      setClauses.push('updatedAt = GETDATE()');

      const result = await request.query(`
        UPDATE Events
        SET ${setClauses.join(', ')}
        OUTPUT INSERTED.*
        WHERE id = @eventId AND userId = @userId
      `);

      return result.recordset[0] || null;
    } catch (error) {
      Logger.error('Error updating event:', error);
      throw error;
    }
  }

  static async deleteEvent(eventId: number, userId: number): Promise<boolean> {
    try {
      const pool = await connectCalendarDB();
      const result = await pool
        .request()
        .input('eventId', eventId)
        .input('userId', userId)
        .query(`
          DELETE FROM Events
          WHERE id = @eventId AND userId = @userId
        `);

      return result.rowsAffected[0] > 0;
    } catch (error) {
      Logger.error('Error deleting event:', error);
      throw error;
    }
  }
}
