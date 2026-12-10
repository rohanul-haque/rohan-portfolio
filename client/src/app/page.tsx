import { Button } from "@/components/ui/button";

// Temporary DS-01/DS-02 verification page — replaced by the real home page in FS-16.
const sampleHtml = `
<h2>Why indexes matter</h2>
<p>A query without an index scans every document. Use <code>createIndex</code> early.</p>
<h3>Checklist</h3>
<ul><li>Measure with explain()</li><li>Index the filter fields</li></ul>
<blockquote>Premature optimisation is the root of all evil.</blockquote>
<pre><code>db.posts.createIndex({ slug: 1 }, { unique: true })</code></pre>
<p><a href="https://example.com">A link</a></p>
`;

export default function Home() {
  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 p-8">
      <h1 className="text-3xl">neobrutalism.dev is wired up</h1>
      <p className="font-bangla text-muted-foreground">
        রোহানুল হক রোহান — মার্ন স্ট্যাক ডেভেলপার
      </p>
      <div className="flex flex-wrap gap-4">
        <Button>Default</Button>
        <Button variant="neutral">Neutral</Button>
        <Button variant="reverse">Reverse</Button>
      </div>
      <div
        className="prose-brutal"
        dangerouslySetInnerHTML={{ __html: sampleHtml }}
      />
    </main>
  );
}
