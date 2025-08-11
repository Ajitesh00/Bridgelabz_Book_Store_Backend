import express from 'express';
import * as bookController from '../controllers/book.controller.js';
import { userAuth } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.get('/', userAuth, bookController.getAllBooks); // User and Admin Route
router.post('/', userAuth, bookController.addBook); // Admin Route

// Search books by query (public - user and admin)
router.get('/search/query', userAuth, bookController.searchBooks);

router.get('/:id', userAuth, bookController.getBookById); // User and Admin Route
router.put('/:id', userAuth, bookController.updateBook); // Admin Route
router.delete('/:id', userAuth, bookController.deleteBook); // Admin Route

export default router;
