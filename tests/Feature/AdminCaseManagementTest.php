<?php

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

uses(RefreshDatabase::class);

function adminCaseFixture(array $overrides = []): int
{
    $index = DB::table('students')->count() + 1;
    $department = DB::table('departments')->insertGetId(['department_name' => 'Engineering '.$index], 'department_id');
    $program = DB::table('programs')->insertGetId(['department_id' => $department, 'program' => 'BS IT'], 'program_id');
    $student = DB::table('students')->insertGetId(['program_id' => $program, 'student_name' => 'Case Student '.$index, 'sr_code' => '26-'.str_pad((string) (12345 + $index), 5, '0', STR_PAD_LEFT), 'gsuite' => 'case'.$index.'@example.test', 'password' => 'unused'], 'student_id');
    $guard = DB::table('guards')->insertGetId(['name' => 'Case Guard '.$index, 'email' => 'guard'.$index.'@example.test', 'password' => 'unused'], 'guard_id');
    $violation = DB::table('violations')->insertGetId(['violation_name' => 'Improper Uniform', 'violation_weight' => 'Major'], 'violation_id');

    return DB::table('violation_reports')->insertGetId(array_merge([
        'student_id' => $student, 'guard_id' => $guard, 'violation_id' => $violation,
        'classification' => 'Major', 'status' => 'Pending Verification', 'incident_at' => now()->subDay(),
        'location' => 'Main gate', 'incident_statement' => 'Uniform violation', 'submission_token' => (string) Str::uuid(),
        'created_at' => now(), 'updated_at' => now(),
    ], $overrides));
}

beforeEach(fn () => $this->withSession(['svrms_role' => 'admin', 'svrms_id' => 1]));

test('case list search matches student code violation and guard', function () {
    adminCaseFixture();

    foreach (['Case Student', '26-12346', 'Improper Uniform', 'Case Guard'] as $search) {
        $this->get('/admin/cases?search='.urlencode($search))->assertOk()
            ->assertViewHas('cases', fn ($cases) => $cases->total() === 1);
    }
    $this->get('/admin/cases?search=not-found')->assertOk()
        ->assertViewHas('cases', fn ($cases) => $cases->total() === 0);
});

test('case list applies classification and status filters together', function () {
    adminCaseFixture();
    adminCaseFixture(['status' => 'Confirmed', 'classification' => 'Minor', 'submission_token' => (string) Str::uuid()]);

    $this->get('/admin/cases?classification=Minor&status=Confirmed')->assertOk()
        ->assertViewHas('cases', fn ($cases) => $cases->total() === 1 && $cases->first()->status === 'Confirmed');
});

test('review and return actions record status notes and audit entries', function () {
    $id = adminCaseFixture();

    $this->patch('/admin/cases/'.$id, ['action' => 'review', 'notes' => 'Reviewing evidence'])->assertRedirect();
    $this->assertDatabaseHas('violation_reports', ['id' => $id, 'status' => 'Under Review', 'investigation_notes' => 'Reviewing evidence']);
    $this->assertDatabaseHas('report_actions', ['violation_report_id' => $id, 'action' => 'Under Review', 'actor_id' => 1, 'notes' => 'Reviewing evidence']);

    $this->patch('/admin/cases/'.$id, ['action' => 'return', 'notes' => 'Please attach the incident log'])->assertRedirect();
    $this->assertDatabaseHas('violation_reports', ['id' => $id, 'status' => 'Returned for Clarification', 'investigation_notes' => 'Please attach the incident log']);
    $this->assertDatabaseHas('report_actions', ['violation_report_id' => $id, 'action' => 'Returned for Clarification']);
});

test('dismiss action closes the case without creating a student record', function () {
    $id = adminCaseFixture();

    $this->patch('/admin/cases/'.$id, ['action' => 'dismiss', 'notes' => 'Insufficient evidence'])->assertRedirect();

    $this->assertDatabaseHas('violation_reports', ['id' => $id, 'status' => 'Dismissed', 'decision_reason' => 'Insufficient evidence']);
    $this->assertDatabaseHas('report_actions', ['violation_report_id' => $id, 'action' => 'Dismissed', 'notes' => 'Insufficient evidence']);
    $this->assertDatabaseCount('records', 0);
    $this->patchJson('/admin/cases/'.$id, ['action' => 'review'])->assertUnprocessable();
});

