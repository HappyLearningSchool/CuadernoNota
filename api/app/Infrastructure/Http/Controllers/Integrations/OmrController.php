<?php

namespace App\Infrastructure\Http\Controllers\Integrations;

use App\Infrastructure\Models\CourseOffering;
use App\Infrastructure\Models\StudentEnrollment;
use App\Infrastructure\Models\TeacherAssignment;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OmrController
{
    private const OFFERING_RELATIONS = ['subject', 'section.grade', 'section.academicYear'];

    public function roster(string $courseOfferingId): JsonResponse
    {
        $id = filter_var($courseOfferingId, FILTER_VALIDATE_INT);
        abort_if($id === false, 404, 'Course offering not found.');

        $offering = CourseOffering::with(self::OFFERING_RELATIONS)->find($id);
        abort_if($offering === null, 404, 'Course offering not found.');

        $enrollments = StudentEnrollment::query()
            ->where('section_id', $offering->section_id)
            ->where('status', 'active')
            ->with(['student' => fn ($query) => $query
                ->select('id', 'name', 'last_name', 'enrollment_no', 'active')
                ->withCount(['enrollments as active_enrollments_count' => fn (Builder $enrollments) => $enrollments
                    ->where('status', 'active')])])
            ->orderBy('student_id')
            ->get();

        abort_if(
            $enrollments->contains(fn (StudentEnrollment $enrollment) => $enrollment->student->active_enrollments_count > 1),
            409,
            'Conflicting active enrollments in the roster.',
        );

        return response()->json(['data' => [
            'course_offering' => $this->offering($offering),
            'roster_generated_at' => now()->toISOString(),
            'students' => $enrollments->map(fn (StudentEnrollment $enrollment) => [
                'student_id' => $enrollment->student_id,
                'enrollment_id' => $enrollment->id,
                'name' => $enrollment->student->name,
                'last_name' => $enrollment->student->last_name,
                'enrollment_no' => $enrollment->student->enrollment_no,
                'student_active' => $enrollment->student->active,
                'enrollment_status' => $enrollment->status,
                'enrolled_at' => $enrollment->enrolled_at?->toDateString(),
                'ended_at' => $enrollment->ended_at?->toDateString(),
                'end_reason' => $enrollment->end_reason,
            ]),
            'meta' => ['total' => $enrollments->count()],
        ]]);
    }

    public function assignments(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'teacher_id' => ['sometimes', 'required', 'integer', 'min:1'],
            'page' => ['sometimes', 'required', 'integer', 'min:1', 'max:1000000'],
        ]);

        $assignments = TeacherAssignment::query()
            ->with(array_map(fn (string $relation) => 'courseOffering.'.$relation, self::OFFERING_RELATIONS))
            ->when(isset($filters['teacher_id']), fn (Builder $query) => $query->where('teacher_id', $filters['teacher_id']))
            ->orderBy('id')
            ->simplePaginate(100);

        return response()->json([
            'data' => $assignments->getCollection()->map(fn (TeacherAssignment $assignment) => [
                'teacher_assignment_id' => $assignment->id,
                'teacher_id' => $assignment->teacher_id,
                'course_offering_id' => $assignment->course_offering_id,
                'status' => $assignment->active ? 'active' : 'inactive',
                'course_offering' => $this->offering($assignment->courseOffering),
            ]),
            'meta' => [
                'page' => $assignments->currentPage(),
                'per_page' => $assignments->perPage(),
                'has_more' => $assignments->hasMorePages(),
            ],
        ]);
    }

    private function offering(CourseOffering $offering): array
    {
        $section = $offering->section;

        return [
            'id' => $offering->id,
            'subject' => $this->reference($offering->subject),
            'section' => $this->reference($section),
            'grade' => $this->reference($section->grade),
            'academic_year' => $this->reference($section->academicYear),
            'status' => $offering->active ? 'active' : 'inactive',
        ];
    }

    private function reference(Model $model): array
    {
        return ['id' => $model->getKey(), 'name' => $model->name];
    }
}
