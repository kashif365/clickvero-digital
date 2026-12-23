@extends('admin.layouts.admin')

@section('title', 'Website Access by Country')

@push('styles')
    <style>
        .ca-summary { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-bottom: 14px; }
        .ca-box { border-radius: 10px; padding: 14px 16px; border: 1px solid; font-size: 14px; line-height: 1.55; }
        .ca-box strong { display: block; font-size: 12px; letter-spacing: .04em; text-transform: uppercase; margin-bottom: 4px; }
        .ca-box-open { background: #ecfdf3; border-color: #a7e3bf; color: #14532d; }
        .ca-box-open strong { color: #15803d; }
        .ca-box-blocked { background: #fef2f2; border-color: #f5b5b5; color: #7f1d1d; }
        .ca-box-blocked strong { color: #dc2626; }
        .ca-box-list { max-height: 4.7em; overflow-y: auto; }
        .ca-help { background: #fffbea; border: 1px solid #f6df8f; border-radius: 10px; padding: 11px 16px; font-size: 14px; color: #3f3a24; margin-bottom: 16px; }
        .ca-help .ca-green { color: #15803d; font-weight: 700; }
        .ca-help .ca-red { color: #dc2626; font-weight: 700; }
        .ca-note { display: flex; gap: 10px; align-items: flex-start; border-radius: 10px; padding: 11px 16px; font-size: 14px; margin-bottom: 14px; }
        .ca-note i { margin-top: 3px; }
        .ca-note-info { background: #eff6ff; border: 1px solid #bfdbfe; color: #1e3a8a; }
        .ca-note-warn { background: #fff7ed; border: 1px solid #fdba74; color: #7c2d12; }
        .ca-note-db { background: #fff; border: 1px solid var(--admin-border); color: var(--admin-text); align-items: center; }
        .ca-note-db > div { flex: 1; }
        .ca-db-form .admin-btn { padding: 7px 14px; white-space: nowrap; }
        .ca-toolbar { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin-bottom: 12px; }
        .ca-toolbar .admin-form-control { width: auto; flex: 1 1 220px; min-width: 0; }
        .ca-tabs { display: inline-flex; border: 1px solid var(--admin-border); border-radius: 999px; overflow: hidden; }
        .ca-tabs button { border: 0; background: #fff; padding: 7px 14px; font-size: 13px; font-weight: 600; color: var(--admin-text); cursor: pointer; }
        .ca-tabs button + button { border-left: 1px solid var(--admin-border); }
        .ca-tabs button.is-active { background: var(--admin-primary); color: #fff; }
        .ca-bulk { margin-left: auto; display: flex; gap: 8px; flex-wrap: wrap; }
        .ca-bulk button { background: #fff; border-radius: 6px; padding: 6px 12px; font-size: 13px; font-weight: 600; cursor: pointer; }
        .ca-bulk .ca-open-all { border: 1px solid #16a34a; color: #15803d; }
        .ca-bulk .ca-block-all { border: 1px solid #dc2626; color: #dc2626; }
        .ca-table-wrap { max-height: 62vh; overflow: auto; border: 1px solid var(--admin-border); border-radius: 10px; }
        .ca-table { width: 100%; border-collapse: collapse; font-size: 14.5px; }
        .ca-table th { position: sticky; top: 0; z-index: 1; background: var(--admin-primary); color: #fff; text-align: left; font-size: 13px; font-weight: 700; padding: 12px 16px; }
        .ca-table td { padding: 10px 16px; border-top: 1px solid var(--admin-border); vertical-align: middle; }
        .ca-table tbody tr:hover td { background: #f8fafc; }
        .ca-table .ca-num { width: 56px; color: #94a3b8; font-size: 12.5px; }
        .ca-table .ca-region { color: #64748b; font-size: 13px; }
        .ca-table .ca-access { width: 190px; }
        .ca-table .ca-sub { display: none; color: #64748b; font-size: 12.5px; }
        .ca-table tr.is-changed td:first-child { box-shadow: inset 3px 0 0 var(--admin-accent); }
        .ca-you { display: inline-block; margin-left: 8px; padding: 1px 8px; border-radius: 999px; background: #e0e7ff; color: #3730a3; font-size: 11.5px; font-weight: 700; }
        /* position: relative keeps the hidden checkbox inside the scrolling table; without it the
           250 checkboxes escape the box and stretch the page far below the content. */
        .ca-switch { position: relative; display: inline-flex; align-items: center; gap: 10px; cursor: pointer; user-select: none; margin: 0; }
        .ca-switch input { position: absolute; top: 0; left: 0; opacity: 0; width: 1px; height: 1px; margin: 0; }
        .ca-track { position: relative; width: 36px; height: 20px; border-radius: 999px; background: #dc2626; transition: background .15s; flex-shrink: 0; }
        .ca-track::after { content: ""; position: absolute; top: 3px; left: 3px; width: 14px; height: 14px; border-radius: 50%; background: #fff; transition: transform .15s; }
        .ca-switch input:checked + .ca-track { background: #16a34a; }
        .ca-switch input:checked + .ca-track::after { transform: translateX(16px); }
        .ca-switch input:focus-visible + .ca-track { outline: 2px solid var(--admin-primary); outline-offset: 2px; }
        .ca-state { font-size: 13px; font-weight: 700; color: #dc2626; }
        .ca-switch input:checked ~ .ca-state { color: #15803d; }
        .ca-empty td { text-align: center; color: #64748b; padding: 28px; }
        .ca-savebar { position: sticky; bottom: 0; z-index: 2; display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: flex-end; margin: 16px -24px -24px; padding: 14px 24px; background: #fff; border-top: 1px solid var(--admin-border); border-radius: 0 0 12px 12px; }
        .ca-savebar .ca-dirty { margin-right: auto; font-size: 14px; font-weight: 600; color: #b45309; }
        .ca-credit { margin-top: 10px; font-size: 12px; color: #94a3b8; }
        @media (max-width: 767px) {
            .ca-summary { grid-template-columns: 1fr; }
            .ca-table .ca-region-col { display: none; }
            .ca-table .ca-sub { display: block; }
            .ca-table .ca-access { width: auto; }
            .ca-table .ca-num { width: 36px; padding-right: 4px; }
            .ca-bulk { margin-left: 0; }
            .ca-savebar { margin: 16px -16px -16px; padding: 12px 16px; }
        }
    </style>
@endpush

@section('content')
    @php
        $yourCountryBlocked = $yourCountry && in_array($yourCountry, $blocked, true);
    @endphp

    @unless ($databaseReady)
        <div class="ca-note ca-note-warn">
            <i class="fa-solid fa-triangle-exclamation"></i>
            <div>
                <strong>The country database isn't installed, so no one is blocked yet.</strong>
                Press <strong>Update now</strong> below to download it.
            </div>
        </div>
    @endunless

    <div class="ca-note ca-note-info">
        <i class="fa-solid fa-circle-info"></i>
        <div>
            @if ($yourCountryName)
                You're browsing from <strong>{{ $yourCountryName }}</strong>.
            @endif
            The admin panel is never blocked, so you can always sign in here and change these settings.
            Visitors whose country can't be detected are let through.
        </div>
    </div>

    <div class="ca-note ca-note-db">
        <i class="fa-solid fa-database"></i>
        <div>
            @if ($databaseBuiltAt)
                Country data from <strong>{{ $databaseBuiltAt->format('M j, Y') }}</strong>.
                @if ($databaseStale)
                    It's over a month old, so a newer copy is downloading in the background; reload this page in a minute.
                @else
                    It updates itself when you open this page and it's over a month old.
                @endif
            @else
                No country data yet.
            @endif
        </div>
        <form method="POST" action="{{ route('admin.country-access.database') }}" class="ca-db-form" onsubmit="this.querySelector('button').disabled = true; this.querySelector('button').textContent = 'Updating…';">
            @csrf
            <button type="submit" class="admin-btn admin-btn-outline"><i class="fa-solid fa-rotate"></i> Update now</button>
        </form>
    </div>

    <div class="admin-card">
        <form method="POST" action="{{ route('admin.country-access.update') }}" id="countryForm">
            @csrf
            @method('PUT')
            <div id="blockedInputs"></div>

            <div class="ca-summary">
                <div class="ca-box ca-box-open">
                    <strong>&check; Your website is open in</strong>
                    <div class="ca-box-list" id="openSummary"></div>
                </div>
                <div class="ca-box ca-box-blocked">
                    <strong>&times; Blocked in</strong>
                    <div class="ca-box-list" id="blockedSummary"></div>
                </div>
            </div>

            <div class="ca-help">
                Click the switch next to a country to change it: <span class="ca-green">green = Open</span> (visitors can open the website),
                <span class="ca-red">red = Blocked</span>. Then press <strong>Save Changes</strong>.
            </div>

            <div class="ca-toolbar">
                <input type="search" id="countrySearch" class="admin-form-control" placeholder="Search a country, e.g. Canada" aria-label="Search countries">
                <select id="regionFilter" class="admin-form-control" aria-label="Filter by region">
                    <option value="">All regions</option>
                    @foreach ($regions as $region)
                        <option value="{{ $region }}">{{ $region }}</option>
                    @endforeach
                </select>
                <div class="ca-tabs" role="group" aria-label="Show">
                    <button type="button" data-tab="all" class="is-active">All (<span data-count="all">0</span>)</button>
                    <button type="button" data-tab="open">Open (<span data-count="open">0</span>)</button>
                    <button type="button" data-tab="blocked">Blocked (<span data-count="blocked">0</span>)</button>
                </div>
                <div class="ca-bulk">
                    <button type="button" class="ca-open-all" id="openShown">Open all shown</button>
                    <button type="button" class="ca-block-all" id="blockShown">Block all shown</button>
                </div>
            </div>

            <div class="ca-table-wrap">
                <table class="ca-table">
                    <thead>
                        <tr>
                            <th class="ca-num">#</th>
                            <th>Country</th>
                            <th class="ca-region-col">Region</th>
                            <th class="ca-access">Website access</th>
                        </tr>
                    </thead>
                    <tbody id="countryRows">
                        @foreach ($countries as $code => $country)
                            @php $isOpen = ! in_array($code, $blocked, true); @endphp
                            <tr data-code="{{ $code }}" data-name="{{ $country['name'] }}" data-region="{{ $country['region'] }}">
                                <td class="ca-num"></td>
                                <td>
                                    {{ $country['name'] }}
                                    @if ($code === $yourCountry)
                                        <span class="ca-you">You</span>
                                    @endif
                                    <span class="ca-sub">{{ $country['region'] }}</span>
                                </td>
                                <td class="ca-region ca-region-col">{{ $country['region'] }}</td>
                                <td class="ca-access">
                                    <label class="ca-switch">
                                        <input type="checkbox" value="{{ $code }}" @checked($isOpen) data-initial="{{ $isOpen ? '1' : '0' }}" aria-label="{{ $country['name'] }} website access">
                                        <span class="ca-track" aria-hidden="true"></span>
                                        <span class="ca-state">{{ $isOpen ? 'Open' : 'Blocked' }}</span>
                                    </label>
                                </td>
                            </tr>
                        @endforeach
                        <tr class="ca-empty" id="noMatches" hidden><td colspan="4">No countries match your search.</td></tr>
                    </tbody>
                </table>
            </div>

            <p class="ca-credit">
                Country detection uses the free <a href="https://db-ip.com" target="_blank" rel="noopener">IP Geolocation by DB-IP</a> database (CC BY 4.0).
            </p>

            <div class="ca-savebar">
                <span class="ca-dirty" id="dirtyNote" hidden><i class="fa-solid fa-circle-exclamation"></i> <span id="dirtyCount"></span> unsaved</span>
                <button type="button" class="admin-btn admin-btn-outline" id="discardChanges" hidden>Discard</button>
                <button type="submit" class="admin-btn admin-btn-accent"><i class="fa-solid fa-floppy-disk"></i> Save Changes</button>
            </div>
        </form>
    </div>
@endsection

@push('scripts')
    <script>
        (() => {
            const form = document.getElementById('countryForm');
            const rows = [...document.querySelectorAll('#countryRows tr[data-code]')];
            const search = document.getElementById('countrySearch');
            const region = document.getElementById('regionFilter');
            const tabs = [...document.querySelectorAll('.ca-tabs button')];
            const yourCountry = @json($yourCountry);
            const yourCountryName = @json($yourCountryName);
            let tab = 'all';
            let submitting = false;

            const toggle = (row) => row.querySelector('input[type=checkbox]');
            const isOpen = (row) => toggle(row).checked;
            const changedRows = () => rows.filter((row) => toggle(row).checked !== (toggle(row).dataset.initial === '1'));

            function renderSummary() {
                const open = rows.filter(isOpen).map((row) => row.dataset.name);
                const blocked = rows.filter((row) => !isOpen(row)).map((row) => row.dataset.name);
                const openBox = document.getElementById('openSummary');
                const blockedBox = document.getElementById('blockedSummary');

                if (blocked.length === 0) {
                    openBox.textContent = `All ${rows.length} countries`;
                    blockedBox.textContent = 'No countries';
                } else if (open.length === 0) {
                    openBox.textContent = 'No countries — the website is blocked everywhere';
                    blockedBox.textContent = `All ${rows.length} countries`;
                } else if (open.length <= blocked.length) {
                    openBox.textContent = open.join(', ');
                    blockedBox.textContent = `All other ${blocked.length} ${blocked.length === 1 ? 'country' : 'countries'}`;
                } else {
                    openBox.textContent = `All other ${open.length} ${open.length === 1 ? 'country' : 'countries'}`;
                    blockedBox.textContent = blocked.join(', ');
                }

                document.querySelector('[data-count=all]').textContent = rows.length;
                document.querySelector('[data-count=open]').textContent = open.length;
                document.querySelector('[data-count=blocked]').textContent = blocked.length;

                const changed = changedRows();
                rows.forEach((row) => row.classList.toggle('is-changed', changed.includes(row)));
                document.getElementById('dirtyNote').hidden = changed.length === 0;
                document.getElementById('discardChanges').hidden = changed.length === 0;
                document.getElementById('dirtyCount').textContent = `${changed.length} ${changed.length === 1 ? 'change' : 'changes'}`;
            }

            function shownRows() {
                const term = search.value.trim().toLowerCase();
                return rows.filter((row) =>
                    (!term || row.dataset.name.toLowerCase().includes(term) || row.dataset.code.toLowerCase() === term) &&
                    (!region.value || row.dataset.region === region.value) &&
                    (tab === 'all' || (tab === 'open') === isOpen(row)),
                );
            }

            function renderRows() {
                const shown = new Set(shownRows());
                let number = 0;
                rows.forEach((row) => {
                    row.hidden = !shown.has(row);
                    if (!row.hidden) row.querySelector('.ca-num').textContent = ++number;
                });
                document.getElementById('noMatches').hidden = number > 0;
            }

            function setRow(row, open) {
                toggle(row).checked = open;
                row.querySelector('.ca-state').textContent = open ? 'Open' : 'Blocked';
            }

            rows.forEach((row) => toggle(row).addEventListener('change', () => {
                setRow(row, toggle(row).checked);
                renderSummary();
            }));

            search.addEventListener('input', renderRows);
            region.addEventListener('change', renderRows);
            tabs.forEach((button) => button.addEventListener('click', () => {
                tab = button.dataset.tab;
                tabs.forEach((other) => other.classList.toggle('is-active', other === button));
                renderRows();
            }));

            const bulk = (open) => {
                shownRows().forEach((row) => setRow(row, open));
                renderSummary();
                renderRows();
            };
            document.getElementById('openShown').addEventListener('click', () => bulk(true));
            document.getElementById('blockShown').addEventListener('click', () => bulk(false));

            document.getElementById('discardChanges').addEventListener('click', () => {
                rows.forEach((row) => setRow(row, toggle(row).dataset.initial === '1'));
                renderSummary();
                renderRows();
            });

            form.addEventListener('submit', (event) => {
                const blocked = rows.filter((row) => !isOpen(row));

                if (blocked.length === rows.length && !confirm('This blocks the website in every country. Nobody will be able to open it. Save anyway?')) {
                    event.preventDefault();
                    return;
                }
                if (yourCountry && blocked.some((row) => row.dataset.code === yourCountry)
                    && !confirm(`You're blocking ${yourCountryName}, where you are now. You'll still reach the admin panel, but you won't be able to view the public website from here. Save anyway?`)) {
                    event.preventDefault();
                    return;
                }

                const holder = document.getElementById('blockedInputs');
                holder.replaceChildren(...blocked.map((row) => Object.assign(document.createElement('input'), { type: 'hidden', name: 'blocked[]', value: row.dataset.code })));
                submitting = true;
            });

            window.addEventListener('beforeunload', (event) => {
                if (!submitting && changedRows().length) {
                    event.preventDefault();
                    event.returnValue = '';
                }
            });

            // Checkbox state survives a browser back/forward, so start from the real state.
            rows.forEach((row) => setRow(row, toggle(row).checked));
            renderSummary();
            renderRows();
        })();
    </script>
@endpush
