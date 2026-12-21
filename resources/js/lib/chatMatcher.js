/**
 * Free, rule-based question matching for the chat assistant. Visitor messages
 * are scored against the site's own answers (services, FAQs, general entries)
 * by shared keywords, with a few synonyms so "Google Ads" finds PPC and
 * "how much" finds pricing. No AI and no network call per message.
 */

const STOP_WORDS = new Set(
    'a an the and or but if of to in on at by for with from as is are was were be been being am do does did done can could would should will shall may might must i me my mine we us our you your yours it its this that these those there here what which who whom whose when where why how about into over under than then so too very just also any some much many more most such own same other please hi hello hey tell know need want like get got give help'.split(
        ' ',
    ),
);

// Words people use for the same thing. Values are searched as well, at half weight.
const SYNONYMS = {
    ppc: ['pay', 'per', 'click', 'advertising', 'ads', 'google'],
    ad: ['advertising', 'ppc'],
    ads: ['advertising', 'ppc'],
    adwords: ['google', 'ads', 'ppc'],
    advert: ['advertising'],
    seo: ['search', 'engine', 'optimization', 'ranking'],
    rank: ['seo', 'ranking'],
    ranking: ['seo'],
    optimisation: ['optimization'],
    website: ['web', 'site', 'development'],
    site: ['website', 'web'],
    web: ['website'],
    webpage: ['website'],
    app: ['application', 'web'],
    social: ['media', 'facebook', 'instagram', 'linkedin'],
    fb: ['facebook'],
    insta: ['instagram'],
    ig: ['instagram'],
    logo: ['branding', 'design'],
    brand: ['branding'],
    graphic: ['design'],
    shop: ['ecommerce', 'store', 'shopify'],
    store: ['ecommerce', 'shopify'],
    ecommerce: ['store', 'shopify', 'commerce'],
    online: ['ecommerce', 'web'],
    cost: ['price', 'pricing'],
    price: ['pricing', 'cost'],
    pricing: ['price', 'cost'],
    cheap: ['affordable', 'price'],
    expensive: ['price', 'cost'],
    budget: ['price', 'cost'],
    newsletter: ['email'],
    blog: ['content', 'writing'],
    copywriting: ['content', 'writing'],
    local: ['map', 'maps', 'nearby'],
    map: ['local'],
    maps: ['local'],
};

const stem = (word) => {
    if (word.length > 5 && word.endsWith('ies')) return `${word.slice(0, -3)}y`;
    if (word.length > 5 && word.endsWith('ing')) return word.slice(0, -3);
    if (word.length > 4 && word.endsWith('ed')) return word.slice(0, -2);
    if (word.length > 4 && word.endsWith('es')) return word.slice(0, -2);
    if (word.length > 3 && word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);

    return word;
};

const words = (text) =>
    String(text ?? '')
        .toLowerCase()
        .replace(/e-?commerce/g, 'ecommerce')
        .replace(/pay[\s-]per[\s-]click/g, 'ppc')
        .split(/[^a-z0-9]+/)
        .filter((word) => word.length > 1 && !STOP_WORDS.has(word));

const tokens = (text) => new Set(words(text).map(stem));

/** Visitor tokens with weights: their own words count fully, synonyms half. */
function queryTokens(text) {
    const weights = new Map();

    words(text).forEach((word) => {
        weights.set(stem(word), 1);
        (SYNONYMS[word] ?? SYNONYMS[stem(word)] ?? []).forEach((synonym) => {
            const key = stem(synonym);

            if (!weights.has(key)) {
                weights.set(key, 0.5);
            }
        });
    });

    return weights;
}

export function buildIndex(entries) {
    return entries.map((entry) => ({
        entry,
        question: tokens(entry.question),
        keywords: tokens(`${entry.keywords ?? ''} ${entry.title ?? ''}`),
        answer: tokens(entry.answer.split(/\s+/).slice(0, 60).join(' ')),
    }));
}

function score(query, item) {
    let total = 0;
    let questionHits = 0;

    query.forEach((weight, token) => {
        if (item.keywords.has(token)) total += 3 * weight;
        if (item.question.has(token)) {
            total += 2.5 * weight;
            questionHits += 1;
        }
        if (item.answer.has(token)) total += 0.5 * weight;
    });

    // Prefer entries whose question the visitor's words cover well.
    if (item.question.size > 0) {
        total += (questionHits / item.question.size) * 2;
    }

    return total;
}

const GREETING = /^\s*(hi|hello|hey|hiya|good (morning|afternoon|evening)|greetings|yo|salam|assalam\w*)\b[\s!.?,]*$/i;
const THANKS = /\b(thanks|thank you|thx|ty|appreciate it|great|perfect|awesome|ok(ay)?|cool)\b[\s!.]*$/i;
const BYE = /^\s*(bye|goodbye|see you|that'?s all|no thanks?)\b/i;

// Common questions that are too vague for keywords, mapped straight to an answer.
const INTENTS = [
    { pattern: /\bwhat (do|does) (you|your (company|agency|team)|clickvora\w*|affordable digital\w*) (do|offer)\b|\bwhat (can|could) you (do|help)|\bwho are you\b|\bwhat is this (company|agency|site)\b/i, id: 'services' },
    { pattern: /\bwhere\b.*\b(you|located|based|office|from)\b|\b(are you|located) in the (us|usa)\b/i, id: 'location' },
    { pattern: /\b(talk|speak|chat) (to|with) (a |an )?(human|person|someone|agent|team|representative|sales)\b|\b(call|contact) me\b/i, id: 'get-started' },
];

const MATCH_THRESHOLD = 4;

/**
 * Returns `{ kind, entry?, related }`: kind is "greeting", "thanks", "bye",
 * "answer" (with the best entry) or "unknown". `related` holds up to three
 * other good matches, offered as follow-up questions.
 */
export function findAnswer(index, text) {
    if (GREETING.test(text)) return { kind: 'greeting', related: [] };
    if (BYE.test(text)) return { kind: 'bye', related: [] };
    if (THANKS.test(text) && words(text).length <= 3) return { kind: 'thanks', related: [] };

    const intent = INTENTS.find(({ pattern }) => pattern.test(text));
    const intentEntry = intent && index.find((item) => item.entry.id === intent.id)?.entry;

    if (intentEntry) {
        return { kind: 'answer', entry: intentEntry, related: [] };
    }

    const query = queryTokens(text);

    if (query.size === 0) {
        return { kind: 'unknown', related: [] };
    }

    const ranked = index
        .map((item) => ({ item, value: score(query, item) }))
        .filter((result) => result.value > 0)
        .sort((a, b) => b.value - a.value);

    const best = ranked[0];

    if (!best || best.value < MATCH_THRESHOLD) {
        return { kind: 'unknown', related: ranked.slice(0, 3).map((result) => result.item.entry) };
    }

    const related = ranked
        .slice(1)
        .filter((result) => result.value >= MATCH_THRESHOLD * 0.75 && result.item.entry.question !== best.item.entry.question)
        .slice(0, 3)
        .map((result) => result.item.entry);

    return { kind: 'answer', entry: best.item.entry, related };
}
