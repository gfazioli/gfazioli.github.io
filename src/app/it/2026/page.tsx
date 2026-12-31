import { JsonLd } from "@/components/JsonLd";
import { YearPage } from "@/components/YearPage";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { buildYearJsonLd, buildYearMetadata } from "@/lib/year";

export const metadata = buildYearMetadata("it");

export default function Page() {
  return (
    <>
      <JsonLd data={buildYearJsonLd("it")} />
      <YearPage lang="it" dict={getDictionary("it")} />
    </>
  );
}
