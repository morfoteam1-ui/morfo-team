const createCrudRouter = require('./crudFactory');

module.exports = createCrudRouter('articles', { filterFields: ['tag'] });
