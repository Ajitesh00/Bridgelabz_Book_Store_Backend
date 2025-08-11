import sequelize, { DataTypes } from '../config/database.js';
const User = require('../models/user')(sequelize, DataTypes);
const Customer = require('../models/customer')(sequelize, DataTypes);

Customer.associate && Customer.associate({ User });

// Add customer details
export const addCustomer = async (role, userId, body) => {
  const transaction = await sequelize.transaction();
  try {
    if (role !== 'user') {
      await transaction.rollback();
      return { code: 403, message: 'Only users can add customer details', data: {} };
    }

    const { full_name, mobile_number, address, city, state } = body;

    // Validate input
    if (!address || !city || !state) {
      await transaction.rollback();
      return {
        code: 400,
        message: 'Address, city, and state are required',
        data: {}
      };
    }

    // Check for existing customer record to reuse full_name and mobile_number
    const existingCustomer = await Customer.findOne({
      where: { user_id: userId },
      transaction
    });

    let payload;
    if (existingCustomer) {
      // Reuse existing full_name and mobile_number
      payload = {
        user_id: userId,
        full_name: existingCustomer.full_name,
        mobile_number: existingCustomer.mobile_number,
        address,
        city,
        state
      };
    } else {
      // Require full_name and mobile_number for the first address
      if (!full_name || !mobile_number) {
        await transaction.rollback();
        return {
          code: 400,
          message: 'Full name and mobile number are required for the first address',
          data: {}
        };
      }
      payload = {
        user_id: userId,
        full_name,
        mobile_number,
        address,
        city,
        state
      };
    }

    const customer = await Customer.create(payload, { transaction });

    await transaction.commit();
    return {
      code: 201,
      message: 'Customer address added successfully',
      data: customer
    };
  } catch (error) {
    await transaction.rollback();
    console.error('Add Customer Error:', error);
    return {
      code: 500,
      message: 'Internal Server Error',
      data: {}
    };
  }
};

// Get all customer details for a user
export const getAllCustomers = async (role, userId) => {
  try {
    if (role !== 'user') {
      return { code: 403, message: 'Only users can view customer details', data: [] };
    }

    const customers = await Customer.findAll({
      where: { user_id: userId },
      // include: [
      //   {
      //     model: User,
      //     attributes: ['firstName', 'lastName', 'email'],
      //   },
      // ]
    });

    const formattedCustomers = customers.map(customer => ({
      customerId: customer.id,
      userId: customer.user_id,
      // userName: `${customer.User.firstName} ${customer.User.lastName}`,
      // userEmail: customer.User.email,
      fullName: customer.full_name,
      mobileNumber: customer.mobile_number,
      address: customer.address,
      city: customer.city,
      state: customer.state,
      createdAt: customer.createdAt,
      updatedAt: customer.updatedAt
    }));

    return {
      code: 200,
      message: 'Customer details retrieved successfully',
      data: formattedCustomers
    };
  } catch (error) {
    console.error('Get Customers Error:', error);
    return {
      code: 500,
      message: 'Internal Server Error',
      data: []
    };
  }
};