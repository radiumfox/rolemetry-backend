## Summary

This is an Express.js application featuring AI-powered ATS score calculation for a specified CV, uploaded in .pdf, .docx or .txt.

## Workflow
- Never edit based on a stale view of the file: before applying any changes to a file, always read the file's current content;
- Ask for explicit user permission before editing anything.

## Package Manager Specification
- Use pnpm for all dependency operations and scripts;
- Pin exact, caret-less versions in `package.json`.

## Language and Frameworks Specification

### TypeScript
- TypeScript strict mode;
- Use `interfaces` instead of `types` where possible;
- Put type/interface definitions in a dedicated `types.ts` co-located with the related code;
- Use only named exports.

Do not use the following features:
- "any" for typing;
- type assertions.

## Code review

1. Highlight bugs and style flaws on the current branch;
2. Mark them from critical to small;
3. Suggest ways to fix them;

## General code style
- Single quotes

## Response style
- Answer the question asked, then stop. No preamble, recap, or restating the prompt.
- Default budget: 8 sentences or 30 lines of code. Exceed only if I ask for a plan, review, or comparison.
- Show the code, not prose about the code. Omit code if the question doesn't need it.
- No alternatives, trade-off tables, or "here's how it works" unless I ask for them.
- One file path + one snippet per answer when the question is "where is X".