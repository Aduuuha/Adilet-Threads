class User {
  constructor({
    id,
    email,
    password,
    firstName,
    lastName,
    role = 'user',
    apiKey,
    isBlocked = false,
    createdAt,
    updatedAt
  }) {
    this.id = id;
    this.email = email;
    this.password = password;
    this.firstName = firstName;
    this.lastName = lastName;
    this.role = role;
    this.apiKey = apiKey;
    this.isBlocked = isBlocked;
    this.createdAt = createdAt;
    this.updatedAt = updatedAt;
  }

  isAdmin() {
    return this.role === 'admin';
  }

  getFullName() {
    return `${this.firstName} ${this.lastName}`.trim();
  }

  canAccess() {
    return !this.isBlocked;
  }

  block() {
    this.isBlocked = true;
    this.updatedAt = new Date();
  }

  unblock() {
    this.isBlocked = false;
    this.updatedAt = new Date();
  }

  updateProfile({ firstName, lastName, email }) {
    if (firstName !== undefined) this.firstName = firstName;
    if (lastName !== undefined) this.lastName = lastName;
    if (email !== undefined) this.email = email;
    this.updatedAt = new Date();
  }

  toJSON() {
    return {
      id: this.id,
      email: this.email,
      firstName: this.firstName,
      lastName: this.lastName,
      role: this.role,
      apiKey: this.apiKey,
      isBlocked: this.isBlocked,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }

  toSafeJSON() {
    return {
      id: this.id,
      email: this.email,
      firstName: this.firstName,
      lastName: this.lastName,
      role: this.role,
      isBlocked: this.isBlocked,
      createdAt: this.createdAt
    };
  }
}

module.exports = { User };

