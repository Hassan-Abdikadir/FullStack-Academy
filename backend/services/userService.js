import User from '../models/User.js';
import { NotFoundError } from '../utils/exceptions/index.js';

class UserService {
  async getUserById(userId) {
    const user = await User.findById(userId).select('-password');
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return user;
  }

  async updateUser(userId, updateData) {
    const user = await User.findByIdAndUpdate(userId, updateData, {
      returnDocument: 'after',
      runValidators: true,
    }).select('-password');
    
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return user;
  }
}

export default new UserService();
