import { Router } from 'express';
import { AuthController } from '../controllers/authController';

const router = Router();

router.post('/login', AuthController.validateLogin, AuthController.login);
router.get('/verify', AuthController.verifyToken);

export default router;