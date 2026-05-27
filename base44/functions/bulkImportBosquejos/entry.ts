import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

// Spanish month map
const MONTHS = {
  enero: "Ene", febrero: "Feb", marzo: "Mar", abril: "Abr", mayo: "May", junio: "Jun",
  julio: "Jul", agosto: "Ago", septiembre: "Sep", septiembre: "Sep", octubre: "Oct",
  noviembre: "Nov", diciembre: "Dic", enero: "Ene"
};

function parseDateFromFilename(filename) {
  // Remove prefix hash and extension
  const clean = filename
    .replace(/^[a-f0-9]+_/, "")
    .replace(/\.docx$/i, "")
    .replace(/Bosquejo[-_]?/i, "")
    .replace(/jueves|domingo|sabado|lunes|martes|miercoles|viernes/gi, "")
    .replace(/[-_]?[Ss]erie[-_]?[A-Za-záéíóú_ ]*/gi, "")
    .replace(/Ao_del_Tiempo_Oportuno/gi, "")
    .replace(/El[Rr]eino[Dd]e[Ll]os[Cc]ielos/gi, "")
    .replace(/En_los_Negocios_de_mi_Padre/gi, "")
    .replace(/Semilla/gi, "")
    .replace(/Enfoque|Enfoqe/gi, "")
    .trim();

  // Pattern: MMDDYY (e.g. "092224" -> Sep 22, 2024)
  const mmddyy = clean.match(/(\d{2})(\d{2})(\d{2})$/);
  if (mmddyy) {
    const mm = parseInt(mmddyy[1]);
    const dd = parseInt(mmddyy[2]);
    const yy = parseInt(mmddyy[3]);
    if (mm >= 1 && mm <= 12 && dd >= 1 && dd <= 31) {
      const year = yy < 50 ? 2000 + yy : 1900 + yy;
      const monthNames = ["Ene","Feb","Mar","Abr","May","Jun","Jul","Ago","Sep","Oct","Nov","Dic"];
      return `${dd} ${monthNames[mm - 1]} ${year}`;
    }
  }

  // Pattern: "febrero262026" or "agosto32025" (month + day + year, no separator)
  const monthFirst = clean.match(/([a-záéíóú]+)(\d{1,2})(\d{4})/i);
  if (monthFirst) {
    const monthRaw = monthFirst[1].toLowerCase().replace(/á/g,"a").replace(/é/g,"e").replace(/í/g,"i").replace(/ó/g,"o").replace(/ú/g,"u");
    const day = parseInt(monthFirst[2]);
    const year = parseInt(monthFirst[3]);
    const monthAbbr = MONTHS[monthRaw];
    if (monthAbbr && !isNaN(day) && !isNaN(year)) {
      return `${day} ${monthAbbr} ${year}`;
    }
  }

  // Standard patterns: "30dediciembrede2021" etc.
  const patterns = [
    /(\d{1,2})\s*de\s*([a-záéíóú]+)\s*(?:de\s*)?(\d{4})/i,
    /(\d{1,2})_de_([a-záéíóú]+)_(?:de_)?(\d{4})/i,
    /(\d{1,2})de([a-záéíóú]+)de?(\d{4})/i,
    /(\d{1,2})de([a-záéíóú]+)(\d{4})/i,
  ];

  for (const pat of patterns) {
    const m = clean.match(pat);
    if (m) {
      const day = parseInt(m[1]);
      const monthRaw = m[2].toLowerCase().replace(/á/g, "a").replace(/é/g, "e").replace(/í/g, "i").replace(/ó/g, "o").replace(/ú/g, "u");
      const year = parseInt(m[3]);
      const monthAbbr = MONTHS[monthRaw];
      if (monthAbbr && !isNaN(day) && !isNaN(year)) {
        return `${day} ${monthAbbr} ${year}`;
      }
    }
  }
  return null;
}

function parseDayOfWeek(filename) {
  const lower = filename.toLowerCase();
  if (lower.includes("jueves")) return "Jueves";
  if (lower.includes("domingo")) return "Domingo";
  if (lower.includes("sabado")) return "Sábado";
  return null;
}

function parseSeriesFromFilename(filename) {
  if (/[Rr]eino.*[Cc]ielos|Reino_de_los_Cielos/i.test(filename)) return "El Reino de los Cielos";
  if (/Negocios.*Padre|Negocios_de_mi_Padre/i.test(filename)) return "En los Negocios de mi Padre";
  if (/[Ee]nfoq[ue]e?/i.test(filename)) return "Enfoque";
  if (/Semilla/i.test(filename)) return "Semilla";
  if (/Tiempo_Oportuno/i.test(filename)) return "Año del Tiempo Oportuno";
  return "";
}

const SUPER_ADMIN_EMAILS = (Deno.env.get("SUPER_ADMIN_EMAILS") || "")
  .split(",").map(e => e.trim().toLowerCase()).filter(Boolean);

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    const email = (user?.email || "").toLowerCase();
    const isAdmin = user && ['admin', 'master_admin', 'super_admin'].includes(user.role);
    if (!user || (!isAdmin && !SUPER_ADMIN_EMAILS.includes(email))) {
      return Response.json({ error: 'Admin required' }, { status: 403 });
    }

    const { fileUrls, speaker, skipExisting, generateSummaries } = await req.json();
    if (!fileUrls || !Array.isArray(fileUrls)) {
      return Response.json({ error: 'fileUrls array required' }, { status: 400 });
    }

    const results = [];
    let created = 0;
    let skipped = 0;
    let errors = 0;

    // Get existing sermons to check for duplicates by pdf_url
    const existing = await base44.asServiceRole.entities.Sermon.list("-created_date", 500);
    const existingPdfUrls = new Set(existing.map(s => s.pdf_url).filter(Boolean));

    for (const url of fileUrls) {
      try {
        // Skip if already imported
        if (skipExisting !== false && existingPdfUrls.has(url)) {
          results.push({ url, status: "skipped", reason: "already exists" });
          skipped++;
          continue;
        }

        // Extract filename from URL
        const filename = decodeURIComponent(url.split("/").pop() || "");
        const date = parseDateFromFilename(filename);
        const dayOfWeek = parseDayOfWeek(filename);
        const series = parseSeriesFromFilename(filename);

        // Build title from date
        const titleParts = [];
        if (dayOfWeek) titleParts.push(dayOfWeek);
        if (date) titleParts.push(date);
        const title = titleParts.length > 0
          ? `Bosquejo ${titleParts.join(" ")}`
          : `Bosquejo — ${filename.replace(/^[a-f0-9]+_/, "").replace(/\.docx$/i, "")}`;

        const sermonData = {
          title,
          speaker: speaker || "Ap. Rafael Mojica",
          date: date || "",
          series,
          category: "Bosquejo",
          pdf_url: url,
          featured: false,
        };

        const record = await base44.asServiceRole.entities.Sermon.create(sermonData);
        created++;
        results.push({ url, status: "created", id: record.id, title, date });

        // Generate AI summary if requested
        if (generateSummaries) {
          try {
            await base44.asServiceRole.functions.invoke("regenerateSingleSermon", { sermonId: record.id });
            results[results.length - 1].summary = "generated";
          } catch (e) {
            results[results.length - 1].summary = "failed: " + e.message;
          }
          // Small delay to avoid rate limiting
          await new Promise(r => setTimeout(r, 1500));
        }
      } catch (e) {
        errors++;
        results.push({ url, status: "error", error: e.message });
      }
    }

    return Response.json({
      success: true,
      total: fileUrls.length,
      created,
      skipped,
      errors,
      results: results.slice(0, 20), // Only return first 20 for readability
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});