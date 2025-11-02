const { Container } = require('./Container');

/**
 * Configure and return a configured DI container using modular system
 * @returns {Promise<Container>} Configured container
 */
async function configureContainer(appModule) {
  const container = new Container();
  await container.loadModule(appModule);

  return container;
}

module.exports = { configureContainer };
