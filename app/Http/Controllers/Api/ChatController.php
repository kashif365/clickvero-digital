<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ChatKnowledge;

class ChatController extends Controller
{
    /** Answers for the chat assistant; the browser does the matching. */
    public function knowledge(ChatKnowledge $knowledge)
    {
        return response()->json(['data' => $knowledge->toArray()])
            ->header('Cache-Control', 'public, max-age=300');
    }
}
