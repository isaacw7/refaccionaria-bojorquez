import { readFile } from "node:fs/promises";
import path from "node:path";
import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

function parseArguments(args) {
  const options = { write: false, projectId: undefined, sourcePath: undefined };

  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];
    if (argument === "--write") {
      options.write = true;
    } else if (argument === "--project") {
      options.projectId = args[index + 1];
      index += 1;
    } else if (argument.startsWith("--")) {
      throw new Error(`Opción no reconocida: ${argument}`);
    } else if (!options.sourcePath) {
      options.sourcePath = argument;
    } else {
      throw new Error(`Argumento inesperado: ${argument}`);
    }
  }

  if (!options.sourcePath) {
    throw new Error(
      'Indica la ruta del JSON. Ejemplo: npm run import:products -- "C:\\ruta\\productos.json"',
    );
  }
  if (options.projectId !== undefined && !options.projectId.trim()) {
    throw new Error("El ID del proyecto indicado está vacío.");
  }
  if (options.write && !options.projectId) {
    throw new Error("Para escribir, especifica el proyecto con --project.");
  }

  return options;
}

function validateProducts(value) {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error("El archivo debe contener un arreglo de productos no vacío.");
  }

  const codes = new Set();
  return value.map((item, index) => {
    const label = `Producto ${index + 1}`;
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new Error(`${label}: se esperaba un objeto.`);
    }

    const code = typeof item.codigo === "string" ? item.codigo.trim() : "";
    if (!code || code.includes("/")) {
      throw new Error(`${label}: codigo debe ser texto y no puede estar vacío ni contener "/".`);
    }
    if (codes.has(code)) {
      throw new Error(`Código duplicado en el archivo: ${code}.`);
    }
    codes.add(code);

    const brands = item.marca;
    if (
      !Array.isArray(brands) ||
      brands.length === 0 ||
      brands.some((brand) => typeof brand !== "string" || !brand.trim())
    ) {
      throw new Error(`${code}: marca debe ser un arreglo de textos no vacíos.`);
    }

    for (const sourceField of ["pieza", "categoria", "modelo", "descripcion"]) {
      if (typeof item[sourceField] !== "string" || !item[sourceField].trim()) {
        throw new Error(`${code}: ${sourceField} debe ser texto no vacío.`);
      }
    }

    if (
      typeof item.precio !== "number" ||
      !Number.isFinite(item.precio) ||
      item.precio < 0
    ) {
      throw new Error(`${code}: precio debe ser un número no negativo.`);
    }
    if (typeof item.active !== "boolean") {
      throw new Error(`${code}: active debe ser verdadero o falso.`);
    }

    let image;
    if (item.imagen) {
      try {
        const imageUrl = new URL(item.imagen);
        if (
          imageUrl.protocol !== "https:" ||
          imageUrl.hostname !== "res.cloudinary.com" ||
          !imageUrl.pathname.startsWith("/h6ym3iro/")
        ) {
          throw new Error();
        }
        image = imageUrl.toString();
      } catch {
        throw new Error(`${code}: imagen debe ser una URL HTTPS válida de Cloudinary.`);
      }
    }

    const internalNotes = [];
    const description = item.descripcion
      .replace(/\s*\(Nota:\s*([^)]*)\)/gi, (_match, note) => {
        internalNotes.push(note.trim());
        return "";
      })
      .replace(/\s{2,}/g, " ")
      .trim();

    return {
      id: code,
      data: {
        code,
        name: item.pieza.trim(),
        category: item.categoria.trim(),
        description,
        price: item.precio === 0 ? null : item.precio,
        active: item.active,
        brands: brands.map((brand) => brand.trim()),
        model: item.modelo.trim(),
        year:
          typeof item.anio === "string" && item.anio.trim()
            ? item.anio.trim()
            : null,
        image: image ?? null,
        internalNote: internalNotes.length ? internalNotes.join(" ") : null,
      },
    };
  });
}

async function main() {
  const options = parseArguments(process.argv.slice(2));
  const sourcePath = path.resolve(options.sourcePath);
  const rawData = await readFile(sourcePath, "utf8");
  const products = validateProducts(JSON.parse(rawData));

  console.log(`Archivo validado: ${sourcePath}`);
  console.log(`Productos listos: ${products.length}`);
  console.log("Los precios iguales a cero se guardarán como null (sin precio capturado).");
  console.log("Los códigos se usarán como ID; los documentos existentes se actualizarán.");
  for (const product of products) {
    const price =
      product.data.price === null
        ? "Consultar precio"
        : `$${product.data.price}`;
    console.log(`- ${product.id}: ${product.data.name} | ${product.data.category} | ${price}`);
  }

  if (!options.write) {
    console.log("Vista previa solamente; no se escribió nada en Firestore.");
    console.log("Para importar, vuelve a ejecutar con --write y --project <ID>.");
    return;
  }

  initializeApp({
    credential: applicationDefault(),
    projectId: options.projectId,
  });
  const db = getFirestore();

  for (let start = 0; start < products.length; start += 400) {
    const batch = db.batch();
    for (const product of products.slice(start, start + 400)) {
      batch.set(db.collection("products").doc(product.id), product.data, {
        merge: true,
      });
    }
    await batch.commit();
  }

  console.log(`Importación completada: ${products.length} productos en ${options.projectId}.`);
}

main().catch((error) => {
  console.error("No se pudo importar el catálogo:", error);
  process.exitCode = 1;
});
