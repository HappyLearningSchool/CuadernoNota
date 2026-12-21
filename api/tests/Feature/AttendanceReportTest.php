<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AttendanceReportTest extends TestCase
{
    use RefreshDatabase;

    public function test_teacher_history_reads_saved_days_in_closed_periods_and_is_scoped_to_the_course(): void
    {
        $this->travelTo(now()->setDate(2026, 12, 21));
        $teacher = User::factory()->create(['role' => 'teacher', 'active' => true]);
        $year = DB::table('academic_years')->insertGetId([
            'name' => '2026-2027', 'start_date' => '2026-09-01', 'end_date' => '2027-06-30', 'active' => true,
        ]);
        $grade = DB::table('grades')->insertGetId(['name' => '1RO PRIMARIA', 'level' => 'Primaria', 'sort_order' => 1, 'active' => true]);
        $section = DB::table('sections')->insertGetId(['grade_id' => $grade, 'academic_year_id' => $year, 'name' => 'A', 'shift' => 'Matutina']);
        $subject = DB::table('subjects')->insertGetId(['name' => 'Matemática', 'code' => 'MAT', 'active' => true]);
        $otherSubject = DB::table('subjects')->insertGetId(['name' => 'Lengua', 'code' => 'LEN', 'active' => true]);
        $offering = DB::table('course_offerings')->insertGetId(['section_id' => $section, 'subject_id' => $subject, 'active' => true]);
        DB::table('teacher_assignments')->insert(['teacher_id' => $teacher->id, 'course_offering_id' => $offering, 'active' => true]);
        DB::table('periods')->insert([
            'academic_year_id' => $year, 'number' => 1, 'name' => 'Primer período', 'months' => 'Septiembre–noviembre',
            'start_date' => '2026-09-01', 'end_date' => '2026-11-30', 'status' => 'closed',
        ]);
        $student = DB::table('students')->insertGetId([
            'name' => 'Ana', 'last_name' => 'Prueba', 'enrollment_no' => 'TEST-1', 'active' => false,
        ]);
        foreach ([[$subject, '2026-09-10', 'T'], [$subject, '2026-12-08', 'E'], [$otherSubject, '2026-09-11', 'A']] as [$subjectId, $date, $code]) {
            DB::table('attendances')->insert([
                'student_id' => $student, 'section_id' => $section, 'subject_id' => $subjectId,
                'user_id' => $teacher->id, 'date' => $date, 'code' => $code,
            ]);
        }

        Sanctum::actingAs($teacher);
        $url = "/api/docente/attendance/{$section}/{$subject}/history";
        $this->getJson($url)->assertOk()->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.date', '2026-12-08')->assertJsonPath('data.0.excused', 1)
            ->assertJsonPath('data.1.date', '2026-09-10')->assertJsonPath('data.1.late', 1);
        $this->getJson($url.'?date=2026-09-10')->assertOk()->assertJsonCount(1, 'records')
            ->assertJsonPath('records.0.student_id', $student)->assertJsonPath('records.0.code', 'T');
        $this->getJson($url.'?date=2026-09-11')->assertOk()->assertJsonCount(0, 'records');
        $this->getJson($url.'?date=2026-12-22')->assertUnprocessable();
        $this->getJson("/api/docente/attendance/{$section}/{$otherSubject}/history")->assertForbidden();
    }


    public function test_daily_records_are_isolated_and_preserve_historical_students(): void
    {
        $admin = User::factory()->create(['role' => 'admin', 'active' => true]);
        Sanctum::actingAs($admin);
        $year = DB::table('academic_years')->insertGetId(['name' => '2026-2027', 'start_date' => '2026-08-01', 'end_date' => '2027-06-30', 'active' => true]);
        $otherYear = DB::table('academic_years')->insertGetId(['name' => '2025-2026', 'start_date' => '2025-08-01', 'end_date' => '2026-06-30', 'active' => false]);
        $grade = DB::table('grades')->insertGetId(['name' => '1RO SECUNDARIA', 'level' => 'Secundaria', 'sort_order' => 1]);
        $section = DB::table('sections')->insertGetId(['grade_id' => $grade, 'academic_year_id' => $year, 'name' => 'A', 'shift' => 'Matutina']);
        $other = DB::table('sections')->insertGetId(['grade_id' => $grade, 'academic_year_id' => $year, 'name' => 'B', 'shift' => 'Matutina']);
        $student = DB::table('students')->insertGetId(['name' => 'Ana', 'last_name' => 'Prueba', 'enrollment_no' => 'TEST-1', 'active' => false, 'section_id' => $other]);
        foreach ([[$section, '2026-09-01', 'A'], [$section, '2026-09-02', 'T'], [$other, '2026-09-03', 'P']] as [$id, $date, $code]) {
            DB::table('attendances')->insert(['student_id' => $student, 'section_id' => $id, 'user_id' => $admin->id, 'date' => $date, 'code' => $code]);
        }
        $url = "/api/admin/reports/attendance/courses/{$section}?academic_year_id={$year}";
        $this->getJson("/api/admin/reports/attendance/courses?academic_year_id={$year}")->assertOk()->assertJsonCount(2);
        $this->getJson($url)->assertOk()->assertJsonPath('date', '2026-09-02')->assertJsonCount(2, 'dates')->assertJsonCount(1, 'rows')->assertJsonPath('rows.0.code', 'T')->assertJsonPath('rows.0.subject', 'Sin materia (histórico)');
        $this->getJson($url.'&date=2026-09-01')->assertOk()->assertJsonPath('rows.0.code', 'A');
        $this->getJson($url.'&date=2026-09-03')->assertOk()->assertJsonCount(0, 'rows');
        $subject = DB::table('subjects')->insertGetId(['name' => 'Matemática', 'code' => 'MAT', 'active' => true]);
        DB::table('attendances')->insert(['student_id' => $student, 'section_id' => $section, 'subject_id' => $subject, 'user_id' => $admin->id, 'date' => '2026-09-02', 'code' => 'P']);
        $this->getJson($url)->assertOk()->assertJsonCount(2, 'rows');
        $this->getJson("/api/admin/reports/attendance?academic_year_id={$year}")->assertOk()->assertJsonCount(3);
        $this->getJson($url.'&date=invalid')->assertUnprocessable();
        $this->getJson("/api/admin/reports/attendance/courses/{$section}?academic_year_id={$otherYear}")->assertNotFound();
        Sanctum::actingAs(User::factory()->create(['role' => 'teacher', 'active' => true]));
        $this->getJson($url)->assertForbidden();
        $this->getJson("/api/admin/reports/attendance/courses?academic_year_id={$year}")->assertForbidden();
    }
}
