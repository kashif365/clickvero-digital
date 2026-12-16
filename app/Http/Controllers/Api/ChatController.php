<?php

namespace App\Http\Controllers\Api;

use Anthropic\Core\Exceptions\APIConnectionException;
use Anthropic\Core\Exceptions\APIStatusException;
use Anthropic\Core\Exceptions\AuthenticationException;
use Anthropic\Core\Exceptions\OverloadedException;
use Anthropic\Core\Exceptions\PermissionDeniedException;
use Anthropic\Core\Exceptions\RateLimitException;
use App\Http\Controllers\Controller;
use App\Services\ChatAssistant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;

class ChatController extends Controller
{
    private const BUSY = 'Our assistant is busy right now. Please try again in a minute, or use "Get a free quote" to reach the team.';

    public function store(Request $request, ChatAssistant $assistant)
    {
        if (! ChatAssistant::enabled()) {
            return response()->json(['message' => 'The chat assistant is not available right now.'], 503);
        }

        $data = $request->validate([
            // The browser keeps the conversation; only recent turns are sent, to cap cost.
            'messages' => ['required', 'array', 'min:1', 'max:20'],
            'messages.*.role' => ['required', 'string', 'in:user,assistant'],
            'messages.*.content' => ['required', 'string', 'max:2000'],
        ]);

        $messages = array_map(
            fn (array $message) => ['role' => $message['role'], 'content' => trim($message['content'])],
            array_values($data['messages']),
        );

        // The API needs turns that start with the visitor, alternate, and end with the visitor.
        foreach ($messages as $index => $message) {
            if ($message['role'] !== ($index % 2 === 0 ? 'user' : 'assistant') || $message['content'] === '') {
                throw ValidationException::withMessages(['messages' => 'The conversation is out of order. Please start a new chat.']);
            }
        }

        if (end($messages)['role'] !== 'user') {
            throw ValidationException::withMessages(['messages' => 'Please type a question.']);
        }

        try {
            return response()->json(['data' => ['reply' => $assistant->reply($messages)]]);
        } catch (AuthenticationException|PermissionDeniedException $e) {
            Log::error('Chat assistant: the Anthropic API key was rejected.', ['status' => $e->getCode()]);
        } catch (RateLimitException|OverloadedException|APIConnectionException $e) {
            Log::warning('Chat assistant: Claude is busy or unreachable.', ['error' => class_basename($e)]);
        } catch (APIStatusException $e) {
            Log::error('Chat assistant: Claude API error.', ['error' => class_basename($e), 'status' => $e->getCode()]);
        }

        return response()->json(['message' => self::BUSY], 503);
    }
}
