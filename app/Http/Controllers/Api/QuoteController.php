<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreQuoteRequest;
use App\Models\Quote;

class QuoteController extends Controller
{
    public function store(StoreQuoteRequest $request)
    {
        $message = 'Thanks! Your message has been sent — we\'ll be in touch shortly.';

        // Bots get the normal success response, so they don't learn to avoid the honeypot.
        if ($request->isSpam()) {
            return response()->json(['message' => $message, 'data' => ['id' => null]], 201);
        }

        $quote = Quote::create($request->quoteData());

        return response()->json(['message' => $message, 'data' => ['id' => $quote->id]], 201);
    }
}
