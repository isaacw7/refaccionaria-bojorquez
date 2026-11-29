"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  collection,
  onSnapshot,
  query,
  where,
} from "firebase/firestore";
import { Icon } from "@/components/icon";
import { db, firebaseConfigured } from "@/lib/firebase";
import type { Product } from "@/lib/products";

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
  const [activeBrand, setActiveBrand] = useState("Todas");
  const [brandMenuOpen, setBrandMenuOpen] = useState(false);
  const [search, setSearch] = useState(initialQuery);
  const [loading, setLoading] = useState(firebaseConfigured);
  const [error, setError] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!selectedProduct || !dialog) return;

    if (!dialog.open) dialog.showModal();

    const { body, documentElement } = document;
    const scrollY = window.scrollY;
    const previousBodyStyles = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      right: body.style.right,
      width: body.style.width,
      overflow: body.style.overflow,
    };
    const previousRootOverflow = documentElement.style.overflow;

    documentElement.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.left = "0";
    body.style.right = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";

    return () => {
      documentElement.style.overflow = previousRootOverflow;
      Object.assign(body.style, previousBodyStyles);
      window.scrollTo(0, scrollY);
    };
  }, [selectedProduct]);

  const closeProductDialog = () => {
    if (dialogRef.current?.open) dialogRef.current.close();
    setSelectedProduct(null);
  };

  useEffect(() => {
    if (!db) return;

    const productsQuery = query(
      collection(db, "products"),
      where("active", "==", true),
    );
    const unsubscribe = onSnapshot(
      productsQuery,
      (snapshot) => {
        let invalidProducts = 0;
        const nextProducts = snapshot.docs.flatMap((document) => {
          const data = document.data();
          const { name, category, description, price } = data;
          if (
            typeof name !== "string" ||
            typeof category !== "string" ||
            typeof description !== "string" ||
            !(price === null ||
              (typeof price === "number" &&
                Number.isFinite(price) &&
                price >= 0))
          ) {
            invalidProducts += 1;
            console.error("Skipping malformed Firestore product", document.id);
            return [];
          }

          const brands =
            Array.isArray(data.brands) &&
            data.brands.every((brand: unknown) => typeof brand === "string")
              ? data.brands
              : undefined;

          return [
            {
              id: document.id,
              name,
              category,
              description: description
                .replace(/\s*\(Nota:\s*[^)]*\)/gi, "")
                .replace(/\s{2,}/g, " ")
                .trim(),
              price: price === 0 ? null : price,
              ...(typeof data.code === "string" ? { code: data.code } : {}),
              ...(brands ? { brands } : {}),
              ...(typeof data.model === "string" ? { model: data.model } : {}),
              ...(typeof data.year === "string" ? { year: data.year } : {}),
              ...(typeof data.image === "string" &&
              data.image.startsWith("https://res.cloudinary.com/h6ym3iro/")
                ? { image: data.image }
                : {}),
              ...(typeof data.badge === "string" ? { badge: data.badge } : {}),
            } satisfies Product,
          ];
        });

        setProducts(
          nextProducts.sort((left, right) =>
            left.name.localeCompare(right.name, "es-MX"),
          ),
        );
        setError(
          invalidProducts
            ? `${invalidProducts} producto(s) tienen información incompleta y no se muestran.`
            : "",
        );
        setLoading(false);
      },
      (cause) => {
        console.error("Could not read products from Firestore", cause);
        setError(
          "No se pudieron leer los productos. Verifica las reglas de lectura de Firestore.",
        );
        setLoading(false);
      },
    );

    return unsubscribe;
  }, []);

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("es-MX");
    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "Todos" || product.category === activeCategory;
      const matchesBrand =
        activeBrand === "Todas" || product.brands?.includes(activeBrand) === true;
      const matchesSearch =
        !query ||
        `${product.name} ${product.category} ${product.description} ${product.code ?? ""} ${product.brands?.join(" ") ?? ""} ${product.model ?? ""} ${product.year ?? ""}`
          .toLocaleLowerCase("es-MX")
          .includes(query);
      return matchesCategory && matchesBrand && matchesSearch;
    });
  }, [activeBrand, activeCategory, products, search]);
  const categories = useMemo(
    () => ["Todos", ...new Set(products.map((product) => product.category))],
    [products],
  );
  const availableBrands = useMemo(
    () =>
      [
        ...new Set(
          products.flatMap((product) =>
            product.brands?.filter((brand) => brand.trim()) ?? [],
          ),
        ),
      ].sort((left, right) => left.localeCompare(right, "es-MX")),
    [products],
  );
  const catalogError = firebaseConfigured
    ? error
    : "Falta configurar las variables NEXT_PUBLIC_FIREBASE_* para conectar Firestore.";

  return (
    <>
      {catalogError && (
        <div className="catalog-error" role="alert">
          {catalogError}
        </div>
      )}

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
          <div
            className={`brand-filter${brandMenuOpen ? " is-open" : ""}`}
            onMouseEnter={() => setBrandMenuOpen(true)}
            onMouseLeave={() => setBrandMenuOpen(false)}
            onFocus={() => setBrandMenuOpen(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                setBrandMenuOpen(false);
              }
            }}
          >
            <button
              className={`category-button brand-filter-trigger${activeBrand !== "Todas" ? " is-active" : ""}`}
              type="button"
              aria-expanded={brandMenuOpen}
              aria-controls="brand-filter-menu"
              onClick={() => setBrandMenuOpen(true)}
            >
              Marcas <span aria-hidden="true">▾</span>
            </button>
            <div
              className="brand-menu"
              id="brand-filter-menu"
              role="group"
              aria-label="Filtrar por marca"
            >
              <button
                className={`brand-menu-option${activeBrand === "Todas" ? " is-active" : ""}`}
                type="button"
                aria-pressed={activeBrand === "Todas"}
                onClick={() => setActiveBrand("Todas")}
              >
                Todas las marcas
              </button>
              {availableBrands.length ? (
                availableBrands.map((brand) => (
                  <button
                    className={`brand-menu-option${activeBrand === brand ? " is-active" : ""}`}
                    key={brand}
                    type="button"
                    aria-pressed={activeBrand === brand}
                    onClick={() => setActiveBrand(brand)}
                  >
                    {brand}
                  </button>
                ))
              ) : (
                <span className="brand-menu-empty">No hay marcas disponibles</span>
              )}
            </div>
          </div>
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
      ) : !firebaseConfigured || (error && !products.length) ? null : visibleProducts.length ? (
        <div className="product-grid">
          {visibleProducts.map((product, index) => (
            <article className="product-card" key={product.id}>
              <button
                className="product-card-open"
                onClick={() => setSelectedProduct(product)}
                type="button"
                aria-haspopup="dialog"
                aria-label={`Ver detalles de ${product.name}`}
              >
                <div className={`product-image product-image-${index % 4}`}>
                  {product.badge && <span className="product-badge">{product.badge}</span>}
                  <span className="product-category">{product.category}</span>
                  {product.image ? (
                    <Image
                      className="product-photo"
                      src={product.image}
                      alt={`Imagen de ${product.name}`}
                      fill
                      sizes="(max-width: 700px) 50vw, (max-width: 1024px) 33vw, 25vw"
                    />
                  ) : (
                    <ProductArtwork index={index} />
                  )}
                  <span className="product-index">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="product-info">
                  {product.code && (
                    <span className="product-code">Código: {product.code}</span>
                  )}
                  <h3>{product.name}</h3>
                  {(product.brands?.length || product.model || product.year) && (
                    <p className="product-application">
                      {product.brands?.length && `${product.brands.join(", ")} · `}
                      {product.model}
                      {product.year && ` · ${product.year}`}
                    </p>
                  )}
                  <p className="product-description">{product.description}</p>
                </div>
              </button>
              <div className="product-info product-actions-info">
                <div className="product-bottom">
                  <strong>
                    {product.price === null
                      ? "Consultar precio"
                      : money.format(product.price)}
                  </strong>
                  <a
                    className="product-link"
                    href={`https://wa.me/?text=${encodeURIComponent(`Hola, me interesa ${product.name}${product.code ? ` (código ${product.code})` : ""}.`)}`}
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
          {products.length === 0
            ? "Aún no hay productos activos en el catálogo."
            : "No encontramos productos con esos filtros. Intenta otra búsqueda."}
        </div>
      )}

      <dialog
        className="product-dialog"
        ref={dialogRef}
        aria-labelledby={selectedProduct ? "product-dialog-title" : undefined}
        aria-describedby={
          selectedProduct ? "product-dialog-description" : undefined
        }
        onClose={() => setSelectedProduct(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeProductDialog();
        }}
      >
        {selectedProduct && (
          <>
            <form
              className="product-dialog-close-form"
              method="dialog"
            >
              <button
                className="product-dialog-close"
                type="submit"
                aria-label="Cerrar detalles del producto"
              >
                <span aria-hidden="true">×</span>
              </button>
            </form>
            <div className="product-dialog-layout">
              <div className="product-dialog-image">
                {selectedProduct.image ? (
                  <Image
                    src={selectedProduct.image}
                    alt={`Imagen ampliada de ${selectedProduct.name}`}
                    fill
                    sizes="(max-width: 700px) 100vw, 55vw"
                    className="product-photo"
                    priority
                  />
                ) : (
                  <ProductArtwork index={products.indexOf(selectedProduct)} />
                )}
              </div>
              <div className="product-dialog-details">
                <span className="product-dialog-category">
                  {selectedProduct.category}
                </span>
                {selectedProduct.code && (
                  <span className="product-code">Código: {selectedProduct.code}</span>
                )}
                <h2 id="product-dialog-title">{selectedProduct.name}</h2>
                {selectedProduct.brands && selectedProduct.brands.length > 0 && (
                  <p className="product-dialog-meta">
                    <strong>Marca:</strong> {selectedProduct.brands.join(", ")}
                  </p>
                )}
                {selectedProduct.model && (
                  <p className="product-dialog-meta">
                    <strong>Aplicación:</strong> {selectedProduct.model}
                  </p>
                )}
                {selectedProduct.year && (
                  <p className="product-dialog-meta">
                    <strong>Año:</strong> {selectedProduct.year}
                  </p>
                )}
                <p
                  id="product-dialog-description"
                  className="product-dialog-description"
                >
                  {selectedProduct.description}
                </p>
                <strong className="product-dialog-price">
                  {selectedProduct.price === null
                    ? "Consultar precio"
                    : money.format(selectedProduct.price)}
                </strong>
                <a
                  className="button button-primary product-dialog-contact"
                  href={`https://wa.me/?text=${encodeURIComponent(`Hola, me interesa ${selectedProduct.name}${selectedProduct.code ? ` (código ${selectedProduct.code})` : ""}.`)}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  Consultar por WhatsApp <Icon name="arrow" size={18} />
                </a>
              </div>
            </div>
          </>
        )}
      </dialog>

      <div className="catalog-bottom">
        <span>¿NO ENCUENTRAS LO QUE BUSCAS?</span>
        <Link href="/#contacto">
          Pregúntanos, podemos ayudarte <Icon name="arrow" size={17} />
        </Link>
      </div>
    </>
  );
}
