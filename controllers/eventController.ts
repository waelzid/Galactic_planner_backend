import { Response } from 'express';
import { AuthRequest } from '../types';
import { EventService } from '../services/eventService';
import { Logger } from '../utils/logger';
import { body, param, validationResult } from 'express-validator';

export class EventController {
  static validateCreate = [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('start').isISO8601().withMessage('Valid start date is required'),
    body('end').isISO8601().withMessage('Valid end date is required'),
    body('description').optional().trim(),
  ];

  static validateUpdate = [
    param('id').isInt().withMessage('Valid event ID is required'),
    body('title').optional().trim().notEmpty().withMessage('Title cannot be empty'),
    body('start').optional().isISO8601().withMessage('Valid start date is required'),
    body('end').optional().isISO8601().withMessage('Valid end date is required'),
    body('description').optional().trim(),
  ];

  static validateId = [
    param('id').isInt().withMessage('Valid event ID is required'),
  ];

  static async getAll(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const events = await EventService.getAllEvents(req.user.id);
      res.json(events);
    } catch (error) {
      Logger.error('Error fetching events:', error);
      res.status(500).json({ error: 'Failed to fetch events' });
    }
  }

  static async getById(req: AuthRequest, res: Response): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const eventId = parseInt(req.params.id);
      const event = await EventService.getEventById(eventId, req.user.id);

      if (!event) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }

      res.json(event);
    } catch (error) {
      Logger.error('Error fetching event:', error);
      res.status(500).json({ error: 'Failed to fetch event' });
    }
  }

  static async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const { title, start, end, description } = req.body;

      const event = await EventService.createEvent({
        title,
        start: new Date(start),
        end: new Date(end),
        description,
        userId: req.user.id,
      });

      Logger.info(`Event created: ${event.id} by user ${req.user.id}`);
      res.status(201).json(event);
    } catch (error) {
      Logger.error('Error creating event:', error);
      res.status(500).json({ error: 'Failed to create event' });
    }
  }

  static async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const eventId = parseInt(req.params.id);
      const updates = { ...req.body };

      if (updates.start) updates.start = new Date(updates.start);
      if (updates.end) updates.end = new Date(updates.end);

      const event = await EventService.updateEvent(eventId, req.user.id, updates);

      if (!event) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }

      Logger.info(`Event updated: ${eventId} by user ${req.user.id}`);
      res.json(event);
    } catch (error) {
      Logger.error('Error updating event:', error);
      res.status(500).json({ error: 'Failed to update event' });
    }
  }

  static async delete(req: AuthRequest, res: Response): Promise<void> {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      if (!req.user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
      }

      const eventId = parseInt(req.params.id);
      const deleted = await EventService.deleteEvent(eventId, req.user.id);

      if (!deleted) {
        res.status(404).json({ error: 'Event not found' });
        return;
      }

      Logger.info(`Event deleted: ${eventId} by user ${req.user.id}`);
      res.json({ message: 'Event deleted successfully' });
    } catch (error) {
      Logger.error('Error deleting event:', error);
      res.status(500).json({ error: 'Failed to delete event' });
    }
  }
}