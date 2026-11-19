import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import ProductCatalog from "@/components/product-catalog";
import { Icon } from "@/components/icon";
import { businessMapsUrl } from "@/lib/business";

export const metadata = {
  title: "Catálogo | Refaccionaría Bojórquez",
  description: "Busca refacciones y productos para tu auto en Refaccionaría Bojórquez.",
};

async function CatalogResults({
  searchParams,
}: Pick<PageProps<"/catalogo">, "searchParams">) {
  const query = (await searchParams).q;
  return <ProductCatalog initialQuery={typeof query === "string" ? query : ""} />;
}

export default function CatalogPage({
  searchParams,
}: PageProps<"/catalogo">) {
  return (
    <main>
      <div className="topline">
        <span>Refacciones para tu auto, asesoría confiable</span>
        <Link href="/">Volver al inicio <Icon name="arrow" size={15} /></Link>
      </div>
      <header className="site-header catalog-page-header">
        <Link className="brand" href="/" aria-label="Refaccionaría Bojórquez, inicio">
          <Image
            className="brand-logo"
            src="/logo-refaccionaria-bojorquez.jpeg"
            alt="Logotipo de Refaccionaría Bojórquez"
            width={120}
            height={80}
            priority
          />
          <span className="brand-copy">
            <strong>REFACCIONARÍA</strong>
            <small>BOJÓRQUEZ</small>
          </span>
        </Link>
        <Link className="header-cta" href="/">
          Inicio <Icon name="arrow" size={17} />
        </Link>
      </header>

      <section className="catalog-section standalone-catalog">
        <div className="section-heading">
          <div>
            <div className="eyebrow"><span /> REFACCIONES PARA TU AUTO</div>
            <h1>Encuentra lo que <em>necesitas.</em></h1>
          </div>
          <p>Busca por nombre o categoría y encuentra la pieza ideal para tu camino.</p>
        </div>
        <Suspense fallback={<div className="catalog-state" role="status">Preparando el catálogo…</div>}>
          <CatalogResults searchParams={searchParams} />
        </Suspense>
      </section>

      <footer className="catalog-page-footer">
        <span>Refaccionaría Bojórquez · Refacciones y asesoría automotriz</span>
        <a href={businessMapsUrl} target="_blank" rel="noreferrer">
          <Icon name="pin" size={15} /> Ubicación
        </a>
      </footer>
    </main>
  );
}
