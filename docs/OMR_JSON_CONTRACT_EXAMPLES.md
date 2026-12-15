# Contrato JSON de integración OMR

Ejemplos para el cliente HTTP de `exam-omr`, verificados contra Cuaderno Nota en el commit `08a48b5`. Los cuerpos son capturas de solicitudes al kernel HTTP de Laravel, con una base SQLite en memoria, identificadores y datos sintéticos, reloj fijo y `app.debug=false`. El JSON está formateado para lectura. La tabla final distingue las capturas locales de las aserciones de la suite existente.

Ambas rutas requieren `Authorization: Bearer <token institucional>` con el permiso explícito `integration.omr.read`. Envía `Accept: application/json`.

## A. Asignaciones docentes

**`GET /api/integrations/omr/teacher-assignments?teacher_id=12&page=1` → HTTP 200**

Primera página de una consulta con 101 asignaciones para el docente 12. Se muestran las 100 filas del cuerpo capturado.

<details>
<summary>Ver la primera página completa con has_more true</summary>

```json
{
  "data": [
    {"teacher_assignment_id": 1, "teacher_id": 12, "course_offering_id": 125, "status": "active", "course_offering": {"id": 125, "subject": {"id": 1, "name": "Asignatura 1"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 2, "teacher_id": 12, "course_offering_id": 126, "status": "inactive", "course_offering": {"id": 126, "subject": {"id": 2, "name": "Asignatura 2"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 3, "teacher_id": 12, "course_offering_id": 127, "status": "active", "course_offering": {"id": 127, "subject": {"id": 3, "name": "Asignatura 3"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 4, "teacher_id": 12, "course_offering_id": 128, "status": "active", "course_offering": {"id": 128, "subject": {"id": 4, "name": "Asignatura 4"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 5, "teacher_id": 12, "course_offering_id": 129, "status": "active", "course_offering": {"id": 129, "subject": {"id": 5, "name": "Asignatura 5"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 6, "teacher_id": 12, "course_offering_id": 130, "status": "active", "course_offering": {"id": 130, "subject": {"id": 6, "name": "Asignatura 6"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 7, "teacher_id": 12, "course_offering_id": 131, "status": "active", "course_offering": {"id": 131, "subject": {"id": 7, "name": "Asignatura 7"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 8, "teacher_id": 12, "course_offering_id": 132, "status": "active", "course_offering": {"id": 132, "subject": {"id": 8, "name": "Asignatura 8"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 9, "teacher_id": 12, "course_offering_id": 133, "status": "active", "course_offering": {"id": 133, "subject": {"id": 9, "name": "Asignatura 9"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 10, "teacher_id": 12, "course_offering_id": 134, "status": "active", "course_offering": {"id": 134, "subject": {"id": 10, "name": "Asignatura 10"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 11, "teacher_id": 12, "course_offering_id": 135, "status": "active", "course_offering": {"id": 135, "subject": {"id": 11, "name": "Asignatura 11"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 12, "teacher_id": 12, "course_offering_id": 136, "status": "active", "course_offering": {"id": 136, "subject": {"id": 12, "name": "Asignatura 12"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 13, "teacher_id": 12, "course_offering_id": 137, "status": "active", "course_offering": {"id": 137, "subject": {"id": 13, "name": "Asignatura 13"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 14, "teacher_id": 12, "course_offering_id": 138, "status": "active", "course_offering": {"id": 138, "subject": {"id": 14, "name": "Asignatura 14"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 15, "teacher_id": 12, "course_offering_id": 139, "status": "active", "course_offering": {"id": 139, "subject": {"id": 15, "name": "Asignatura 15"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 16, "teacher_id": 12, "course_offering_id": 140, "status": "active", "course_offering": {"id": 140, "subject": {"id": 16, "name": "Asignatura 16"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 17, "teacher_id": 12, "course_offering_id": 141, "status": "active", "course_offering": {"id": 141, "subject": {"id": 17, "name": "Asignatura 17"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 18, "teacher_id": 12, "course_offering_id": 142, "status": "active", "course_offering": {"id": 142, "subject": {"id": 18, "name": "Asignatura 18"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 19, "teacher_id": 12, "course_offering_id": 143, "status": "active", "course_offering": {"id": 143, "subject": {"id": 19, "name": "Asignatura 19"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 20, "teacher_id": 12, "course_offering_id": 144, "status": "active", "course_offering": {"id": 144, "subject": {"id": 20, "name": "Asignatura 20"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 21, "teacher_id": 12, "course_offering_id": 145, "status": "active", "course_offering": {"id": 145, "subject": {"id": 21, "name": "Asignatura 21"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 22, "teacher_id": 12, "course_offering_id": 146, "status": "active", "course_offering": {"id": 146, "subject": {"id": 22, "name": "Asignatura 22"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 23, "teacher_id": 12, "course_offering_id": 147, "status": "active", "course_offering": {"id": 147, "subject": {"id": 23, "name": "Asignatura 23"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 24, "teacher_id": 12, "course_offering_id": 148, "status": "active", "course_offering": {"id": 148, "subject": {"id": 24, "name": "Asignatura 24"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 25, "teacher_id": 12, "course_offering_id": 149, "status": "active", "course_offering": {"id": 149, "subject": {"id": 25, "name": "Asignatura 25"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 26, "teacher_id": 12, "course_offering_id": 150, "status": "active", "course_offering": {"id": 150, "subject": {"id": 26, "name": "Asignatura 26"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 27, "teacher_id": 12, "course_offering_id": 151, "status": "active", "course_offering": {"id": 151, "subject": {"id": 27, "name": "Asignatura 27"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 28, "teacher_id": 12, "course_offering_id": 152, "status": "active", "course_offering": {"id": 152, "subject": {"id": 28, "name": "Asignatura 28"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 29, "teacher_id": 12, "course_offering_id": 153, "status": "active", "course_offering": {"id": 153, "subject": {"id": 29, "name": "Asignatura 29"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 30, "teacher_id": 12, "course_offering_id": 154, "status": "active", "course_offering": {"id": 154, "subject": {"id": 30, "name": "Asignatura 30"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 31, "teacher_id": 12, "course_offering_id": 155, "status": "active", "course_offering": {"id": 155, "subject": {"id": 31, "name": "Asignatura 31"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 32, "teacher_id": 12, "course_offering_id": 156, "status": "active", "course_offering": {"id": 156, "subject": {"id": 32, "name": "Asignatura 32"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 33, "teacher_id": 12, "course_offering_id": 157, "status": "active", "course_offering": {"id": 157, "subject": {"id": 33, "name": "Asignatura 33"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 34, "teacher_id": 12, "course_offering_id": 158, "status": "active", "course_offering": {"id": 158, "subject": {"id": 34, "name": "Asignatura 34"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 35, "teacher_id": 12, "course_offering_id": 159, "status": "active", "course_offering": {"id": 159, "subject": {"id": 35, "name": "Asignatura 35"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 36, "teacher_id": 12, "course_offering_id": 160, "status": "active", "course_offering": {"id": 160, "subject": {"id": 36, "name": "Asignatura 36"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 37, "teacher_id": 12, "course_offering_id": 161, "status": "active", "course_offering": {"id": 161, "subject": {"id": 37, "name": "Asignatura 37"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 38, "teacher_id": 12, "course_offering_id": 162, "status": "active", "course_offering": {"id": 162, "subject": {"id": 38, "name": "Asignatura 38"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 39, "teacher_id": 12, "course_offering_id": 163, "status": "active", "course_offering": {"id": 163, "subject": {"id": 39, "name": "Asignatura 39"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 40, "teacher_id": 12, "course_offering_id": 164, "status": "active", "course_offering": {"id": 164, "subject": {"id": 40, "name": "Asignatura 40"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 41, "teacher_id": 12, "course_offering_id": 165, "status": "active", "course_offering": {"id": 165, "subject": {"id": 41, "name": "Asignatura 41"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 42, "teacher_id": 12, "course_offering_id": 166, "status": "active", "course_offering": {"id": 166, "subject": {"id": 42, "name": "Asignatura 42"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 43, "teacher_id": 12, "course_offering_id": 167, "status": "active", "course_offering": {"id": 167, "subject": {"id": 43, "name": "Asignatura 43"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 44, "teacher_id": 12, "course_offering_id": 168, "status": "active", "course_offering": {"id": 168, "subject": {"id": 44, "name": "Asignatura 44"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 45, "teacher_id": 12, "course_offering_id": 169, "status": "active", "course_offering": {"id": 169, "subject": {"id": 45, "name": "Asignatura 45"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 46, "teacher_id": 12, "course_offering_id": 170, "status": "active", "course_offering": {"id": 170, "subject": {"id": 46, "name": "Asignatura 46"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 47, "teacher_id": 12, "course_offering_id": 171, "status": "active", "course_offering": {"id": 171, "subject": {"id": 47, "name": "Asignatura 47"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 48, "teacher_id": 12, "course_offering_id": 172, "status": "active", "course_offering": {"id": 172, "subject": {"id": 48, "name": "Asignatura 48"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 49, "teacher_id": 12, "course_offering_id": 173, "status": "active", "course_offering": {"id": 173, "subject": {"id": 49, "name": "Asignatura 49"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 50, "teacher_id": 12, "course_offering_id": 174, "status": "active", "course_offering": {"id": 174, "subject": {"id": 50, "name": "Asignatura 50"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 51, "teacher_id": 12, "course_offering_id": 175, "status": "active", "course_offering": {"id": 175, "subject": {"id": 51, "name": "Asignatura 51"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 52, "teacher_id": 12, "course_offering_id": 176, "status": "active", "course_offering": {"id": 176, "subject": {"id": 52, "name": "Asignatura 52"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 53, "teacher_id": 12, "course_offering_id": 177, "status": "active", "course_offering": {"id": 177, "subject": {"id": 53, "name": "Asignatura 53"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 54, "teacher_id": 12, "course_offering_id": 178, "status": "active", "course_offering": {"id": 178, "subject": {"id": 54, "name": "Asignatura 54"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 55, "teacher_id": 12, "course_offering_id": 179, "status": "active", "course_offering": {"id": 179, "subject": {"id": 55, "name": "Asignatura 55"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 56, "teacher_id": 12, "course_offering_id": 180, "status": "active", "course_offering": {"id": 180, "subject": {"id": 56, "name": "Asignatura 56"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 57, "teacher_id": 12, "course_offering_id": 181, "status": "active", "course_offering": {"id": 181, "subject": {"id": 57, "name": "Asignatura 57"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 58, "teacher_id": 12, "course_offering_id": 182, "status": "active", "course_offering": {"id": 182, "subject": {"id": 58, "name": "Asignatura 58"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 59, "teacher_id": 12, "course_offering_id": 183, "status": "active", "course_offering": {"id": 183, "subject": {"id": 59, "name": "Asignatura 59"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 60, "teacher_id": 12, "course_offering_id": 184, "status": "active", "course_offering": {"id": 184, "subject": {"id": 60, "name": "Asignatura 60"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 61, "teacher_id": 12, "course_offering_id": 185, "status": "active", "course_offering": {"id": 185, "subject": {"id": 61, "name": "Asignatura 61"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 62, "teacher_id": 12, "course_offering_id": 186, "status": "active", "course_offering": {"id": 186, "subject": {"id": 62, "name": "Asignatura 62"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 63, "teacher_id": 12, "course_offering_id": 187, "status": "active", "course_offering": {"id": 187, "subject": {"id": 63, "name": "Asignatura 63"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 64, "teacher_id": 12, "course_offering_id": 188, "status": "active", "course_offering": {"id": 188, "subject": {"id": 64, "name": "Asignatura 64"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 65, "teacher_id": 12, "course_offering_id": 189, "status": "active", "course_offering": {"id": 189, "subject": {"id": 65, "name": "Asignatura 65"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 66, "teacher_id": 12, "course_offering_id": 190, "status": "active", "course_offering": {"id": 190, "subject": {"id": 66, "name": "Asignatura 66"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 67, "teacher_id": 12, "course_offering_id": 191, "status": "active", "course_offering": {"id": 191, "subject": {"id": 67, "name": "Asignatura 67"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 68, "teacher_id": 12, "course_offering_id": 192, "status": "active", "course_offering": {"id": 192, "subject": {"id": 68, "name": "Asignatura 68"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 69, "teacher_id": 12, "course_offering_id": 193, "status": "active", "course_offering": {"id": 193, "subject": {"id": 69, "name": "Asignatura 69"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 70, "teacher_id": 12, "course_offering_id": 194, "status": "active", "course_offering": {"id": 194, "subject": {"id": 70, "name": "Asignatura 70"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 71, "teacher_id": 12, "course_offering_id": 195, "status": "active", "course_offering": {"id": 195, "subject": {"id": 71, "name": "Asignatura 71"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 72, "teacher_id": 12, "course_offering_id": 196, "status": "active", "course_offering": {"id": 196, "subject": {"id": 72, "name": "Asignatura 72"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 73, "teacher_id": 12, "course_offering_id": 197, "status": "active", "course_offering": {"id": 197, "subject": {"id": 73, "name": "Asignatura 73"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 74, "teacher_id": 12, "course_offering_id": 198, "status": "active", "course_offering": {"id": 198, "subject": {"id": 74, "name": "Asignatura 74"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 75, "teacher_id": 12, "course_offering_id": 199, "status": "active", "course_offering": {"id": 199, "subject": {"id": 75, "name": "Asignatura 75"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 76, "teacher_id": 12, "course_offering_id": 200, "status": "active", "course_offering": {"id": 200, "subject": {"id": 76, "name": "Asignatura 76"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 77, "teacher_id": 12, "course_offering_id": 201, "status": "active", "course_offering": {"id": 201, "subject": {"id": 77, "name": "Asignatura 77"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 78, "teacher_id": 12, "course_offering_id": 202, "status": "active", "course_offering": {"id": 202, "subject": {"id": 78, "name": "Asignatura 78"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 79, "teacher_id": 12, "course_offering_id": 203, "status": "active", "course_offering": {"id": 203, "subject": {"id": 79, "name": "Asignatura 79"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 80, "teacher_id": 12, "course_offering_id": 204, "status": "active", "course_offering": {"id": 204, "subject": {"id": 80, "name": "Asignatura 80"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 81, "teacher_id": 12, "course_offering_id": 205, "status": "active", "course_offering": {"id": 205, "subject": {"id": 81, "name": "Asignatura 81"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 82, "teacher_id": 12, "course_offering_id": 206, "status": "active", "course_offering": {"id": 206, "subject": {"id": 82, "name": "Asignatura 82"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 83, "teacher_id": 12, "course_offering_id": 207, "status": "active", "course_offering": {"id": 207, "subject": {"id": 83, "name": "Asignatura 83"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 84, "teacher_id": 12, "course_offering_id": 208, "status": "active", "course_offering": {"id": 208, "subject": {"id": 84, "name": "Asignatura 84"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 85, "teacher_id": 12, "course_offering_id": 209, "status": "active", "course_offering": {"id": 209, "subject": {"id": 85, "name": "Asignatura 85"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 86, "teacher_id": 12, "course_offering_id": 210, "status": "active", "course_offering": {"id": 210, "subject": {"id": 86, "name": "Asignatura 86"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 87, "teacher_id": 12, "course_offering_id": 211, "status": "active", "course_offering": {"id": 211, "subject": {"id": 87, "name": "Asignatura 87"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 88, "teacher_id": 12, "course_offering_id": 212, "status": "active", "course_offering": {"id": 212, "subject": {"id": 88, "name": "Asignatura 88"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 89, "teacher_id": 12, "course_offering_id": 213, "status": "active", "course_offering": {"id": 213, "subject": {"id": 89, "name": "Asignatura 89"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 90, "teacher_id": 12, "course_offering_id": 214, "status": "active", "course_offering": {"id": 214, "subject": {"id": 90, "name": "Asignatura 90"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 91, "teacher_id": 12, "course_offering_id": 215, "status": "active", "course_offering": {"id": 215, "subject": {"id": 91, "name": "Asignatura 91"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 92, "teacher_id": 12, "course_offering_id": 216, "status": "active", "course_offering": {"id": 216, "subject": {"id": 92, "name": "Asignatura 92"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 93, "teacher_id": 12, "course_offering_id": 217, "status": "active", "course_offering": {"id": 217, "subject": {"id": 93, "name": "Asignatura 93"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 94, "teacher_id": 12, "course_offering_id": 218, "status": "active", "course_offering": {"id": 218, "subject": {"id": 94, "name": "Asignatura 94"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 95, "teacher_id": 12, "course_offering_id": 219, "status": "active", "course_offering": {"id": 219, "subject": {"id": 95, "name": "Asignatura 95"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 96, "teacher_id": 12, "course_offering_id": 220, "status": "active", "course_offering": {"id": 220, "subject": {"id": 96, "name": "Asignatura 96"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 97, "teacher_id": 12, "course_offering_id": 221, "status": "active", "course_offering": {"id": 221, "subject": {"id": 97, "name": "Asignatura 97"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 98, "teacher_id": 12, "course_offering_id": 222, "status": "active", "course_offering": {"id": 222, "subject": {"id": 98, "name": "Asignatura 98"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 99, "teacher_id": 12, "course_offering_id": 223, "status": "active", "course_offering": {"id": 223, "subject": {"id": 99, "name": "Asignatura 99"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}},
    {"teacher_assignment_id": 100, "teacher_id": 12, "course_offering_id": 224, "status": "active", "course_offering": {"id": 224, "subject": {"id": 100, "name": "Asignatura 100"}, "section": {"id": 14, "name": "A"}, "grade": {"id": 6, "name": "6.º"}, "academic_year": {"id": 26, "name": "2026-2027"}, "status": "active"}}
  ],
  "meta": {"page": 1, "per_page": 100, "has_more": true}
}
```

