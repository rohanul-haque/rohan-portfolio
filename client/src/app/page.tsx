import { Button } from "@/components/ui/button";

// Temporary DS-01 verification page — replaced by the real home page in FS-16.
export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-3xl">neobrutalism.dev is wired up</h1>
      <p className="text-muted-foreground">Toggle dark mode by adding class “dark” to the html element.</p>
      <div className="flex flex-wrap gap-4">
        <Button>Default</Button>
        <Button variant="neutral">Neutral</Button>
        <Button variant="reverse">Reverse</Button>
      </div>
    </main>
  );
}
