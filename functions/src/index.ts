import { getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { logger } from "firebase-functions";
import { onRequest } from "firebase-functions/v2/https";

if (getApps().length === 0) {
  initializeApp();
}

const db = getFirestore();

export const getProducts = onRequest(
  { cors: true, maxInstances: 10 },
  async (_request, response) => {
    response.set("Cache-Control", "public, max-age=60, s-maxage=300");

    try {
      const snapshot = await db
        .collection("products")
        .where("active", "==", true)
        .orderBy("name")
        .get();

      const products = snapshot.docs.flatMap((document) => {
        const data = document.data();
        const { name, category, description, price, badge } = data;

        if (
          typeof name !== "string" ||
          typeof category !== "string" ||
          typeof description !== "string" ||
          typeof price !== "number" ||
          !Number.isFinite(price)
        ) {
          logger.warn("Skipping malformed product document", {
            documentId: document.id,
          });
          return [];
        }

        return [
          {
            id: document.id,
            name,
            category,
            description,
            price,
            ...(typeof badge === "string" ? { badge } : {}),
          },
        ];
      });

      response.status(200).json({ products });
    } catch (error) {
      logger.error("Could not load products from Firestore", error);
      response.status(500).json({ error: "No se pudo cargar el catálogo." });
    }
  },
);
