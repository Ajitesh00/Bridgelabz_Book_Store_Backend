import sequelize, { DataTypes } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';
const Cart = require('../models/cart')(sequelize, DataTypes);
const Book = require('../models/book')(sequelize, DataTypes);
const Order = require('../models/order')(sequelize, DataTypes);
const User = require('../models/user')(sequelize, DataTypes);
const Admin = require('../models/admin')(sequelize, DataTypes);
const Wishlist = require('../models/wishlist')(sequelize, DataTypes);

Cart.associate && Cart.associate({ User, Book });
Book.associate && Book.associate({ Cart, Wishlist, Order, Admin });
Order.associate && Order.associate({ User, Book });

export const placeOrder = async (userId, role) => {
  const transaction = await sequelize.transaction();
  try {
    if (role !== 'user') {
      return { code: 403, message: 'Only users can place orders', data: {} };
    }

    const cartItems = await Cart.findAll({
      where: { user_id: userId },
      include: [{ model: Book }],
      transaction
    });

    if (cartItems.length === 0) {
      await transaction.rollback();
      return { code: 400, message: 'Cart is empty', data: {} };
    }

    const orderId = uuidv4();
    const orderItems = [];

    for (const item of cartItems) {
      const book = await Book.findByPk(item.book_id, { transaction });

      if (!book || book.quantity < item.quantity) {
        await transaction.rollback();
        return {
          code: 400,
          message: `Insufficient stock for book: ${book?.bookName || 'Unknown'}`,
          data: {}
        };
      }

      // Create order item
      const orderItem = await Order.create({
        order_id: orderId,
        user_id: userId,
        book_id: item.book_id,
        price: item.price,
        quantity: item.quantity,
        total: item.total
      }, { transaction });

      orderItems.push(orderItem);

      // Reduce book quantity
      book.quantity -= item.quantity;
      await book.save({ transaction });
    }

    // Clear cart
    await Cart.destroy({ where: { user_id: userId }, transaction });

    await transaction.commit();
    return {
      code: 200,
      message: 'Order placed successfully',
      data: { orderId, items: orderItems }
    };
  } catch (error) {
    await transaction.rollback();
    console.error('Order Error:', error);
    return { code: 500, message: 'Internal Server Error', data: {} };
  }
};

export const getAllOrders = async (userId, role) => {
  try {
    if (role !== 'user') {
      return { code: 403, message: 'Only users can view orders', data: [] };
    }

    const orders = await Order.findAll({
      where: { user_id: userId },
      include: [
        {
          model: User,
          attributes: ['firstName', 'lastName']
        },
        {
          model: Book,
          attributes: ['bookName', 'author', 'price']
        }
      ]
    });

    if (orders.length === 0) {
      return { code: 404, message: 'No orders found', data: [] };
    }

    const formattedOrders = orders.map(item => ({
      orderItemId: item.id,
      orderId: item.order_id,
      userName: `${item.User.firstName} ${item.User.lastName}`,
      bookName: item.Book.bookName,
      author: item.Book.author,
      quantity: item.quantity,
      discountPrice: item.price,
      total: item.total,
      price: item.Book.price,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt
    }));


    return {
      code: 200,
      message: 'Orders retrieved successfully',
      data: formattedOrders
    };
  } catch (error) {
    console.error('Get Orders Error:', error);
    return { code: 500, message: 'Internal Server Error', data: [] };
  }
};