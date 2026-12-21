<?php

namespace App\Infrastructure\Http\Controllers\Coordinador;

use App\Infrastructure\Support\CoordinatorScope;
use Illuminate\Database\Query\Builder;
use Illuminate\Database\Query\JoinClause;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ObservationNotificationController
{
    public function count(Request $request): JsonResponse
    {
        return response()->json([
            'unread' => $this->inbox($request->user()->id)->whereNull('reads.read_at')->count(),
        ]);
    }

    public function index(Request $request): JsonResponse
    {
        $data = $request->validate(['unread' => 'sometimes|boolean']);
        $query = $this->withContext($this->inbox($request->user()->id))
            ->when($data['unread'] ?? false, fn (Builder $query) => $query->whereNull('reads.read_at'))
            ->orderByDesc('observations.id');

        return response()->json($query->simplePaginate(15));
    }

    public function show(Request $request, int $observation): JsonResponse
    {
        $row = $this->withContext($this->inbox($request->user()->id))
            ->addSelect('observations.description', 'periods.name as period_name')
            ->leftJoin('periods', 'periods.id', '=', 'observations.period_id')
            ->where('observations.id', $observation)->first();
        abort_unless($row, 404);

        return response()->json($row);
    }

    public function read(Request $request, int $observation): JsonResponse
    {
        $userId = $request->user()->id;
        DB::transaction(function () use ($userId, $observation): void {
            $visible = DB::table('observations')
                ->where('id', $observation)
                ->whereIn('section_id', CoordinatorScope::sections($userId))
                ->lockForUpdate()->first(['id']);
            abort_unless($visible, 404);

            DB::table('coordinator_observation_reads')->insertOrIgnore([
                'user_id' => $userId,
                'observation_id' => $observation,
                'read_at' => now(),
            ]);
        });

        return response()->json(['message' => 'Observación marcada como leída.']);
    }

    private function inbox(int $userId): Builder
    {
        return DB::table('observations')
            ->whereIn('observations.section_id', CoordinatorScope::sections($userId))
            ->leftJoin('coordinator_observation_reads as reads', function (JoinClause $join) use ($userId): void {
                $join->on('reads.observation_id', '=', 'observations.id')->where('reads.user_id', $userId);
            });
    }

    private function withContext(Builder $query): Builder
    {
        return $query->join('students', 'students.id', '=', 'observations.student_id')
            ->join('sections', 'sections.id', '=', 'observations.section_id')
            ->join('grades', 'grades.id', '=', 'sections.grade_id')
            ->join('academic_years', 'academic_years.id', '=', 'sections.academic_year_id')
            ->leftJoin('subjects', 'subjects.id', '=', 'observations.subject_id')
            ->leftJoin('users', 'users.id', '=', 'observations.user_id')
            ->select('observations.id', 'observations.type', 'observations.date', 'reads.read_at',
                'students.name', 'students.last_name', 'students.enrollment_no', 'grades.name as grade_name',
                'sections.name as section_name', 'academic_years.name as academic_year_name',
                'subjects.name as subject_name', 'users.name as teacher_name');
    }
}
