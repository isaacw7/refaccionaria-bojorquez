# Refaccionaría Bojórquez

Sitio web para una refaccionaría, construido con Next.js y desplegable en Vercel. La página principal presenta el negocio; el catálogo independiente está en `/catalogo` y consulta los productos públicos mediante una Firebase Function y Firestore.

## Desarrollo local

```bash
npm install
npm run dev
```

Sin `NEXT_PUBLIC_PRODUCTS_API_URL`, `/catalogo` muestra productos de ejemplo. Copia `.env.example` a `.env.local` y asigna la URL desplegada de la función para consultar Firestore. El buscador del inicio abre el catálogo con el término ingresado.

## Fotos del carrusel

El carrusel de inicio usa imágenes de muestra guardadas en `public/taller-carousel-1.jpg`, `public/taller-carousel-2.jpg` y `public/taller-carousel-3.jpg`. Puedes reemplazarlas por fotos propias usando esos mismos nombres.

## Firebase y Firestore

1. Crea un proyecto de Firebase, habilita Firestore y selecciona el proyecto con `npx firebase-tools use --add`.
2. Desde la raíz del proyecto, instala las dependencias de Functions con `npm --prefix functions install`.
3. Despliega las reglas, el índice y la función: `npx firebase-tools deploy --only firestore:rules,firestore:indexes,functions`.
4. Copia la URL HTTPS de `getProducts` a `NEXT_PUBLIC_PRODUCTS_API_URL` en `.env.local` y reinicia Next.js.

El endpoint es de solo lectura y devuelve los documentos activos de la colección `products`. Las reglas bloquean el acceso directo desde clientes; la función utiliza el Admin SDK. Cada documento debe incluir:

```json
{
  "name": "Aceite sintético 5W-30",
  "category": "Lubricantes",
  "description": "Protección avanzada para motores.",
  "price": 289,
  "active": true,
  "badge": "Más vendido"
}
```

`badge` es opcional; `active` debe ser `true` para mostrar el producto. Las categorías deben coincidir con las opciones de `src/lib/products.ts`. Firebase Functions requiere un proyecto con facturación habilitada para desplegar.

## Vercel

Importa el repositorio en Vercel, conserva el comando de build predeterminado de Next.js y agrega `NEXT_PUBLIC_PRODUCTS_API_URL` en las variables de entorno de producción y preview. Usa la URL HTTPS publicada por Firebase. El endpoint permite CORS para que Vercel pueda solicitar el catálogo.
