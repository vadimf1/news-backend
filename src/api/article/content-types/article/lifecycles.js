const slugify = require("slugify");

function getWordCount(content) {
    if (!content) return 0;

    let parsed = content;
    if (typeof content === 'string') {
        try {
            parsed = JSON.parse(content);
        } catch {
            return content.trim().split(/\s+/).length;
        }
    }

    if (Array.isArray(parsed)) {
        const allTexts = parsed
            .map(block =>
                block.children ? block.children.map(ch => ch.text).join(' ') : ''
            )
            .join(' ');

        return allTexts.trim().split(/\s+/).filter(Boolean).length;
    }

    return 0;
}

function generateSlug(title) {
    if (!title) return null;

    return slugify(title, {
        lower: true,
        strict: true,
        trim: true,
    });
}

module.exports = {
    async beforeCreate(event) {
        const { data } = event.params;

        if (!data) return;

        if (data.content) {
            const words = getWordCount(data.content);
            data.readingTime = Math.max(1, Math.ceil(words / 200));
        }

        if (data.title) {
            data.slug = generateSlug(data.title);
        }
    },

    async beforeUpdate(event) {
        const { data, where } = event.params;

        if (!data) return;

        if (data.content) {
            const words = getWordCount(data.content);
            data.readingTime = Math.max(1, Math.ceil(words / 200));
        }

        if (data.title) {
            data.slug = generateSlug(data.title);
        }
    },
};
