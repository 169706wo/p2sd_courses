<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## Supabase Table Creation & Access Rules

테이블을 생성(또는 스키마 정의/마이그레이션)하거나 액세스 로직을 작성할 때는 항상 다음 규칙을 준수한다:

1. **Role 기반 명시적 권한 부여 (GRANT)**:
   - `anon` 및 `authenticated` 역할(Role)이 PostgREST API를 통해 테이블에 접근할 수 있도록 명시적인 GRANT SQL 문(`SELECT`, `INSERT`, `UPDATE`, `DELETE` 등)을 반드시 포함한다.
   - 예시:
     ```sql
     GRANT ALL ON TABLE <table_name> TO authenticated;
     GRANT SELECT ON TABLE <table_name> TO anon; -- 필요에 따라 적절한 권한 부여
     ```

2. **Row Level Security (RLS) 및 Policy 필수 설정**:
   - 테이블 생성 시 반드시 RLS를 활성화한다:
     ```sql
     ALTER TABLE <table_name> ENABLE ROW LEVEL SECURITY;
     ```
   - 기본적으로 **인증된 유저(`authenticated`)만 읽고 쓸 수 있도록** Policy를 함께 작성한다:
     ```sql
     -- 예: 인증된 사용자 전체 또는 본인 데이터만 접근 정책
     CREATE POLICY "Allow authenticated read access"
     ON <table_name>
     FOR SELECT
     TO authenticated
     USING (true);

     CREATE POLICY "Allow authenticated insert/update/delete access"
     ON <table_name>
     FOR ALL
     TO authenticated
     USING (auth.uid() = user_id)
     WITH CHECK (auth.uid() = user_id);
     ```

