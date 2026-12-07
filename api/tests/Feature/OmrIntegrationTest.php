<?php

namespace Tests\Feature;

use App\Infrastructure\Models\OmrClient;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Testing\TestResponse;
use Tests\TestCase;

class OmrIntegrationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['omr.institution' => 'school']);
    }

    public function test_roster_uses_current_enrollment_and_returns_only_the_documented_fields(): void
    {
        [$year, $grade, $subject, $origin, $originOffering] = $this->course();
        [$destination, $destinationOffering] = $this->sectionOffering($year, $grade, $subject, 'B');
        [$otherYearSection, $otherYearOffering] = $this->sectionOffering($this->year('2025-2026'), $grade, $subject, 'A');

        $student = $this->student($origin, $year, '00045', false);
        $this->enroll($student, $origin, 'completed');
        $enrollment = $this->enroll($student, $destination, 'active');
        $this->enroll($student, $otherYearSection, 'completed');
        $withdrawn = $this->student($destination, $year, '00046', true);
        $this->enroll($withdrawn, $destination, 'withdrawn');
        $token = $this->issue();

        $this->roster($destinationOffering, $token)->assertOk()->assertExactJson(['data' => [
            'course_offering' => [
                'id' => $destinationOffering,
                'subject' => ['id' => $subject, 'name' => 'Matemática'],
                'section' => ['id' => $destination, 'name' => 'B'],
                'grade' => ['id' => $grade, 'name' => '6.º'],
                'academic_year' => ['id' => $year, 'name' => '2026-2027'],
                'status' => 'active',
            ],
            'roster_generated_at' => now()->toISOString(),
            'students' => [[
                'student_id' => $student, 'enrollment_id' => $enrollment, 'name' => 'Ana',
                'last_name' => 'Pérez', 'enrollment_no' => '00045', 'student_active' => false,
                'enrollment_status' => 'active', 'enrolled_at' => '2026-09-01',
                'ended_at' => null, 'end_reason' => null,
            ]],
            'meta' => ['total' => 1],
        ]]);
        $this->roster($originOffering, $token)->assertOk()->assertJsonPath('data.students', []);
        $this->roster($otherYearOffering, $token)->assertOk()->assertJsonPath('data.students', []);
    }

    public function test_missing_invalid_and_conflicting_offers_return_controlled_errors(): void
    {
        [$year, $grade, $subject, $section, $offering] = $this->course();
        [$otherSection] = $this->sectionOffering($year, $grade, $subject, 'B');
        $student = $this->student($section, $year, '00045', true);
        $this->enroll($student, $section, 'active');
        $this->enroll($student, $otherSection, 'active');
        $token = $this->issue();

        $this->roster($offering, $token)->assertConflict()
            ->assertJsonPath('message', 'Conflicting active enrollments in the roster.')
            ->assertJsonMissingPath('data');
        $this->roster(99999, $token)->assertNotFound()->assertJsonPath('message', 'Course offering not found.');
        $this->roster('9999999999999999999', $token)->assertNotFound();
        $this->roster('abc', $token)->assertNotFound();
    }

    public function test_credentials_are_scoped_revocable_and_audited(): void
    {
        [, , , , $offering] = $this->course();
        $this->getJson("/api/integrations/omr/courses/$offering/roster")->assertUnauthorized();
        $this->roster($offering, 'invalid')->assertUnauthorized();

        $token = $this->issue();
        [$id, $secret] = explode('|', $token);
        $this->assertDatabaseHas('personal_access_tokens', ['id' => $id, 'token' => hash('sha256', $secret)]);
        Log::spy();
        $this->roster($offering, $token)->assertOk();
        Log::shouldHaveReceived('info')->with('omr.access', [
            'application' => 'exam-omr', 'route' => 'omr.roster', 'course_offering_id' => (string) $offering,
            'client_id' => OmrClient::first()->id, 'institution' => 'school', 'credential_id' => (int) $id, 'status' => 200,
        ])->once();

        $headers = ['Authorization' => 'Bearer '.$token];
        $this->postJson('/api/admin/students', [], $headers)->assertUnauthorized();
        $this->getJson('/api/admin/students', $headers)->assertUnauthorized();
        $this->getJson('/api/docente/courses', $headers)->assertUnauthorized();
        $this->getJson('/api/auth/me', $headers)->assertUnauthorized();
        $this->postJson("/api/integrations/omr/courses/$offering/roster", [], $headers)->assertMethodNotAllowed();

        $personal = User::factory()->create(['role' => 'admin'])->createToken('test', [OmrClient::READ]);
        $this->roster($offering, $personal->plainTextToken)->assertUnauthorized();

        config(['omr.institution' => 'other-school']);
        $this->roster($offering, $token)->assertForbidden()->assertJsonMissingPath('data');
        config(['omr.institution' => 'school']);

        $stored = OmrClient::first()->tokens()->findOrFail($id);
        $stored->update(['abilities' => ['*']]);
        $this->roster($offering, $token)->assertForbidden();
        $stored->update(['abilities' => [OmrClient::READ], 'expires_at' => now()->subSecond()]);
        $this->roster($offering, $token)->assertUnauthorized();

        $replacement = $this->issue();
        $stored->update(['expires_at' => now()->addDay()]);
        $this->artisan('omr:token:revoke', ['id' => $id])->assertSuccessful();
        $this->roster($offering, $token)->assertUnauthorized();
        $this->roster($offering, $replacement)->assertOk();
    }

    public function test_assignments_expose_offering_context_and_filter_by_teacher(): void
    {
        [$year, $grade, $subject, $section, $offering] = $this->course();
        $teacher = User::factory()->create(['role' => 'teacher']);
        $other = User::factory()->create(['role' => 'teacher']);
        $assignment = DB::table('teacher_assignments')->insertGetId([
            'teacher_id' => $teacher->id, 'course_offering_id' => $offering, 'assigned_at' => now(), 'active' => false,
        ]);
        DB::table('teacher_assignments')->insert([
            'teacher_id' => $other->id, 'course_offering_id' => $offering, 'assigned_at' => now(), 'active' => true,
        ]);

        $headers = ['Authorization' => 'Bearer '.$this->issue()];
        $route = '/api/integrations/omr/teacher-assignments';
        $this->getJson($route, $headers)->assertOk()->assertJsonCount(2, 'data');
        $this->getJson("$route?teacher_id=$teacher->id", $headers)->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.teacher_assignment_id', $assignment)
            ->assertJsonPath('data.0.teacher_id', $teacher->id)
            ->assertJsonPath('data.0.course_offering_id', $offering)
            ->assertJsonPath('data.0.status', 'inactive')
            ->assertJsonPath('data.0.course_offering.subject.id', $subject)
            ->assertJsonPath('data.0.course_offering.section.id', $section)
            ->assertJsonPath('data.0.course_offering.academic_year.id', $year)
            ->assertJsonPath('meta', ['page' => 1, 'per_page' => 100, 'has_more' => false]);
        $this->getJson("$route?page=2", $headers)->assertOk()->assertJsonPath('data', []);
        $this->getJson("$route?teacher_id=0", $headers)->assertUnprocessable();
    }

    private function issue(): string
    {
        $this->freezeTime();
        $this->assertSame(0, Artisan::call('omr:token:issue'));

        return trim(Artisan::output());
    }

    private function roster(int|string $offering, string $token): TestResponse
    {
        return $this->getJson("/api/integrations/omr/courses/$offering/roster", ['Authorization' => 'Bearer '.$token]);
    }

    private function course(): array
    {
        $year = $this->year('2026-2027');
        $grade = DB::table('grades')->insertGetId(['name' => '6.º', 'level' => 'Primaria', 'sort_order' => 6]);
        $subject = DB::table('subjects')->insertGetId(['name' => 'Matemática', 'code' => 'MAT']);
        [$section, $offering] = $this->sectionOffering($year, $grade, $subject, 'A');

        return [$year, $grade, $subject, $section, $offering];
    }

    private function year(string $name): int
    {
        [$start, $end] = explode('-', $name);

        return DB::table('academic_years')->insertGetId([
            'name' => $name, 'start_date' => "$start-09-01", 'end_date' => "$end-06-30",
        ]);
    }

    private function sectionOffering(int $year, int $grade, int $subject, string $name): array
    {
        $section = DB::table('sections')->insertGetId([
            'grade_id' => $grade, 'academic_year_id' => $year, 'name' => $name, 'shift' => 'Matutina',
        ]);
        $offering = DB::table('course_offerings')->insertGetId(['section_id' => $section, 'subject_id' => $subject, 'active' => true]);

        return [$section, $offering];
    }

    private function student(int $section, int $year, string $number, bool $active): int
    {
        return DB::table('students')->insertGetId([
            'section_id' => $section, 'academic_year_id' => $year, 'name' => 'Ana', 'last_name' => 'Pérez',
            'enrollment_no' => $number, 'active' => $active,
        ]);
    }

    private function enroll(int $student, int $section, string $status): int
    {
        return DB::table('student_enrollments')->insertGetId([
            'student_id' => $student, 'section_id' => $section, 'status' => $status, 'enrolled_at' => '2026-09-01',
            'ended_at' => $status === 'active' ? null : '2026-09-02',
        ]);
    }
}
