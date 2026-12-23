# Share workspace layout between roles

The two panels now use the same density and palette. Extract the admin shell into components/portal/workspace-shell.tsx and common sizing into app/workspace.css. Each role owns its own route guard, navigation, preference cookie and additional stylesheet. The student command palette requests only the current student's tests and resources through an authenticated server action.

Treat COMPLETED as the student score release boundary in lists, detail pages and status polling. Preserve administrator inspection and zero marks. No database migration is required.

Student record lists opt into renderListItem and quickFilter in the shared DataTable. Callers without these options retain the standard table layout. Keep eligibility and score calculations in lib/student-progress.ts.
