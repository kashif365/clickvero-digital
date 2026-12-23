<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="robots" content="noindex, nofollow">
    <title>Not available in your country | {{ $siteName }}</title>
    @include('partials.favicons')
    <style>
        *, *::before, *::after { box-sizing: border-box; }
        html, body { height: 100%; margin: 0; }
        body {
            display: flex; align-items: center; justify-content: center; padding: 24px;
            background: radial-gradient(ellipse at top, #1c1a10 0%, #0a0a0a 60%);
            color: #fff; font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif; text-align: center;
        }
        main { max-width: 520px; }
        img { height: 56px; width: auto; margin-bottom: 36px; }
        .icon {
            display: inline-flex; align-items: center; justify-content: center; width: 72px; height: 72px; margin-bottom: 24px;
            border-radius: 50%; border: 1px solid rgba(255, 188, 11, .35); background: rgba(255, 188, 11, .1); color: #ffbc0b;
        }
        h1 { margin: 0 0 14px; font-size: clamp(26px, 5vw, 34px); line-height: 1.2; }
        p { margin: 0; color: rgba(255, 255, 255, .72); font-size: 17px; line-height: 1.65; }
    </style>
</head>
<body>
    <main>
        <picture>
            <source srcset="{{ asset('assets/img/logo/logo-light.webp') }}" type="image/webp">
            <img src="{{ asset('assets/img/logo/logo-light.png') }}" alt="{{ $siteName }}" width="491" height="135">
        </picture>
        <div>
            <span class="icon" aria-hidden="true">
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/><path d="M4.9 4.9l14.2 14.2"/></svg>
            </span>
        </div>
        <h1>This website isn't available in your country</h1>
        <p>Sorry, {{ $siteName }} can't be accessed from your current location.</p>
    </main>
</body>
</html>