</details>

**`GET /api/integrations/omr/teacher-assignments?teacher_id=12&page=2` → HTTP 200**

Última página de la misma consulta, con la asignación restante.

```json
{
  "data": [
    {
      "teacher_assignment_id": 101,
      "teacher_id": 12,
      "course_offering_id": 225,
      "status": "inactive",
      "course_offering": {
        "id": 225,
        "subject": {
          "id": 101,
          "name": "Asignatura 101"
        },
        "section": {
          "id": 14,
          "name": "A"
        },
        "grade": {
          "id": 6,
          "name": "6.º"
        },
        "academic_year": {
          "id": 26,
          "name": "2026-2027"
        },
        "status": "inactive"
      }
    }
  ],
  "meta": {
    "page": 2,
    "per_page": 100,
    "has_more": false
  }
}
```

| Propiedad | Tipo JSON | Significado |
| --- | --- | --- |
| `data` | array de objetos | Asignaciones de esta página. |
| `data[].teacher_assignment_id` | integer | ID de la asignación docente. |
| `data[].teacher_id` | integer | ID del usuario docente. |
| `data[].course_offering_id` | integer | ID de la oferta que se pasa como `courseOfferingId` al pedir el padrón. Coincide con `course_offering.id`. |
| `data[].status` | string | `active` o `inactive`, según el estado de la asignación. |
| `data[].course_offering` | object | Contexto de la oferta. Usa la estructura común descrita abajo. |
| `meta` | object | Metadatos de la página. |
| `meta.page` | integer | Número de página actual. |
| `meta.per_page` | integer | Tamaño configurado, siempre 100, incluida la última página. |
| `meta.has_more` | boolean | Indica si existe otra página para la misma consulta. |

