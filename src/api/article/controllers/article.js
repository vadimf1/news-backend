'use strict';
const antifraud = require("../../../utils/antifraud.js");

const { createCoreController } = require('@strapi/strapi').factories;

module.exports = createCoreController('api::article.article', ({ strapi }) => ({
    async findBySlug(ctx) {
        const { slug } = ctx.params;

        const response = await strapi
            .service('api::article.article')
            .findBySlug(slug);

        if (antifraud(ctx.request.headers)) {
            await strapi
                .service('api::article.article')
                .incrementViews(slug);
        }

        return response;
    },

    async search(ctx) {
        const { filters, search, pageable } = ctx.request.body;

        return await strapi
            .service('api::article.article')
            .search(filters, search, pageable);
    },

    async findByUser(ctx) {
        const { user } = ctx.state;

        if (!user) return ctx.unauthorized('Не авторизован');

        const { filters, pageable } = ctx.request.body;

        return await strapi
            .service('api::article.article')
            .findByUser(filters, pageable, user);
    },

    async findOneByUser(ctx) {
        const { user } = ctx.state;
        const { slug } = ctx.params;
        const { isPublished } = ctx.query;

        if (!user) return ctx.unauthorized('Не авторизован');

        return await strapi
            .service('api::article.article')
            .findOneByUser(slug, isPublished, user);
    },

    async create(ctx) {
        const { user } = ctx.state;
        const data = ctx.request.body;

        if (!user) return ctx.unauthorized('Не авторизован');

        return await strapi
            .service('api::article.article')
            .create(data, user.id);
    },

    async publishById(ctx) {
        const { id } = ctx.params;
        const { user } = ctx.state;
        const data = ctx.request.body;

        if (!user) return ctx.unauthorized('Не авторизован');

        return await strapi
            .service('api::article.article')
            .publishById(id, data, user);
    },

    async updateById(ctx) {
        const { id } = ctx.params;
        const { user } = ctx.state;
        const data = ctx.request.body;

        if (!user) return ctx.unauthorized('Не авторизован');

        return await strapi
            .service('api::article.article')
            .updateById(id, data, user);
    },

    async deleteById(ctx) {
        const { id } = ctx.params;
        const { user } = ctx.state;
        const { isPublished } = ctx.query;

        if (!user) return ctx.unauthorized('Не авторизован');

        return await strapi
            .service('api::article.article')
            .deleteById(id, isPublished, user);
    }
}));