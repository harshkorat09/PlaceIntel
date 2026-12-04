import { Router } from 'express';
import { getBranches, createBranch, updateBranch, deleteBranch } from '../controllers/branch.controller.js';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware.js';

const router: Router = Router();

router.get('/', getBranches);
router.post('/', authenticate, requireAdmin, createBranch);
router.put('/:id', authenticate, requireAdmin, updateBranch);
router.delete('/:id', authenticate, requireAdmin, deleteBranch);

export default router;
