type JsonLdProps = { data: Record<string, unknown> };

/** Server-rendered `<script type="application/ld+json">`. `<` is escaped so content can never close the tag. */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
