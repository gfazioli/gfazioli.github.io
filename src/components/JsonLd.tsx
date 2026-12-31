/**
 * Structured data for the page. Rendered server-side into the static HTML, so
 * a crawler sees it without running anything.
 */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // The payload is built from our own data files, never from user input.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