`teacher_id` es un filtro opcional por entero positivo. Si se omite, se listan las asignaciones de todos los docentes. `page` es un entero opcional entre 1 y 1 000 000. Si se omite, la consulta empieza en 1. El orden es ascendente por ID de asignación e incluye ambos estados. Si `has_more` es `true`, incrementa `page` y conserva los filtros. Si la página está fuera del conjunto de resultados, devuelve HTTP 200 con `data: []` y `has_more: false`. Los tres campos de `meta` constituyen la paginación completa.

### Objeto común `course_offering`

| Propiedad | Tipo JSON | Significado |
| --- | --- | --- |
| `id` | integer | ID de la oferta de curso. |
| `subject` | object | Asignatura de la oferta. |
| `section` | object | Sección de la oferta. |
| `grade` | object | Grado de la sección. |
| `academic_year` | object | Año escolar de la sección. |
| `status` | string | `active` o `inactive`, según el estado de la oferta. Es independiente del estado de la asignación. |
| `subject.id`, `section.id`, `grade.id`, `academic_year.id` | integer | ID de la entidad correspondiente. |
| `subject.name`, `section.name`, `grade.name`, `academic_year.name` | string | Nombre registrado de la entidad correspondiente. |

## B. Padrón con estudiantes

**`GET /api/integrations/omr/courses/125/roster` → HTTP 200**