test('admin case list filters pending cases and excludes closed cases', function () {
    adminCaseFixture();
    adminCaseFixture(['status' => 'Confirmed', 'submission_token' => (string) Str::uuid()]);

    $this->get('/admin/cases?pending=1')->assertOk()
        ->assertViewHas('cases', fn ($cases) => $cases->total() === 1);
});

test('admin case list filters by status', function () {
    adminCaseFixture();
    adminCaseFixture(['status' => 'Dismissed', 'submission_token' => (string) Str::uuid()]);

    $this->get('/admin/cases?status=Dismissed')->assertOk()
        ->assertViewHas('cases', fn ($cases) => $cases->total() === 1 && $cases->first()->status === 'Dismissed');
});

test('admin case list filters by classification', function () {
    adminCaseFixture();
    adminCaseFixture(['classification' => 'Minor', 'submission_token' => (string) Str::uuid()]);

    $this->get('/admin/cases?classification=Minor')->assertOk()
        ->assertViewHas('cases', fn ($cases) => $cases->total() === 1 && $cases->first()->classification === 'Minor');
});

test('admin case list returns an empty collection for a search with no match', function () {
    adminCaseFixture();

    $this->get('/admin/cases?search=does-not-exist')->assertOk()
        ->assertViewHas('cases', fn ($cases) => $cases->total() === 0);
});

test('admin case list rejects a non-string search filter', function () {
    $this->getJson('/admin/cases?search[]=invalid')->assertUnprocessable()
        ->assertJsonValidationErrors('search');
});

test('admin case list rejects an unsupported status filter', function () {
    $this->getJson('/admin/cases?status=Unknown')->assertUnprocessable()
        ->assertJsonValidationErrors('status');
});

test('admin case list rejects an unsupported classification filter', function () {
    $this->getJson('/admin/cases?classification=Critical')->assertUnprocessable()
        ->assertJsonValidationErrors('classification');
});

test('admin case list rejects an invalid page number', function () {
    $this->getJson('/admin/cases?page=0')->assertUnprocessable()
        ->assertJsonValidationErrors('page');
});

test('admin case detail displays the report and student identifiers', function () {
    $id = adminCaseFixture();

    $this->get('/admin/cases/'.$id)->assertOk()
        ->assertSee('Case Student 1')->assertSee('26-12346')
        ->assertSee('Improper Uniform')->assertSee('Case Guard 1');
});

test('admin case detail returns not found for a missing report', function () {
    $this->get('/admin/cases/99999')->assertNotFound();
});

test('review action saves notes without creating a student record', function () {
    $id = adminCaseFixture();

    $this->patch('/admin/cases/'.$id, ['action' => 'review', 'notes' => 'Evidence is being reviewed'])->assertRedirect();

    $this->assertDatabaseHas('violation_reports', ['id' => $id, 'status' => 'Under Review', 'investigation_notes' => 'Evidence is being reviewed']);
    $this->assertDatabaseCount('records', 0);
});

test('return action saves clarification notes and leaves the case open', function () {
    $id = adminCaseFixture();

    $this->patch('/admin/cases/'.$id, ['action' => 'return', 'notes' => 'Please provide an incident log'])->assertRedirect();

    $this->assertDatabaseHas('violation_reports', ['id' => $id, 'status' => 'Returned for Clarification', 'investigation_notes' => 'Please provide an incident log']);
    $this->assertDatabaseCount('records', 0);
});

test('confirmation creates a single student record and closes the case', function () {
    $id = adminCaseFixture();

    $this->patch('/admin/cases/'.$id, ['action' => 'confirm', 'notes' => 'Verified'])->assertRedirect();

    $this->assertDatabaseHas('violation_reports', ['id' => $id, 'status' => 'Confirmed']);
    $this->assertDatabaseCount('records', 1);
    $this->patchJson('/admin/cases/'.$id, ['action' => 'confirm'])->assertUnprocessable();
    $this->assertDatabaseCount('records', 1);
});

test('case action rejects a missing action field', function () {
    $id = adminCaseFixture();

    $this->patchJson('/admin/cases/'.$id, [])->assertUnprocessable()
        ->assertJsonValidationErrors('action');
    $this->assertDatabaseHas('violation_reports', ['id' => $id, 'status' => 'Pending Verification']);
});

test('scheduling a meeting without a date does not send mail or change case status', function () {
    $id = adminCaseFixture();
    Mail::fake();

    $this->patch('/admin/cases/'.$id, ['action' => 'notice'])->assertSessionHasErrors('meeting_at');

    Mail::assertNothingSent();
    $this->assertDatabaseHas('violation_reports', ['id' => $id, 'status' => 'Pending Verification']);
});
