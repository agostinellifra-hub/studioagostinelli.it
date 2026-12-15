// generato da strumenti/importa_forfettari.mjs: dati dello studio come sul sito
// Dati dello studio, modificabili senza toccare le pagine.
// Nulla qui è inventato: i campi vuoti restano vuoti finché Francesco non li conferma.
export const STUDIO = {
  nome: "Studio Agostinelli",
  sottotitolo: "Area clienti",
  titolare: "Dott. Francesco Agostinelli",
  qualifiche: ["Esperto contabile", "Revisore legale", "Revisore degli enti locali", "Gestore della crisi d'impresa"],
  ordine: "Ordine dei Dottori Commercialisti e degli Esperti Contabili di Foggia",
  numeriIscrizione: null,        // da inserire: n. albo, n. registro revisori, ecc.
  sede: "Via Bologna 2, int. B · 71048 Stornarella (FG)",
  email: "francesco@studioagostinelli.it",
  whatsapp: "+39 329 876 7802",
  prezzi: [
    { id: "forfettari", nome: "Forfettari", mese: 50, trimestre: 175, semestre: 320, anno: 600 }
  ],
  notaPrezzi: "Oltre agli oneri di legge, se dovuti: IVA o ritenuta d'acconto, contributo alla cassa e imposta di bollo. Buste paga: 25 € a cedolino, 20 € per le agricole."
};

export function linkWhatsApp(testo) {
  if (!STUDIO.whatsapp) return null;
  return `https://wa.me/${STUDIO.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(testo)}`;
}
