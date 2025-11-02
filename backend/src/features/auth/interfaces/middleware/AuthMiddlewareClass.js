const { inject } = require('@container/inject');

class AuthMiddleware {
    userRepository = inject('UserRepository');
    
    constructor() {
      // Create bound version for easier usage
      this.middleware = this.execute.bind(this);
    }
    
    async execute(req, res, next) {
      try {
        if (!req.session || !req.session.userId) {
          return res.status(401).json({ error: 'Authentication required' });
        }
        const user = await this.userRepository.findById(req.session.userId);
        if (!user) {
          console.error('User not found');
          return res.status(401).json({ error: 'User not found' });
        }
        if (!user.canAccess()) {
          console.error('Account is blocked');
          return res.status(403).json({ error: 'Account is blocked' });
        }
        req.user = user;
        next();
      } catch (error) {
        console.error('Auth middleware error:', error);
        res.status(500).json({ error: 'Authentication failed' });
      }
  }
}
module.exports = { AuthMiddleware };