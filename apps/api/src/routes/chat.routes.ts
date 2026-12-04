import { Router } from 'express';
import {
  chatWithAssistant,
  getLatestChatHistory,
} from '../controllers/chat.controller.js';
import { authenticate } from '../middlewares/auth.middleware.js';

const router: Router = Router();

router.get('/history', authenticate, getLatestChatHistory);
router.post('/', authenticate, chatWithAssistant);

export default router;
