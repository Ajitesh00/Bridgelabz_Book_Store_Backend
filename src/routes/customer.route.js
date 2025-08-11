import express from 'express';
import * as customerController from '../controllers/customer.controller.js';
import { userAuth } from '../middlewares/auth.middleware.js';

const router = express.Router();

router.post('/', userAuth, customerController.addCustomer); // Add customer details
router.get('/', userAuth, customerController.getAllCustomers); // Get all customer details

export default router;