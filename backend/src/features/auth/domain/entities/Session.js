class Session {
  constructor({
    id,
    userId,
    sessionId,
    userAgent,
    ipAddress,
    country,
    device,
    browser,
    os,
    loginTime,
    lastActivity,
    isActive = true
  }) {
    this.id = id;
    this.userId = userId;
    this.sessionId = sessionId;
    this.userAgent = userAgent;
    this.ipAddress = ipAddress;
    this.country = country;
    this.device = device;
    this.browser = browser;
    this.os = os;
    this.loginTime = loginTime;
    this.lastActivity = lastActivity;
    this.isActive = isActive;
  }

  updateActivity() {
    this.lastActivity = new Date();
  }

  terminate() {
    this.isActive = false;
    this.lastActivity = new Date();
  }

  getDuration() {
    const now = new Date();
    const start = new Date(this.loginTime);
    return Math.floor((now - start) / 1000 / 60); // minutes
  }

  isExpired(maxAgeMinutes = 1440) { // 24 hours by default
    const now = new Date();
    const lastActivity = new Date(this.lastActivity);
    const diffMinutes = Math.floor((now - lastActivity) / 1000 / 60);
    return diffMinutes > maxAgeMinutes;
  }

  getDeviceInfo() {
    return {
      device: this.device,
      browser: this.browser,
      os: this.os,
      country: this.country
    };
  }

  toJSON() {
    return {
      id: this.id,
      userId: this.userId,
      sessionId: this.sessionId,
      userAgent: this.userAgent,
      ipAddress: this.ipAddress,
      country: this.country,
      device: this.device,
      browser: this.browser,
      os: this.os,
      loginTime: this.loginTime,
      lastActivity: this.lastActivity,
      isActive: this.isActive
    };
  }
}

module.exports = { Session };
