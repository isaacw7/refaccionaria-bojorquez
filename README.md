# Refaccionaría Bojórquez

Sitio web para una refaccionaría, construido con Next.js y desplegable en Vercel. La página principal presenta el negocio; el catálogo independiente está en `/catalogo` y lee directamente productos públicos de Firestore.

## Desarrollo local

```bash
npm install
npm run dev
```

`/catalogo` escucha en tiempo real los productos activos de la colección `products` mediante el SDK web de Firebase. Copia `.env.example` a `.env.local`, rellena las variables con la configuración de tu aplicación web de Firebase y reinicia Next.js. El buscador del inicio abre el catálogo con el término ingresado.

## Fotos del carrusel

El carrusel de inicio usa imágenes de muestra guardadas en `public/taller-carousel-1.jpg`, `public/taller-carousel-2.jpg` y `public/taller-carousel-3.jpg`. Puedes reemplazarlas por fotos propias usando esos mismos nombres.

## Firebase y Firestore

1. Habilita Firestore y registra una aplicación web en Firebase Console.
2. Copia las variables de `.env.example` a `.env.local` y rellénalas con la configuración de la aplicación web.
3. Inicia sesión con `npx --yes firebase-tools@latest login` y despliega las reglas y el índice: `npx --yes firebase-tools@latest deploy --only firestore:rules,firestore:indexes --project refaccionaria-bojorquez`.

El catálogo consulta Firestore directamente y escucha los cambios en tiempo real. Las reglas permiten lectura pública solo de documentos activos de `products`; las escrituras desde el navegador y el acceso a otras colecciones permanecen bloqueados. El catálogo acepta estos campos:

```json
{
  "code": "PCM-F66-201",
  "name": "Portacarbones de marcha",
  "category": "Portacarbones de marcha",
  "description": "Cuatro escobillas y base aislante.",
  "price": null,
  "active": true,
  "brands": ["Ford"],
  "model": "F-150, Ranger, Lobo",
  "year": null,
  "image": "https://res.cloudinary.com/h6ym3iro/image/upload/..."
}
```

`badge` es opcional; `active` debe ser `true` para mostrar el producto. Las categorías del filtro se generan a partir de los productos disponibles. El precio `null` se muestra como “Consultar precio”. No se requiere desplegar Cloud Functions para que el catálogo funcione.

### Importar `productos-v2.json`

El script local de importación valida el archivo y por defecto solo hace una vista previa. Los códigos se usan como ID de documento en `products`; al confirmar la escritura, esos documentos se crean o actualizan sin borrar otros campos. Los precios `0` se guardan como `null`. Las anotaciones entre paréntesis que comienzan con “Nota:” se guardan en `internalNote` y se excluyen de la descripción pública.

Primero inicia sesión para Application Default Credentials con Google Cloud CLI (`gcloud auth application-default login`) y asegúrate de tener permisos de escritura en Firestore. Desde PowerShell, valida el archivo sin modificar Firebase:

```powershell
npm --prefix functions run import:products -- "C:\Users\Isaac\Downloads\productos-v2.json" --project refaccionaria-bojorquez
```

Solo después de revisar que la vista previa es correcta, agrega `--write` para guardar:

```powershell
npm --prefix functions run import:products -- "C:\Users\Isaac\Downloads\productos-v2.json" --project refaccionaria-bojorquez --write
```

El importador no elimina productos ni se ejecuta durante el despliegue. No guardes credenciales de Google dentro del repositorio.

## Vercel

Importa el repositorio en Vercel, conserva el comando de build predeterminado de Next.js y agrega las seis variables `NEXT_PUBLIC_FIREBASE_*` en producción y preview con los valores de la aplicación web de Firebase. Reinicia el despliegue después de guardarlas. La seguridad de los datos se controla con las reglas de Firestore.
