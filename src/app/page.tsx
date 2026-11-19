"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/icon";
import { businessMapEmbedUrl, businessMapsUrl } from "@/lib/business";

const heroSlides = [
  {
    src: "/taller-carousel-1.jpg",
    alt: "Detalle de motor listo para recibir mantenimiento",
    caption: "Atención honesta para cuidar tu auto.",
    label: "CONOCEMOS CADA DETALLE",
  },
  {
    src: "/taller-carousel-2.jpg",
    alt: "Mecánico revisando el motor de un vehículo",
    caption: "Te orientamos con honestidad.",
    label: "SERVICIO CON CONFIANZA",
  },
  {
    src: "/taller-carousel-3.jpg",
    alt: "Vehículos dentro de un taller mecánico",
    caption: "Aquí estamos para ayudarte.",
    label: "CERCA DE TI, EN CADA CAMINO",
  },
];

export default function Home() {
  const [activeSlide, setActiveSlide] = useState(0);

  const showSlide = (direction: -1 | 1) => {
    setActiveSlide((current) =>
      (current + direction + heroSlides.length) % heroSlides.length,
    );
  };

  return (
    <main>
      <div className="topline">
        <span>Refacciones para tu auto, asesoría confiable</span>
        <a href="#contacto">
          ¿Necesitas ayuda? <span className="topline-detail">Estamos para ayudarte</span>
          <Icon name="arrow" size={15} />
        </a>
      </div>

      <header className="site-header">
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
        <nav className="main-nav" aria-label="Navegación principal">
          <Link href="/catalogo">Catálogo</Link>
          <a href="#nosotros">Nosotros</a>
          <a href="#ubicacion">Ubicación</a>
          <a href="#contacto">Contacto</a>
        </nav>
        <Link className="header-cta" href="/catalogo">
          Ver catálogo <Icon name="arrow" size={17} />
        </Link>
      </header>

      <section className="quick-search-section" aria-label="Buscar refacciones">
        <form action="/catalogo" method="get" className="quick-search-form">
          <Icon name="search" size={21} />
          <label className="visually-hidden" htmlFor="home-product-search">
            ¿Qué refacción buscas?
          </label>
          <input
            id="home-product-search"
            type="search"
            name="q"
            placeholder="¿Qué refacción buscas?"
          />
          <button type="submit">
            Buscar <Icon name="arrow" size={17} />
          </button>
        </form>
      </section>

      <section className="hero">
        <div className="hero-grid">
          <div className="hero-copy">
            <div className="eyebrow"><span /> TU REFACCIONARIA</div>
            <h1>
              <em>
                Tu mejor aliado
                <br />
                en cada reparación.
              </em>
            </h1>
            <p>
              Encuentra las refacciones que buscas, con atención cercana y
              la asesoría honesta de quienes conocen de autos.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/catalogo">
                Ver catálogo <Icon name="arrow" size={18} />
              </Link>
              <a className="button button-quiet" href="#nosotros">
                Conócenos <span>↓</span>
              </a>
            </div>
            <div className="hero-proof">
              <span className="proof-icon"><Icon name="shield" size={19} /></span>
              <span><strong>Asesoría honesta</strong><br />Cuenta con nosotros</span>
            </div>
          </div>
          <div className="hero-visual" role="region" aria-label="Fotos de nuestro servicio" aria-roledescription="carrusel">
            {heroSlides.map((slide, index) => (
              <div
                className={`carousel-slide${activeSlide === index ? " is-active" : ""}`}
                key={slide.src}
                aria-hidden={activeSlide !== index}
              >
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  sizes="(max-width: 620px) 90vw, (max-width: 850px) 45vw, 42vw"
                  priority={index === 0}
                  className="carousel-image"
                />
              </div>
            ))}
            <div className="carousel-shade" />
            <div className="visual-number">
              0{activeSlide + 1}<span> / 0{heroSlides.length}</span>
            </div>
            <div className="hero-stamp"><Icon name="shield" size={21} /><span>TRATO<br />DE CONFIANZA</span></div>
            <div className="hero-caption" aria-live="polite">
              <span>{heroSlides[activeSlide].label}</span>
              <b>{heroSlides[activeSlide].caption}</b>
            </div>
            <div className="carousel-controls" aria-label="Controles del carrusel">
              <button
                className="carousel-arrow carousel-arrow-previous"
                onClick={() => showSlide(-1)}
                type="button"
                aria-label="Ver imagen anterior"
              >
                <Icon name="arrow" size={17} />
              </button>
              <div className="carousel-dots" role="group" aria-label="Seleccionar imagen">
                {heroSlides.map((slide, index) => (
                  <button
                    className={`carousel-dot${activeSlide === index ? " is-active" : ""}`}
                    key={slide.src}
                    onClick={() => setActiveSlide(index)}
                    type="button"
                    aria-label={`Ver imagen ${index + 1}: ${slide.label.toLocaleLowerCase("es-MX")}`}
                    aria-pressed={activeSlide === index}
                  />
                ))}
              </div>
              <button
                className="carousel-arrow"
                onClick={() => showSlide(1)}
                type="button"
                aria-label="Ver siguiente imagen"
              >
                <Icon name="arrow" size={17} />
              </button>
            </div>
          </div>
        </div>
        <div className="hero-footer">
          <span>REFACCIONES · ASESORÍA · CONFIANZA</span>
          <Link href="/catalogo">DESCUBRE EL CATÁLOGO <span>↓</span></Link>
          <span>HECHO PARA EL CAMINO</span>
        </div>
      </section>

      <section className="benefits" id="nosotros" aria-label="Beneficios">
        <div className="benefit">
          <span className="benefit-icon"><Icon name="shield" /></span>
          <div><strong>Refacciones confiables</strong><small>Calidad para tu camino</small></div>
        </div>
        <div className="benefit">
          <span className="benefit-icon"><Icon name="wrench" /></span>
          <div><strong>Te asesoramos</strong><small>Recomendaciones honestas</small></div>
        </div>
        <div className="benefit">
          <span className="benefit-icon"><Icon name="truck" /></span>
          <div><strong>Atención cercana</strong><small>Estamos para ayudarte</small></div>
        </div>
      </section>

      <section className="location-section" id="ubicacion">
        <div className="location-copy">
          <div className="eyebrow"><span /> VISÍTANOS</div>
          <h2>Estamos cerca.<br /><em>Ven a conocernos.</em></h2>
          <p>Encuentra Refaccionaría Bojórquez y planea tu ruta directamente en Google Maps.</p>
          <div className="location-coordinates">
            <Icon name="pin" size={20} />
            <span>25.731525, -108.350624</span>
          </div>
          <a className="button button-primary location-button" href={businessMapsUrl} target="_blank" rel="noreferrer">
            Cómo llegar <Icon name="arrow" size={18} />
          </a>
        </div>
        <div className="location-map">
          <iframe
            src={businessMapEmbedUrl}
            title="Ubicación de Refaccionaría Bojórquez en Google Maps"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <a className="map-open-link" href={businessMapsUrl} target="_blank" rel="noreferrer">
            <Icon name="pin" size={17} /> Abrir en Google Maps
          </a>
        </div>
      </section>

      <section className="contact-banner" id="contacto">
        <div>
          <div className="eyebrow"><span /> AQUÍ EMPIEZA LA SOLUCIÓN</div>
          <h2>¿Buscas una pieza<br /><em>en especial?</em></h2>
        </div>
        <div className="contact-action">
          <p>Cuéntanos qué necesita tu auto. Te ayudamos a encontrar la refacción ideal.</p>
          <a
            className="button button-light"
            href="https://wa.me/?text=Hola%2C%20busco%20una%20refacci%C3%B3n."
            target="_blank"
            rel="noreferrer"
          >
            Escríbenos por WhatsApp <Icon name="arrow" size={18} />
          </a>
        </div>
        <div className="banner-decoration" aria-hidden="true">B.</div>
      </section>

      <footer className="site-footer">
        <Link className="brand brand-footer" href="/" aria-label="Refaccionaría Bojórquez, inicio">
          <span className="brand-mark"><Icon name="wrench" size={21} /></span>
          <span className="brand-copy"><strong>REFACCIONARÍA</strong><small>BOJÓRQUEZ</small></span>
        </Link>
        <nav className="footer-socials" aria-label="Redes sociales">
          <a
            href="https://www.facebook.com/share/19fR4Zasa9/"
            target="_blank"
            rel="noreferrer"
            aria-label="Facebook de Refaccionaría Bojórquez"
          >
            <Icon name="facebook" size={17} />
            <span>Facebook</span>
          </a>
          <a
            href="https://www.instagram.com/refabojorquez27?vrfl=MWluYWR0eXV6NXJmMw=="
            target="_blank"
            rel="noreferrer"
            aria-label="Instagram de Refaccionaría Bojórquez"
          >
            <Icon name="instagram" size={17} />
            <span>Instagram</span>
          </a>
        </nav>
        <div className="footer-meta">
          <span>Refacciones confiables y asesoría honesta.</span>
          <a href={businessMapsUrl} target="_blank" rel="noreferrer">
            <Icon name="pin" size={15} /> Ubicación
          </a>
          <Link href="#">Volver arriba ↑</Link>
          <small>© Refaccionaría Bojórquez</small>
        </div>
      </footer>
    </main>
  );
}