```json
{
  "data": {
    "course_offering": {
      "id": 125,
      "subject": {
        "id": 1,
        "name": "Asignatura 1"
      },
      "section": {
        "id": 14,
        "name": "A"
      },
      "grade": {
        "id": 6,
        "name": "6.º"
      },
      "academic_year": {
        "id": 26,
        "name": "2026-2027"
      },
      "status": "active"
    },
    "roster_generated_at": "2026-12-07T12:00:00.000000Z",
    "students": [
      {
        "student_id": 45,
        "enrollment_id": 320,
        "name": "Estudiante",
        "last_name": "Ejemplo 1",
        "enrollment_no": "00045",
        "student_active": true,
        "enrollment_status": "active",
        "enrolled_at": "2026-09-01",
        "ended_at": null,
        "end_reason": null
      },
      {
        "student_id": 46,
        "enrollment_id": 321,
        "name": "Estudiante",
        "last_name": "Ejemplo 2",
        "enrollment_no": "00046",
        "student_active": false,
        "enrollment_status": "active",
        "enrolled_at": "2027-01-10",
        "ended_at": null,
        "end_reason": null
      }
    ],
    "meta": {
      "total": 2
    }
  }
}
```

| Propiedad | Tipo JSON | Significado |
| --- | --- | --- |
| `data` | object | Padrón y contexto de la oferta. |
| `data.course_offering` | object | Contexto académico con la estructura común anterior. |
| `data.roster_generated_at` | string | Instante de generación en ISO 8601 UTC, con microsegundos y sufijo `Z`. |
| `data.students` | array de objetos | Matrículas vigentes incluidas en el padrón, ordenadas por `student_id`. |
| `data.students[].student_id` | integer | ID interno del expediente del estudiante. |
| `data.students[].enrollment_id` | integer | ID del registro de matrícula en la sección. |
| `data.students[].name` | string | Nombre registrado. |
| `data.students[].last_name` | string | Apellido registrado. |
| `data.students[].enrollment_no` | string | Número de matrícula del expediente. Conserva ceros iniciales. |
| `data.students[].student_active` | boolean | Estado del expediente, leído de `students.active`. |
| `data.students[].enrollment_status` | string | Estado de la matrícula. Todas las filas de un padrón exitoso tienen `active`. |
| `data.students[].enrolled_at` | string | Fecha de inicio de matrícula en formato `AAAA-MM-DD` con el esquema actual. El controlador serializaría `null` si recibiera una fecha nula, pero la columna es obligatoria. |
| `data.students[].ended_at` | string o null | Fecha de cierre en formato `AAAA-MM-DD` cuando existe. Si no hay valor, la clave se incluye con `null`. |
| `data.students[].end_reason` | string o null | Motivo de cierre almacenado. Si no hay valor, la clave se incluye con `null`. |
| `data.meta` | object | Metadatos del padrón. |
| `data.meta.total` | integer | Número de filas devueltas en `students`. |

