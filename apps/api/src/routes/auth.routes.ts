import { Router } from 'express';
import { register, login, me, changePassword } from '../controllers/auth.controller.js';
import { validate } from '../middlewares/validate.js';
import { changePasswordSchema, loginSchema, registerSchema } from '../validators/auth.validator.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router: Router = Router();

router.post('/register', validate(registerSchema), register);
router.post('/login', validate(loginSchema), login);
router.get('/me', authenticate, me);
router.put('/change-password', authenticate, validate(changePasswordSchema), changePassword);

export default router;
