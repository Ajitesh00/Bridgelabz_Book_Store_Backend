import HttpStatus from 'http-status-codes';
import * as CustomerService from '../services/customer.service.js';

// Add customer details
export const addCustomer = async (req, res, next) => {
  try {
    const role = req.user.role;
    const userId = req.user.id;

    const data = await CustomerService.addCustomer(role, userId, req.body);

    res.status(data.code).json({
      code: data.code,
      message: data.message,
      data: data.data
    });
  } catch (error) {
    next(error);
  }
};

// Get all customer details
export const getAllCustomers = async (req, res, next) => {
  try {
    const role = req.user.role;
    const userId = req.user.id;

    const data = await CustomerService.getAllCustomers(role, userId);

    res.status(data.code).json({
      code: data.code,
      message: data.message,
      data: data.data
    });
  } catch (error) {
    next(error);
  }
};