El padrón completo se sirve en una sola respuesta. El esquema actual exige `students.enrollment_no` y el controlador devuelve el valor almacenado sin conversión. La sección OMR de `docs/API.md` menciona un posible `null` para este número, pero las migraciones actuales no permiten ese valor.

### Vigencia de inscripción

1. El controlador busca la oferta por `courseOfferingId` y obtiene la sección de esa oferta. El año y el grado del JSON provienen de la sección.
2. Consulta `student_enrollments` por el `section_id` de la oferta y `status = 'active'`. La pertenencia al padrón se toma de la matrícula. Los campos de sección y año del expediente, el estado del expediente y el estado de la oferta no intervienen en el filtro.
3. `active` es el estado que incluye la fila. `completed` identifica una matrícula cerrada, por ejemplo por traslado o al registrar una decisión de promoción. `withdrawn` identifica una matrícula retirada. Estos dos últimos estados quedan fuera del padrón.
4. `student_active: false` se devuelve tal cual si la matrícula sigue `active`. La consulta no compara `enrolled_at`, `ended_at` ni las fechas del año escolar con el reloj. El segundo estudiante capturado tiene inicio posterior a `roster_generated_at` y aparece en el padrón. Los campos de cierre, cuando tienen valor, se serializan tal como se describen arriba.
5. Para cada estudiante seleccionado, se cuentan **todas** sus matrículas con estado `active`, incluidas las de otras secciones o años. Si el conteo supera uno para cualquier estudiante seleccionado, la respuesta completa es HTTP 409.

