class UserService {
  static dependencies = ['UserRepository'];
  
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  async getUserById(id) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new Error('User not found');
    }
    return user;
  }

  async getUserByEmail(email) {
    return await this.userRepository.findByEmail(email);
  }

  async getAllUsers(options = {}) {
    const { page = 1, limit = 10, search = '', role = null, isBlocked = null } = options;
    
    const filters = {};
    if (search) filters.search = search;
    if (role) filters.role = role;
    if (isBlocked !== null) filters.isBlocked = isBlocked;

    const offset = (page - 1) * limit;
    const users = await this.userRepository.findAll({
      ...filters,
      limit,
      offset
    });

    const total = await this.userRepository.count(filters);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    };
  }

  async updateUser(id, updateData) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    // Validate email if it's being updated
    if (updateData.email && updateData.email !== user.email) {
      const existingUser = await this.userRepository.findByEmail(updateData.email);
      if (existingUser) {
        throw new Error('Email already in use');
      }
    }

    const updatedData = {
      ...updateData,
      updatedAt: new Date()
    };

    return await this.userRepository.update(id, updatedData);
  }

  async blockUser(id) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    if (user.isAdmin()) {
      throw new Error('Cannot block admin users');
    }

    return await this.userRepository.block(id);
  }

  async unblockUser(id) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    return await this.userRepository.unblock(id);
  }

  async deleteUser(id) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    if (user.isAdmin()) {
      throw new Error('Cannot delete admin users');
    }

    return await this.userRepository.delete(id);
  }

  async getUserStats() {
    const totalUsers = await this.userRepository.count();
    const activeUsers = await this.userRepository.count({ isBlocked: false });
    const blockedUsers = await this.userRepository.count({ isBlocked: true });
    const adminUsers = await this.userRepository.count({ role: 'admin' });

    return {
      total: totalUsers,
      active: activeUsers,
      blocked: blockedUsers,
      admins: adminUsers
    };
  }

  async searchUsers(query, options = {}) {
    const { limit = 10, offset = 0 } = options;
    
    return await this.userRepository.findAll({
      search: query,
      limit,
      offset
    });
  }

  async getUserProfile(userId) {
    const user = await this.getUserById(userId);
    return user.toSafeJSON();
  }

  async updateUserProfile(userId, profileData) {
    const { firstName, lastName, email } = profileData;
    
    // Validate data
    if (email) {
      this.validateEmail(email);
    }

    return await this.updateUser(userId, {
      firstName,
      lastName,
      email
    });
  }

  validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('Invalid email format');
    }
    return true;
  }
}

module.exports = { UserService };

