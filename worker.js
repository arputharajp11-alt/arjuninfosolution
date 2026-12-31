const CREATE_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    company TEXT,
    service TEXT NOT NULL,
    sector TEXT,
    scale TEXT,
    budget TEXT,
    timeline TEXT,
    nda_requested TEXT,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/contact") {
      if (request.method === "OPTIONS") {
        return new Response(null, { status: 204 });
      }

      if (request.method !== "POST") {
        return Response.json({ ok: false, error: "Method not allowed" }, { status: 405 });
      }

      try {
        const data = await request.json();
        const name = String(data.name || "").trim();
        const email = String(data.email || "").trim();
        const phone = String(data.phone || "").trim();
        const company = String(data.company || "").trim();
        const service = String(data.service || "").trim();
        const sector = String(data.sector || "").trim();
        const scale = String(data.scale || "").trim();
        const budget = String(data.budget || "").trim();
        const timeline = String(data.timeline || "").trim();
        const ndaRequested = String(data.nda_requested || "No").trim();
        const message = String(data.message || "").trim();

        if (!name || !email || !service || !message) {
          return Response.json(
            { ok: false, error: "Missing required fields." },
            { status: 400 }
          );
        }

        await env.DB.prepare(CREATE_TABLE_SQL).run();

        const result = await env.DB.prepare(
          `INSERT INTO contacts (name, email, phone, company, service, sector, scale, budget, timeline, nda_requested, message)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
        )
          .bind(name, email, phone, company, service, sector, scale, budget, timeline, ndaRequested, message)
          .run();

        const insertId = result.meta?.last_row_id ?? null;
        const webhookUrl =
          env.GAS_WEBHOOK_URL ||
          "https://script.google.com/macros/s/AKfycbwWwPh5_YoueVcvpoxeZd48QA9PQgpGgUuzyHGTzzYFy987Rwcza-ammLIdbx2M2bw5EQ/exec";
        let emailed = false;

        if (webhookUrl) {
          try {
            const gasRes = await fetch(webhookUrl, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                id: insertId,
                name,
                email,
                phone,
                company,
                service,
                sector,
                scale,
                budget,
                timeline,
                nda_requested: ndaRequested,
                message,
              }),
            });
            emailed = gasRes.ok;
          } catch {
            emailed = false;
          }
        }

        return Response.json(
          { ok: true, id: insertId, emailed },
          { status: 201 }
        );
      } catch (err) {
        return Response.json(
          { ok: false, error: "Failed to store inquiry." },
          { status: 500 }
        );
      }
    }

    return env.ASSETS.fetch(request);
  },
};