## C. Padrón vacío

**`GET /api/integrations/omr/courses/226/roster` → HTTP 200**

```json
{
  "data": {
    "course_offering": {
      "id": 226,
      "subject": {
        "id": 1,
        "name": "Asignatura 1"
      },
      "section": {
        "id": 15,
        "name": "B"
      },
      "grade": {
        "id": 6,
        "name": "6.º"
      },
      "academic_year": {
        "id": 26,
        "name": "2026-2027"
      },
      "status": "active"
    },
    "roster_generated_at": "2026-12-07T12:00:00.000000Z",
    "students": [],
    "meta": {
      "total": 0
    }
  }
}
```

Una oferta existente sin matrículas activas en su sección produce un padrón válido. Conserva el contexto de la oferta, el instante de generación, `students: []` y `meta.total: 0`. También se capturó esta estructura en una sección cuya única matrícula estaba retirada. El control de conflictos solo evalúa estudiantes incluidos en el padrón, así que un conjunto vacío no activa el 409. La solicitud sigue sujeta a autenticación, permiso y existencia de la oferta. Una oferta inactiva puede consultarse por ID.

Las pruebas existentes verifican HTTP 200 y `students: []` al consultar secciones con matrículas cerradas. La captura adicional confirmó `meta.total: 0` y el cuerpo completo para una sección sin registros de matrícula.

