const createCrudRouter = require('./crudFactory');

module.exports = createCrudRouter('slides', { filterFields: ['category', 'organ', 'stain', 'view_type'] });
