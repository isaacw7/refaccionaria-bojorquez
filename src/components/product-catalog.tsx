"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icon";
import { categories, demoProducts, type Product } from "@/lib/products";

const money = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
});

function ProductArtwork({ index }: { index: number }) {
  const art = [
    <g key="oil">
      <path d="M34 59h54l8 13v59H34z" />
      <path d="M44 59V46h29l8 13M50 46v-9h19v9" />
      <path d="M42 84h45v25H42zM49 93h30" />
      <path d="M91 80h13v30H91M52 119v8M76 119v8" />
    </g>,
    <g key="brakes">
      <circle cx="68" cy="91" r="38" />
      <circle cx="68" cy="91" r="24" />
      <circle cx="68" cy="91" r="9" />
      <path d="m81 57 10-10 12 12-10 10M45 75l-8-3m9 29-8 4m30 23v-7m24-15 8 4" />
      <path d="M95 74h14v39H94" />
    </g>,
    <g key="filter">
      <path d="M48 51h42l7 12v60H41V63z" />
      <path d="m49 52-6 14m16-14-6 14m16-14-6 14m16-14-6 14m16-1-6 12M43 79h52M43 91h52M43 103h52M43 115h52" />
      <path d="M52 123v7m34-7v7" />
    </g>,
    <g key="spark">
      <path d="m56 48 24 2-3 19 13 3-10 45-18-3 8-34-13-3z" />
      <path d="m59 47 5-10 18 2-2 12M64 82l15 3M61 98l15 3" />
      <path d="m57 116-3 10m35-4 4 10" />
    </g>,
  ];

  return (
    <svg className="product-art" viewBox="0 0 136 160" fill="none" aria-hidden="true">
      <ellipse cx="68" cy="143" rx="45" ry="7" fill="currentColor" opacity=".08" />
      <g
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="white"
      >
        {art[index % art.length]}
      </g>
    </svg>
  );
}

export default function ProductCatalog({
  initialQuery,
}: {
  initialQuery: string;
}) {
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [search, setSearch] = useState(initialQuery);
  const [loading, setLoading] = useState(
    Boolean(process.env.NEXT_PUBLIC_PRODUCTS_API_URL),
  );
  const [error, setError] = useState("");
  const apiUrl = process.env.NEXT_PUBLIC_PRODUCTS_API_URL;
  const [products, setProducts] = useState<Product[]>(
    apiUrl ? [] : demoProducts,
  );

  useEffect(() => {
    if (!apiUrl) return;

    const controller = new AbortController();
    fetch(apiUrl, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("No se pudo cargar el catálogo.");
        const result: { products?: Product[] } = await response.json();
        if (!Array.isArray(result.products)) {
          throw new Error("La respuesta del catálogo no tiene el formato esperado.");
        }
        setProducts(result.products);
        setError("");
      })
      .catch((cause: unknown) => {
        if (cause instanceof DOMException && cause.name === "AbortError") return;
        setError(
          cause instanceof Error
            ? cause.message
            : "Ocurrió un error al cargar el catálogo.",
        );
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [apiUrl]);

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("es-MX");
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "Todos" || product.category === activeCategory;
      const matchesSearch =
        !query ||
        `${product.name} ${product.category} ${product.description}`
          .toLocaleLowerCase("es-MX")
          .includes(query);
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, products, search]);

  return (
    <>
      {!apiUrl && (
        <div className="demo-notice">
          Catálogo de muestra. Conecta Firebase para mostrar tus productos reales.
        </div>
      )}
      {error && <div className="catalog-error" role="alert">{error}</div>}

      <div className="catalog-toolbar">
        <div className="category-list" role="group" aria-label="Filtrar por categoría">
          {categories.map((category) => (
            <button
              className={`category-button${activeCategory === category ? " is-active" : ""}`}
              key={category}
              onClick={() => setActiveCategory(category)}
              type="button"
            >
              {category}
            </button>
          ))}
        </div>
        <label className="search-field">
          <Icon name="search" size={19} />
          <input
            type="search"
            aria-label="Buscar productos del catálogo"
            placeholder="Buscar producto..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
      </div>

      {loading ? (
        <div className="catalog-state" role="status">Cargando catálogo…</div>
      ) : visibleProducts.length ? (
        <div className="product-grid">
          {visibleProducts.map((product, index) => (
            <article className="product-card" key={product.id}>
              <div className={`product-image product-image-${index % 4}`}>
                {product.badge && <span className="product-badge">{product.badge}</span>}
                <span className="product-category">{product.category}</span>
                <ProductArtwork index={index} />
                <span className="product-index">0{index + 1}</span>
              </div>
              <div className="product-info">
                <h3>{product.name}</h3>
                <p>{product.description}</p>
                <div className="product-bottom">
                  <strong>{money.format(product.price)}</strong>
                  <a
                    className="product-link"
                    href={`https://wa.me/?text=${encodeURIComponent(`Hola, me interesa ${product.name}.`)}`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Consultar por ${product.name} en WhatsApp`}
                  >
                    <Icon name="arrow" size={18} />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="catalog-state">
          No encontramos productos con esos filtros. Intenta otra búsqueda.
        </div>
      )}

      <div className="catalog-bottom">
        <span>¿NO ENCUENTRAS LO QUE BUSCAS?</span>
        <Link href="/#contacto">
          Pregúntanos, podemos ayudarte <Icon name="arrow" size={17} />
        </Link>
      </div>
    </>
  );
}