## D. Conflicto de integridad

**`GET /api/integrations/omr/courses/125/roster` → HTTP 409**

En el escenario capturado, el estudiante 45 tenía una matrícula activa en la sección de la oferta y otra activa en otra sección.

```json
{
  "message": "Conflicting active enrollments in the roster."
}
```

## E. Errores de autenticación, autorización y oferta

Los cuerpos exactos de esta sección y de la anterior se capturaron con `app.debug=false`. Laravel añade campos de diagnóstico de excepción cuando se ejecuta con depuración habilitada.

### HTTP 401

**Cualquiera de los dos GET de OMR.** Token ausente, malformado, con secreto incorrecto o vencido. Los cuatro escenarios capturados devolvieron el mismo cuerpo. Un token revocado también devuelve 401 según la suite existente.

```json
{
  "message": "Unauthenticated."
}
```

### HTTP 403

**Cualquiera de los dos GET de OMR.** La credencial institucional vigente carece del permiso explícito `integration.omr.read` o su institución no coincide con la configurada. Ambos escenarios capturados devolvieron el mismo cuerpo.

```json
{
  "message": "Forbidden."
}
```

### HTTP 404

**`GET /api/integrations/omr/courses/99999/roster` → HTTP 404.** La solicitud tiene una credencial válida y el ID numérico no identifica una oferta existente.

