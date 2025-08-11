import * as OrderService from '../services/order.service.js';

export const placeOrder = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    const result = await OrderService.placeOrder(userId, role);

    res.status(result.code).json({
      code: result.code,
      message: result.message,
      data: result.data
    });
  } catch (error) {
    next(error);
  }
};

export const getAllOrders = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const role = req.user.role;

    const result = await OrderService.getAllOrders(userId, role);

    res.status(result.code).json({
      code: result.code,
      message: result.message,
      data: result.data
    });
  } catch (error) {
    next(error);
  }
};