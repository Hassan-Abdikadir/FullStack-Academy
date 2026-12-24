import User from '../models/User.js';
import { ValidationError, NotFoundError } from '../utils/exceptions/index.js';

class AuthService {
  async findByEmail(email) {
    return await User.findOne({ email });
  }

  async createUser(userData) {
    const existingUser = await this.findByEmail(userData.email);
    if (existingUser) {
      throw new ValidationError('User with this email already exists');
    }
    const user = await User.create(userData);
    return user;
  }
}

export default new AuthService();