```json
{
  "message": "Course offering not found."
}
```

Un ID que no coincide con el patrón de la ruta se resuelve antes de llegar al controlador. **`GET /api/integrations/omr/courses/abc/roster` → HTTP 404** tiene este cuerpo para esa URL.

```json
{
  "message": "The route api/integrations/omr/courses/abc/roster could not be found."
}
```

En estos errores, la raíz contiene `message` (string). Con depuración deshabilitada, ninguno incluye `data` ni `meta`.

## Cobertura y verificaciones pendientes

| Comportamiento | Implementación | Pruebas automatizadas existentes | Verificación adicional o pendiente |
| --- | --- | --- | --- |
| Asignaciones, filtro por docente y paginación | Consulta ordenada con `simplePaginate(100)`. | Dos asignaciones sin filtro, una filtrada, `has_more: false`, página vacía y `teacher_id=0` rechazado con 422. | Capturadas las dos páginas con 101 asignaciones. La rama `has_more: true` carece de una prueba persistente específica. |
| Campos del padrón, traslado y estado del expediente | Selección por sección y estado de matrícula. | JSON exacto con una fila de expediente inactivo, exclusión de matrículas retiradas o cerradas y consulta de secciones de origen e histórica vacías. | Capturadas dos filas, una con inicio futuro, y la consulta de una oferta inactiva. Fecha futura y oferta inactiva carecen de pruebas persistentes específicas. El cierre con campos no nulos en una matrícula activa se describe a partir del código. |
| Padrón vacío | HTTP 200, lista vacía y total cero. | Aserciones de HTTP 200 y `students: []` en secciones con matrículas cerradas. | Captura completa con `total: 0`, con y sin registros históricos. La suite no tiene una aserción específica del total cero ni un caso dedicado a una sección sin registros de matrícula. |
| HTTP 409 | Una matrícula activa adicional de cualquier sección provoca conflicto para un estudiante seleccionado. | Verifica 409, mensaje y ausencia de `data` para dos matrículas activas en distintas secciones. | Capturado el cuerpo exacto con depuración desactivada. |
| HTTP 401 y 403 | Middleware compartido por ambos endpoints. | Verifica estados para token ausente, malformado, personal, vencido, revocado, institución incorrecta y permiso explícito ausente. | Capturados los cuerpos exactos del padrón para los casos solicitados. Se comprobó también un secreto incorrecto con formato válido, caso sin prueba persistente específica. |
| HTTP 404 | Oferta inexistente o ID que no puede resolverse. | Verifica estado y mensaje para oferta inexistente. Para ID alfabético y entero fuera de rango verifica el estado. | Capturados los cuerpos para ID inexistente e ID alfabético. |
| Entorno desplegado | Rutas y middleware definidos en la aplicación. | Las pruebas se ejecutan con SQLite en memoria. | Pendiente comprobar los mismos casos HTTP en el entorno de integración o producción. |

## Referencias del repositorio

- [Rutas OMR](../api/routes/api.php) y [renderizado JSON para rutas API](../api/bootstrap/app.php).
- [Controlador OMR](../api/app/Infrastructure/Http/Controllers/Integrations/OmrController.php) y [middleware de autorización](../api/app/Infrastructure/Http/Middleware/AuthorizeOmr.php). El controlador consulta Eloquent y construye el JSON directamente mediante arrays y los métodos privados `offering()` y `reference()`. Estas rutas no delegan la consulta a un servicio de aplicación ni la serialización a un recurso JSON separado.
- Modelos de [asignación](../api/app/Infrastructure/Models/TeacherAssignment.php), [oferta](../api/app/Infrastructure/Models/CourseOffering.php), [sección](../api/app/Infrastructure/Models/Section.php), [matrícula](../api/app/Infrastructure/Models/StudentEnrollment.php), [estudiante](../api/app/Infrastructure/Models/Student.php) e [identidad institucional](../api/app/Infrastructure/Models/OmrClient.php).
- [Pruebas funcionales OMR](../api/tests/Feature/OmrIntegrationTest.php) y [documentación general de la integración](./API.md#18-integración-omr).
