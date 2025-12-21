'use strict';

const NotFoundException = require('../../../utils/exceptions/NotFoundException');
const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::category.category', ({ strapi }) => ({
    async findBySlug(slug) {
        const category = await strapi.documents('api::category.category').findFirst({
            filters: { slug },
            status: "published",
        });

        if (!category) {
            throw new NotFoundException("Category not found");
        }

        return category;
    },
}));
