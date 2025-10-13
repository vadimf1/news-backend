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
            .map(block => (block.children ? block.children.map(ch => ch.text).join(' ') : ''))
            .join(' ');
        return allTexts.trim().split(/\s+/).filter(Boolean).length;
    }

    return 0;
}

module.exports = {
    async beforeCreate(event) {
        const { data } = event.params;
        if (data && data.content) {
            const words = getWordCount(data.content);
            data.readingTime = Math.max(1, Math.ceil(words / 200));
        }
    },

    async beforeUpdate(event) {
        const { data } = event.params;
        if (data && data.content) {
            const words = getWordCount(data.content);
            data.readingTime = Math.max(1, Math.ceil(words / 200));
        }
    },
};
