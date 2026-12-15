<?php

namespace Tests\Feature;

// use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    /**
     * A basic test example.
     */
    public function test_the_application_returns_a_successful_response(): void
    {
        $response = $this->get('/');

        $response->assertStatus(200);
    }

    public function test_the_api_root_returns_service_information_without_authentication(): void
    {
        $this->get('/api')->assertOk()->assertExactJson([
            'name' => config('app.name'),
            'service' => 'api',
            'status' => 'ok',
        ]);
    }
}
