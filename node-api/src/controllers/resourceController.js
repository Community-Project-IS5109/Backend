import * as firestore from "../services/firestoreService.js";

export function createResourceController({ collection, requiredFields }) {
  return {
    list: async (req, res) => {
      const requestedLimit = Number.parseInt(req.query.limit, 10) || 100;
      const limit = Math.min(Math.max(requestedLimit, 1), 500);
      res.json({ data: await firestore.listRecords(collection, limit) });
    },
    get: async (req, res) => {
      const record = await firestore.getRecord(collection, req.params.id);
      if (!record) return res.status(404).json({ error: "Record not found." });
      res.json({ data: record });
    },
    create: async (req, res) => {
      const missing = requiredFields.filter(
        (field) => req.body?.[field] === undefined || req.body[field] === "",
      );
      if (missing.length) {
        return res
          .status(400)
          .json({ error: "Required fields are missing.", fields: missing });
      }

      const record = await firestore.createRecord(
        collection,
        req.body,
        req.user.uid,
      );
      res.status(201).json({ data: record });
    },
    update: async (req, res) => {
      const record = await firestore.updateRecord(
        collection,
        req.params.id,
        req.body ?? {},
      );
      if (!record) return res.status(404).json({ error: "Record not found." });
      res.json({ data: record });
    },
    remove: async (req, res) => {
      const deleted = await firestore.deleteRecord(collection, req.params.id);
      if (!deleted) return res.status(404).json({ error: "Record not found." });
      res.status(204).end();
    },
  };
}
