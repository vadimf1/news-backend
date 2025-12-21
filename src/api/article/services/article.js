'use strict';

const NotFoundException = require("../../../utils/exceptions/NotFoundException");
const ForbiddenException = require("../../../utils/exceptions/ForbiddenException");
const findArticleDto = require("../dto/findArticleDto");
const findArticlesDto = require("../dto/findArticlesDto");
const findUserArticleDto = require("../dto/findUserArticleDto");

const { createCoreService } = require('@strapi/strapi').factories;

const DEFAULT_COVER_IMAGE_ID = 15;

module.exports = createCoreService('api::article.article', ({ strapi }) => ({

    async incrementViews(slug) {
        await strapi.db.connection('articles').where({ slug }).increment('views', 1);
    },

    async findBySlug(slug) {
        const article = await strapi.documents('api::article.article').findFirst({
            filters: { slug },
            status: 'published',
            populate: ['category', 'author', 'coverImage'],
        });

        if (!article) {
            throw new NotFoundException('Статья не найдена');
        }

        return findArticleDto(article);
    },

    async search(filters, search, pageable) {
        const { limit, page, sort } = pageable;

        const query = {
            status: 'published',
            filters: this.formatFilters(filters, search),
            populate: ['category', 'author', 'coverImage'],
            limit: limit,
            start: page * limit,
        };

        if (sort) {
            query.sort = [`${sort.field}:${sort.direction}`];
        }

        const total = await strapi.documents('api::article.article').count(query);
        const data = await strapi.documents('api::article.article').findMany(query);

        return {
            pagination: {
                page: page,
                totalPage: Math.ceil(total / limit),
            },
            results: data.map((entity) => findArticlesDto(entity)),
        };
    },

    async findByUser(filters, pageable, user) {
        const { limit, page, sort } = pageable;

        const query = {
            status: filters.status,
            populate: ['category', 'author', 'coverImage'],
            limit: limit,
            start: page * limit,
        };

        if (sort) {
            query.sort = [`${sort.field}:${sort.direction}`];
        }

        if (filters.search) {
            query.filters = {
                title: {
                    $containsi: filters.search
                }
            }
        }

        if (user.role.type !== 'editor') {
            query.filters = {
                ...query.filters,
                author: {
                    user: {
                        id: { $eq: user.id },
                    },
                },
            };
        }

        const total = await strapi.documents('api::article.article').count(query);
        const data = await strapi.documents('api::article.article').findMany(query);

        return {
            pagination: {
                page: page,
                totalPage: Math.ceil(total / limit),
                total: total,
            },
            results: data.map((entity) => findArticlesDto(entity)),
        };
    },

    async findOneByUser(slug, isPublished, user) {
        const query = {
            filters: { slug },
            populate: ['category', 'author', 'coverImage'],
        };

        if (user.role.type !== 'editor') {
            query.author = {
                user: {
                    id: { $eq: user.id },
                },
            };
        }

        query.status = isPublished === "true" ? 'published' : 'draft';

        const article = await strapi.documents('api::article.article').findFirst(query);

        if (!article) {
            throw new NotFoundException('Статья не найдена');
        }

        return findUserArticleDto(article);
    },

    async create(data, userId) {
        const author = await strapi.documents('api::author.author').findFirst({
            filters: {
                user: { id: userId }
            }
        });

        if (!author) {
            throw new NotFoundException('Автор не найден');
        }

        const categoryService = strapi.service("api::category.category");
        const category = await categoryService.findBySlug(data.categorySlug);


        await strapi.documents('api::article.article').create({
            data: {
                title: data.title,
                excerpt: data.excerpt,
                content: data.content,
                category: {
                    set: [category.documentId]
                },
                coverImage: {
                    set: [data.imageId ?? DEFAULT_COVER_IMAGE_ID],
                },
                author: {
                    set: [author.id],
                },
            },
            status: 'draft'
        });
        return { success: true };
    },

    async checkArticleOwner(documentId, userId) {
        const article = await strapi.documents('api::article.article').findOne({
            documentId,
            populate: ['author.user']
        });

        if (!article) {
            throw new NotFoundException('Статья не найдена');
        }

        const ownerId = article.author?.user?.id;
        if (ownerId !== userId) {
            throw new ForbiddenException("У вас нет прав доступа к данной статье");
        }

        return article;
    },

    async deleteById(documentId, isPublished, user) {
        if (user.role.type !== 'editor') {
            await this.checkArticleOwner(documentId, user.id);
        }

        if (isPublished === "true") {
            await strapi.documents('api::article.article').unpublish({
                documentId
            });
        } else {
            await strapi.documents('api::article.article').delete({
                documentId
            });
        }
        return { success: true };
    },

    async prepareArticleUpdate(documentId, data, user) {
        if (user.role.type !== 'editor') {
            await this.checkArticleOwner(documentId, user.id);
        }

        const categoryService = strapi.service("api::category.category");
        const category = await categoryService.findBySlug(data.categorySlug);

        const updateData = {
            title: data.title,
            excerpt: data.excerpt,
            content: data.content,
            category: {
                set: [category.documentId],
            },
            coverImage: { set: [data.imageId] }
        };

        return updateData;
    },

    async updateById(documentId, data, user) {
        const updateData = await this.prepareArticleUpdate(documentId, data, user);

        await strapi.documents('api::article.article').update({
            documentId,
            data: updateData
        });

        return { success: true };
    },

    async publishById(documentId, data, user) {
        const updateData = await this.prepareArticleUpdate(documentId, data, user);

        await strapi.documents('api::article.article').update({
            documentId,
            status: 'published',
            data: updateData
        });

        return { success: true };
    },

    formatFilters(filters, search) {
        const transformedFilters = {};

        if (Object.keys(filters).length === 0 && !search) {
            return { isFeatured: { $eq: true }};
        }

        if (filters.category === "vse") return {};

        if (filters.category) {
            transformedFilters.category = {
                slug: { $eq: filters.category },
            };
        }

        if (search) {
            transformedFilters.title = {
                $containsi: search
            };
        }
        return transformedFilters;
    },
}));