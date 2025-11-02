const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { User } = require('@features/user/domain/entities/User');
const { inject } = require('@container/inject');

class AuthService {
  userRepository = inject('UserRepository');

  async register(userData) {
    const { email, password, firstName, lastName, role = 'user' } = userData;

    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(email);
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Hash password
    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Generate API key
    const apiKey = this.generateApiKey();

    // Create user
    const user = new User({
      email,
      password: hashedPassword,
      firstName,
      lastName,
      role,
      apiKey,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    return await this.userRepository.create(user);
  }

  async login(email, password) {
    const user = await this.userRepository.findByEmail(email);
    if (!user) {
      throw new Error('Invalid credentials');
    }

    if (!user.canAccess()) {
      throw new Error('Account is blocked');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    return user;
  }

  async authenticateByApiKey(apiKey) {
    const user = await this.userRepository.findByApiKey(apiKey);
    if (!user) {
      throw new Error('Invalid API key');
    }

    if (!user.canAccess()) {
      throw new Error('Account is blocked');
    }

    return user;
  }

  async changePassword(userId, currentPassword, newPassword) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const isCurrentPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isCurrentPasswordValid) {
      throw new Error('Current password is incorrect');
    }

    const saltRounds = 12;
    const hashedNewPassword = await bcrypt.hash(newPassword, saltRounds);

    await this.userRepository.update(userId, { 
      password: hashedNewPassword,
      updatedAt: new Date()
    });

    return true;
  }

  async regenerateApiKey(userId) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    const newApiKey = this.generateApiKey();
    await this.userRepository.update(userId, { 
      apiKey: newApiKey,
      updatedAt: new Date()
    });

    return newApiKey;
  }

  generateApiKey() {
    return `ak_${uuidv4().replace(/-/g, '')}`;
  }

  validatePassword(password) {
    if (password.length < 8) {
      throw new Error('Password must be at least 8 characters long');
    }
    
    if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password)) {
      throw new Error('Password must contain at least one uppercase letter, one lowercase letter, and one number');
    }
    
    return true;
  }

  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('Invalid email format');
    }
    return true;
  }
}

module.exports = { AuthService };
