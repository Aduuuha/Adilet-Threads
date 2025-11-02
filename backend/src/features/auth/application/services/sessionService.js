const geoip = require('geoip-lite');
const useragent = require('useragent');
const { Session } = require('../../domain/entities/Session');

class SessionService {
  static dependencies = ['SessionRepository'];
  
  constructor(sessionRepository) {
    this.sessionRepository = sessionRepository;
  }

  async createSession(userId, sessionId, req) {
    const userAgent = req.headers['user-agent'] || 'Unknown';
    const ipAddress = this.getClientIP(req);
    const geo = geoip.lookup(ipAddress);
    const agent = useragent.parse(userAgent);

    const sessionData = {
      userId,
      sessionId,
      userAgent,
      ipAddress,
      country: geo ? geo.country : 'Unknown',
      device: this.getDeviceType(userAgent),
      browser: `${agent.family} ${agent.major}`,
      os: `${agent.os.family} ${agent.os.major}`,
      loginTime: new Date(),
      lastActivity: new Date(),
      isActive: true
    };

    // Check if a session with this sessionId already exists
    const existingSession = await this.sessionRepository.findBySessionId(sessionId);
    
    if (existingSession) {
      // If session exists, update it instead of creating a new one
      const updatedSession = await this.sessionRepository.update(existingSession.id, sessionData);
      return updatedSession;
    }

    const session = new Session(sessionData);
    return await this.sessionRepository.create(session);
  }

  async updateSessionActivity(sessionId) {
    const session = await this.sessionRepository.findBySessionId(sessionId);
    if (session) {
      session.updateActivity();
      await this.sessionRepository.update(session.id, {
        lastActivity: session.lastActivity
      });
    }
  }

  async terminateSession(sessionId) {
    const session = await this.sessionRepository.findBySessionId(sessionId);
    if (session) {
      session.terminate();
      await this.sessionRepository.update(session.id, {
        isActive: false,
        lastActivity: session.lastActivity
      });
    }
  }

  async terminateAllUserSessions(userId) {
    return await this.sessionRepository.deleteByUserId(userId);
  }

  async getUserSessions(userId) {
    return await this.sessionRepository.findByUserId(userId);
  }

  async getActiveSessions() {
    return await this.sessionRepository.findActiveSessions();
  }

  async cleanupExpiredSessions() {
    return await this.sessionRepository.cleanup();
  }

  async getSessionStats() {
    const stats = await this.sessionRepository.getSessionStats();
    const countryStats = await this.sessionRepository.getCountryStats();
    const deviceStats = await this.sessionRepository.getDeviceStats();

    return {
      ...stats,
      byCountry: countryStats,
      byDevice: deviceStats
    };
  }

  async getDashboardStats() {
    const activeSessions = await this.sessionRepository.findActiveSessions();
    const totalSessions = activeSessions.length;
    
    // Group by country
    const countries = {};
    const devices = {};
    const browsers = {};

    activeSessions.forEach(session => {
      // Countries
      countries[session.country] = (countries[session.country] || 0) + 1;
      
      // Devices
      devices[session.device] = (devices[session.device] || 0) + 1;
      
      // Browsers
      browsers[session.browser] = (browsers[session.browser] || 0) + 1;
    });

    return {
      totalActiveSessions: totalSessions,
      topCountries: this.getTopEntries(countries, 5),
      topDevices: this.getTopEntries(devices, 5),
      topBrowsers: this.getTopEntries(browsers, 5)
    };
  }

  getClientIP(req) {
    return req.ip ||
           req.connection.remoteAddress ||
           req.socket.remoteAddress ||
           (req.connection.socket ? req.connection.socket.remoteAddress : null) ||
           '127.0.0.1';
  }

  getDeviceType(userAgent) {
    const ua = userAgent.toLowerCase();
    
    if (/mobile|android|iphone|ipad|tablet|blackberry|opera mini|iemobile/i.test(ua)) {
      if (/tablet|ipad/i.test(ua)) {
        return 'Tablet';
      }
      return 'Mobile';
    }
    
    return 'Desktop';
  }

  getTopEntries(obj, limit) {
    return Object.entries(obj)
      .sort(([,a], [,b]) => b - a)
      .slice(0, limit)
      .map(([name, count]) => ({ name, count }));
  }

  async getSessionHistory(options = {}) {
    const { page = 1, limit = 20, userId = null } = options;
    
    const filters = {};
    if (userId) filters.userId = userId;

    const offset = (page - 1) * limit;
    const sessions = await this.sessionRepository.findAll({
      ...filters,
      limit,
      offset,
      orderBy: 'loginTime',
      order: 'DESC'
    });

    return sessions;
  }

  async getOnlineUsers() {
    const activeSessions = await this.sessionRepository.findActiveSessions();
    const now = new Date();
    const activeThreshold = 5 * 60 * 1000; // 5 minutes

    return activeSessions.filter(session => {
      const lastActivity = new Date(session.lastActivity);
      return (now - lastActivity) < activeThreshold;
    });
  }
}

module.exports = { SessionService };
