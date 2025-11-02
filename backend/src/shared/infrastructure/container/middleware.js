/**
 * Express middleware for DI container request context
 */
function containerMiddleware(container) {
  return (req, res, next) => {
    // Create request context
    const requestId = req.sessionID || req.ip || Date.now().toString();
    const context = container.createRequestContext(requestId);
    
    // Attach context to request
    req.container = container;
    req.diContext = context;
    
    // Cleanup on response finish
    res.on('finish', () => {
      container.clearRequestContext(context);
    });
    
    res.on('close', () => {
      container.clearRequestContext(context);
    });
    
    next();
  };
}

module.exports = { containerMiddleware };
