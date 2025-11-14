import { Router } from 'express';
import { EventController } from '../controllers/eventController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All event routes require authentication
router.use(authenticate);

router.get('/', EventController.getAll);
router.get('/:id', EventController.validateId, EventController.getById);
router.post('/', EventController.validateCreate, EventController.create);
router.put('/:id', EventController.validateUpdate, EventController.update);
router.delete('/:id', EventController.validateId, EventController.delete);

export default router;