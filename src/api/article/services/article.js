'use strict';
const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::article.article', ({ strapi }) => ({

    async incrementViews(id) {
        await strapi.db.connection('articles').where({ id }).increment('views', 1);
    },

    formateDate(date) {
        const formatedDate = new Date(date);
        const parts = new Intl.DateTimeFormat("ru-RU", {
            day: "numeric",
            month: "long",
            hour: "2-digit",
            minute: "2-digit",
        }).formatToParts(formatedDate);

        const day = parts.find(p => p.type === "day").value;
        const month = parts.find(p => p.type === "month").value;
        const hour = parts.find(p => p.type === "hour").value;
        const minute = parts.find(p => p.type === "minute").value;

        return `${day} ${month} в ${hour}:${minute}`;
    },

    formatResponse(entity) {
        const baseUrl = 'http://localhost:1337';

        const cover =
            entity.coverImage?.url ||
            entity.coverImage?.data?.attributes?.url ||
            null;

        return {
            id: entity.id,
            title: entity.title,
            excerpt: entity.excerpt,
            slug: entity.slug,
            content: entity.content,
            isFeatured: entity.isFeatured,
            views: entity.views,
            readingTime: entity.readingTime,
            publishedAt: this.formateDate(entity.publishedAt),
            image: cover ? `${baseUrl}${cover}` : null,
            category: entity.category?.name || null,
            author: entity.author?.username || null,
        };
    },

    async findBySlug(slug) {
        const results = await strapi.documents('api::article.article').findMany({
            status: 'published',
            filters: { slug },
            populate: ['category', 'author', 'coverImage'],
            limit: 1,
        });

        const article = results[0];
        if (!article) return null;

        await this.incrementViews(article.id);

        return this.formatResponse({
            ...article
        });
    },

    async findByCategory(category) {
        let results = [];

        if (category === 'vse') {
            results = await strapi.documents('api::article.article').findMany({
                status: 'published',
                populate: ['category', 'author', 'coverImage'],
            });
        } else {
            results = await strapi.documents('api::article.article').findMany({
                status: 'published',
                filters: {
                    category: { slug: category },
                },
                populate: ['category', 'author', 'coverImage'],
            });
        }

        return results.map((result) => this.formatResponse(result));
    }
}));
