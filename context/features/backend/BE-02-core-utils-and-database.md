# BE-02 — Database connection + core utilities

**Layer:** Backend (server + shared) · **Phase:** 1 · **Depends on:** BE-01
**Reference:** `architecture.md` §4 · `code-standards.md` Backend

## Goal
MongoDB connects at boot; every later feature can use the response helpers, `ApiError`, `validate()` middleware, error handler, pagination, slug, HTML sanitiser, reading-time util, and the shared embedded schemas.

## Files
- `server/src/config/db.ts`
- `server/src/utils/apiError.ts`
- `server/src/utils/response.ts`
- `server/src/middleware/validate.ts`
- `server/src/middleware/error.ts`
- `server/src/utils/paginate.ts`
- `server/src/utils/slug.ts`
- `server/src/utils/sanitizeHtml.ts`
- `server/src/utils/readingTime.ts`
- `server/src/models/_shared.ts`
- `shared/src/schemas/common.ts`

## Spec
- `db.ts`: `mongoose.set("strictQuery", true); mongoose.set("sanitizeFilter", true); await mongoose.connect(env.MONGODB_URI)`; graceful shutdown on SIGINT/SIGTERM.
- `ApiError(status, code, message, details?)`; `ok(res, data, meta?)`, `created(res, data)`, `noContent(res)`.
- `validate({ body?, query?, params? })`: `safeParse`; on failure throw `ApiError(400,"VALIDATION_ERROR","Invalid input", z.flattenError(err))`; on success put parsed values on `res.locals.body/query/params` (Express 5 `req.query` is read-only).
- `error.ts`: maps ApiError, Mongoose `CastError` → 404, duplicate key 11000 → 409 `CONFLICT`, Multer `LIMIT_FILE_SIZE` → 413; hides stack in production; plus `notFound` handler for unknown routes.
- `paginate(model, filter, { page, limit, sort, select })` → `{ items, meta }` with `Promise.all([find, countDocuments])`.
- `uniqueSlug(Model, text, excludeId?)`: slugify lower/strict; Bangla-only text → `item-<6 chars>`; add `-2`, `-3` on conflict.
- `sanitizeRichHtml(html)`: allow `h2 h3 p br strong em u s a ul ol li blockquote code pre img hr`; attrs `a[href,target,rel]`, `img[src,alt,width,height]`, `code[class]`; schemes http/https/mailto; force `rel="noopener noreferrer" target="_blank"` on links.
- `readingTime(htmlOrText)` → minutes = ceil(words/200), min 1.
- `_shared.ts` Mongoose sub-schemas (`_id:false`): `mediaRefSchema { url, publicId, width, height, format, alt }`, `seoFieldsSchema { title, description, ogImage: mediaRef, noindex }`.
- `shared/src/schemas/common.ts`:
```ts
export const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid id");
export const idParams = z.object({ id: objectId });
export const slugSchema = z.string().trim().max(90).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "lowercase-with-dashes");
export const urlOrEmpty = z.union([z.url(), z.literal("")]).optional();
export const pagination = z.object({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(50).default(12), q: z.string().trim().max(100).optional() });
export const reorderSchema = z.object({ ids: z.array(objectId).min(1).max(200) });
export const mediaRefSchema = z.object({ url: z.url(), publicId: z.string().min(1), width: z.number().int().optional(), height: z.number().int().optional(), format: z.string().optional(), alt: z.string().max(160).default("") });
export const seoFieldsSchema = z.object({ title: z.string().max(60).optional(), description: z.string().max(160).optional(), ogImage: mediaRefSchema.nullable().optional(), noindex: z.boolean().optional() });
```

## Tasks
- [x] **1.** Write `db.ts` and connect before `listen` in `server.ts`.
- [x] **2.** Write ApiError + response helpers.
- [x] **3.** Write `validate` middleware.
- [x] **4.** Write error + notFound handlers and register them last in `app.ts`.
- [x] **5.** Write `paginate`, `uniqueSlug`, `sanitizeRichHtml`, `readingTime` with unit tests.
- [x] **6.** Write `_shared.ts` sub-schemas and `shared/src/schemas/common.ts`.

## Acceptance
- Unknown route → 404 envelope; thrown ApiError → its status + envelope.
- `sanitizeRichHtml("<p onclick=x>hi</p><script>bad()</script>")` → `<p>hi</p>`.
- Unit tests pass (`npm run test -w server`).

## When done
Tick the tasks above, set this feature to ✅ in `context/progress-tracker.md`, and reply with changed files + how to test.
