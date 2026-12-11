<div class="row">
    <div class="col-md-6">
        <div class="admin-form-group">
            <label for="name">Client name</label>
            <input type="text" id="name" name="name" class="admin-form-control" value="{{ old('name', $testimonial->name ?? '') }}" required>
        </div>
    </div>
    <div class="col-md-6">
        <div class="admin-form-group">
            <label for="role">Role &amp; company (optional)</label>
            <input type="text" id="role" name="role" class="admin-form-control" value="{{ old('role', $testimonial->role ?? '') }}" placeholder="e.g. Founder, Acme Retail">
        </div>
    </div>
</div>

<div class="admin-form-group">
    <label for="quote">Quote</label>
    <textarea id="quote" name="quote" class="admin-form-control" rows="4" maxlength="1000" required>{{ old('quote', $testimonial->quote ?? '') }}</textarea>
    <small class="text-muted">Only publish feedback a real client has given and agreed to share.</small>
</div>

<div class="row">
    <div class="col-md-4">
        <div class="admin-form-group">
            <label for="rating">Star rating</label>
            <select id="rating" name="rating" class="admin-form-control">
                @foreach ([5, 4, 3, 2, 1] as $stars)
                    <option value="{{ $stars }}" @selected(old('rating', $testimonial->rating ?? 5) == $stars)>{{ $stars }} {{ $stars === 1 ? 'star' : 'stars' }}</option>
                @endforeach
            </select>
        </div>
    </div>
    <div class="col-md-4">
        <div class="admin-form-group">
            <label for="source">Review source (optional)</label>
            <select id="source" name="source" class="admin-form-control">
                <option value="">Direct / not from a review site</option>
                @foreach (\App\Models\Testimonial::SOURCES as $value => $label)
                    <option value="{{ $value }}" @selected(old('source', $testimonial->source ?? '') === $value)>{{ $label }}</option>
                @endforeach
            </select>
            <small class="text-muted">Choose Google only for reviews actually posted on your Google Business Profile.</small>
        </div>
    </div>
    <div class="col-md-4">
        <div class="admin-form-group">
            <label for="reviewed_at">Review date (optional)</label>
            <input type="date" id="reviewed_at" name="reviewed_at" class="admin-form-control" value="{{ old('reviewed_at', optional($testimonial->reviewed_at ?? null)->format('Y-m-d')) }}">
            <small class="text-muted">Shown as "3 weeks ago" on the card.</small>
        </div>
    </div>
</div>

<div class="row">
    <div class="col-md-6">
        <div class="admin-form-group">
            <label for="sort_order">Display order</label>
            <input type="number" id="sort_order" name="sort_order" class="admin-form-control" min="0" value="{{ old('sort_order', $testimonial->sort_order ?? 0) }}">
            <small class="text-muted">Lower numbers appear first.</small>
        </div>
    </div>
    <div class="col-md-6">
        <div class="admin-form-group">
            <label for="is_active">Status</label>
            <select id="is_active" name="is_active" class="admin-form-control">
                <option value="1" @selected(old('is_active', $testimonial->is_active ?? true) == 1)>Active (shown on the website)</option>
                <option value="0" @selected(old('is_active', $testimonial->is_active ?? true) == 0)>Hidden</option>
            </select>
        </div>
    </div>
</div>

<button type="submit" class="admin-btn admin-btn-primary">Save</button>
<a href="{{ route('admin.testimonials.index') }}" class="admin-btn admin-btn-outline">Cancel</a>
