import { Star } from 'lucide-react';
import { api } from '../../lib/api';
import { useAsync } from '../../lib/hooks';

const SOURCE_LABELS = { google: 'Google', facebook: 'Facebook', trustpilot: 'Trustpilot', clutch: 'Clutch' };
const AVATAR_COLORS = ['#4285F4', '#34A853', '#F9AB00', '#A142F4', '#12B5A6', '#EA4335'];

function initials(name) {
    return name
        .split(' ')
        .map((part) => part[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
}

/** "3 weeks ago"-style label for a YYYY-MM-DD review date. */
function timeAgo(date) {
    if (!date) {
        return null;
    }

    const days = Math.max(0, Math.floor((Date.now() - new Date(`${date}T00:00:00`).getTime()) / 86_400_000));
    const units = [
        [365, 'year'],
        [30, 'month'],
        [7, 'week'],
        [1, 'day'],
    ];

    if (days === 0) {
        return 'today';
    }

    const [size, unit] = units.find(([length]) => days >= length);
    const count = Math.floor(days / size);

    return `${count} ${unit}${count === 1 ? '' : 's'} ago`;
}

function GoogleIcon({ className = 'size-5' }) {
    return (
        <svg viewBox="0 0 48 48" className={className} aria-label="Google" role="img">
            <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
            <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
    );
}

function Stars({ rating, className = 'size-3.5' }) {
    return (
        <span className="flex gap-0.5" aria-label={`${rating} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((value) => (
                <Star
                    key={value}
                    className={`${className} ${value <= Math.round(rating) ? 'fill-[#FBBC04] text-[#FBBC04]' : 'fill-neutral-200 text-neutral-200'}`}
                    aria-hidden="true"
                />
            ))}
        </span>
    );
}

function ReviewCard({ item, index }) {
    const when = timeAgo(item.reviewed_at);

    return (
        <figure className="flex w-[290px] shrink-0 flex-col rounded-xl border border-neutral-200 bg-white p-5 text-left shadow-sm md:w-[330px]">
            <figcaption className="flex items-start gap-3">
                <span
                    className="flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                    style={{ backgroundColor: AVATAR_COLORS[index % AVATAR_COLORS.length] }}
                    aria-hidden="true"
                >
                    {initials(item.name)}
                </span>
                <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-neutral-900">{item.name}</span>
                    {item.role && <span className="block truncate text-xs text-neutral-500">{item.role}</span>}
                </span>
                {item.source === 'google' ? (
                    <GoogleIcon className="size-5 shrink-0" />
                ) : (
                    item.source && <span className="shrink-0 text-xs font-semibold text-neutral-500">{SOURCE_LABELS[item.source]}</span>
                )}
            </figcaption>
            <div className="mt-3 flex items-center gap-2">
                <Stars rating={item.rating ?? 5} />
                {when && <span className="text-xs text-neutral-500">{when}</span>}
            </div>
            <blockquote className="mt-3 line-clamp-5 text-sm leading-relaxed text-neutral-700">{item.quote}</blockquote>
        </figure>
    );
}

/**
 * The rating badge is calculated from the published reviews — never typed in —
 * and only says "Google" when it is based on reviews marked as from Google.
 */
function RatingBadge({ items }) {
    const google = items.filter((item) => item.source === 'google');
    const basis = google.length > 0 ? google : items;
    const average = basis.reduce((sum, item) => sum + (item.rating ?? 5), 0) / basis.length;
    const label = google.length > 0 ? `Google reviews from ${google.length} clients` : `From ${items.length} client reviews`;

    return (
        <div className="mx-auto mt-6 inline-flex items-center gap-4 rounded-full border border-neutral-200 bg-white px-6 py-3 shadow-md">
            {google.length > 0 && <GoogleIcon className="size-7" />}
            <span className="text-3xl font-bold text-neutral-900">{average.toFixed(1)}</span>
            <span className="text-left">
                <Stars rating={average} className="size-4" />
                <span className="mt-0.5 block text-xs text-neutral-500">{label}</span>
            </span>
        </div>
    );
}

/**
 * Client reviews managed in the admin panel (Testimonials). Hidden until at
 * least one is published. Three or more scroll as a marquee; fewer sit in a
 * centered row.
 */
export default function Testimonials() {
    const { data } = useAsync((signal) => api.testimonials(signal), []);
    const items = data?.data ?? [];

    if (items.length === 0) {
        return null;
    }

    const scrolling = items.length >= 3;

    return (
        <section className="overflow-hidden bg-[#F4F1EA] py-16 text-center md:py-20">
            <div className="container-site">
                <h2 className="text-2xl font-extrabold uppercase tracking-tight text-neutral-900 md:text-3xl">Don&rsquo;t take our word for it.</h2>
                <RatingBadge items={items} />
            </div>

            {scrolling ? (
                <div className="mt-10 marquee-track flex w-max animate-marquee">
                    {[0, 1].map((copy) => (
                        // Two identical halves let the track loop seamlessly at -50%.
                        <div key={copy} className="flex shrink-0 gap-4 pr-4" aria-hidden={copy === 1}>
                            {[...items, ...items].map((item, index) => (
                                <ReviewCard key={`${item.id}-${index}`} item={item} index={index % items.length} />
                            ))}
                        </div>
                    ))}
                </div>
            ) : (
                <div className="container-site mt-10 flex flex-wrap justify-center gap-4">
                    {items.map((item, index) => (
                        <ReviewCard key={item.id} item={item} index={index} />
                    ))}
                </div>
            )}
        </section>
    );
}
