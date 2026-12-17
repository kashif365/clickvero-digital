<?php

namespace Tests\Feature;

use App\Models\Service;
use App\Models\SiteSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ChatKnowledgeTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_serves_answers_built_from_published_services(): void
    {
        SiteSetting::current()->update(['contact_email' => 'hello@example.com']);
        Service::create([
            'name' => 'SEO Services', 'slug' => 'seo-services', 'status' => true,
            'short_description' => '<p>Rank higher &amp; earn traffic.</p>',
            'faqs' => [['question' => 'How long does SEO take?', 'answer' => '<p>Usually a few months.</p>']],
        ]);
        Service::create(['name' => 'Secret Draft', 'slug' => 'secret-draft', 'status' => false]);

        $response = $this->getJson('/api/v1/chat-knowledge')->assertOk();
        $entries = collect($response->json('data.entries'))->keyBy('id');

        $this->assertSame('Rank higher & earn traffic.', $entries['service:seo-services']['answer']);
        $this->assertSame('/services/seo-services', $entries['service:seo-services']['link']['to']);
        $this->assertSame('Usually a few months.', $entries['faq:seo-services:0']['answer']);
        $this->assertStringContainsString('- SEO Services', $entries['services']['answer']);
        $this->assertStringContainsString('Email: hello@example.com', $entries['contact']['answer']);
        $this->assertSame('quote', $entries['pricing']['action']);
        $this->assertStringNotContainsString('Secret Draft', $response->getContent());
        $this->assertStringContainsString('max-age=300', $response->headers->get('Cache-Control'));
    }
}
