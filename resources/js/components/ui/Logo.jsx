import { Link } from 'react-router-dom';
import { useSite } from '../../lib/site';

/**
 * The brand logo. The original artwork has white lettering for dark
 * backgrounds; `tone="dark"` uses the dark-lettered copy for light
 * backgrounds (the white header).
 */
export default function Logo({ className = '', tone = 'light' }) {
    const { name } = useSite();
    const file = tone === 'dark' ? 'logo-dark' : 'logo-light';

    return (
        <Link to="/" aria-label={`${name} — home`} className={`flex shrink-0 items-center ${className}`}>
            <picture>
                <source srcSet={`/assets/img/logo/${file}.webp`} type="image/webp" />
                <img src={`/assets/img/logo/${file}.png`} alt={name} width="491" height="135" className="h-12 w-auto md:h-14" />
            </picture>
        </Link>
    );
}
