const createCrudRouter = require('./crudFactory');

module.exports = createCrudRouter('courses', { filterFields: ['category', 'level'] });
