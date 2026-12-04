import { Router } from 'express';
import { getSkills, createSkill, updateSkill, deleteSkill } from '../controllers/skills.controller.js';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware.js';

const router: Router = Router();

router.get('/', authenticate, getSkills);
router.post('/', authenticate, requireAdmin, createSkill);
router.put('/:id', authenticate, requireAdmin, updateSkill);
router.delete('/:id', authenticate, requireAdmin, deleteSkill);

export default router;
