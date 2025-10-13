'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::article.article', ({ strapi }) => ({
    async find(ctx) {
        const { category } = ctx.query;

        const articles = await strapi
            .service('api::article.article')
            .findByCategory(category);

        if (!articles) {
            return ctx.notFound('Articles not found');
        }

        return articles;
    },

    async findOne(ctx) {
        const { slug } = ctx.params;

        const article = await strapi
            .service('api::article.article')
            .findBySlug(slug);

        if (!article) {
            return ctx.notFound('Article not found');
        }

        return article;
    },
}));
