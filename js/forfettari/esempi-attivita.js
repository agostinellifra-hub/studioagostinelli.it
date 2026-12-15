// generato da strumenti/importa_forfettari.mjs dal portale forfettari: non modificare a mano
// Attività d'esempio per il simulatore: ognuna porta il gruppo di coefficiente (all. 4 L. 190/2014)
// e la gestione previdenziale più frequente. Sono ipotesi tipiche: il caso reale va verificato sul codice ATECO.
// La cassa indica la chiave in parametri.casse (aliquota minima, minimo, maternità).
export const ESEMPI = [
  // Professioni
  { id: "consulente", nome: "Consulente, freelance", cat: "Professioni", gruppo: "professioni", gestione: "gestione-separata" },
  { id: "informatico", nome: "Sviluppatore software", cat: "Professioni", gruppo: "professioni", gestione: "gestione-separata" },
  { id: "grafico", nome: "Grafico, web designer", cat: "Professioni", gruppo: "professioni", gestione: "gestione-separata" },
  { id: "marketing", nome: "Social media manager", cat: "Professioni", gruppo: "professioni", gestione: "gestione-separata" },
  { id: "traduttore", nome: "Traduttore", cat: "Professioni", gruppo: "professioni", gestione: "gestione-separata" },
  { id: "formatore", nome: "Formatore, insegnante privato", cat: "Professioni", gruppo: "professioni", gestione: "gestione-separata" },
  { id: "personal", nome: "Personal trainer", cat: "Professioni", gruppo: "professioni", gestione: "gestione-separata" },
  { id: "fotografo", nome: "Fotografo", cat: "Professioni", gruppo: "altre", gestione: "gestione-separata" },
  { id: "avvocato", nome: "Avvocato", cat: "Professioni con cassa", gruppo: "professioni", gestione: "cassa", cassa: "forense" },
  { id: "ingegnere", nome: "Ingegnere, architetto", cat: "Professioni con cassa", gruppo: "professioni", gestione: "cassa", cassa: "inarcassa" },
  { id: "geometra", nome: "Geometra", cat: "Professioni con cassa", gruppo: "professioni", gestione: "cassa", cassa: "altra" },
  { id: "commercialista", nome: "Commercialista", cat: "Professioni con cassa", gruppo: "professioni", gestione: "cassa", cassa: "cnpadc" },
  { id: "ragioniere", nome: "Ragioniere, esperto contabile", cat: "Professioni con cassa", gruppo: "professioni", gestione: "cassa", cassa: "cnpr" },
  { id: "odontoiatra", nome: "Dentista", cat: "Professioni con cassa", gruppo: "professioni", gestione: "cassa", cassa: "enpam" },
  { id: "psicologo", nome: "Psicologo", cat: "Professioni con cassa", gruppo: "professioni", gestione: "cassa", cassa: "enpap" },
  { id: "medico", nome: "Medico", cat: "Professioni con cassa", gruppo: "professioni", gestione: "cassa", cassa: "enpam" },
  { id: "fisioterapista", nome: "Fisioterapista, infermiere", cat: "Professioni con cassa", gruppo: "professioni", gestione: "cassa", cassa: "altra" },
  // Artigiani
  { id: "parrucchiere", nome: "Parrucchiere, barbiere", cat: "Artigiani", gruppo: "altre", gestione: "artigiani" },
  { id: "estetista", nome: "Estetista", cat: "Artigiani", gruppo: "altre", gestione: "artigiani" },
  { id: "elettricista", nome: "Elettricista, idraulico", cat: "Artigiani", gruppo: "costruzioni", gestione: "artigiani" },
  { id: "edile", nome: "Muratore, imbianchino", cat: "Artigiani", gruppo: "costruzioni", gestione: "artigiani" },
  { id: "meccanico", nome: "Meccanico, carrozziere", cat: "Artigiani", gruppo: "commercio", gestione: "artigiani" },
  { id: "falegname", nome: "Falegname, fabbro", cat: "Artigiani", gruppo: "altre", gestione: "artigiani" },
  { id: "pasticcere", nome: "Pasticcere, panettiere", cat: "Artigiani", gruppo: "alimentari", gestione: "artigiani" },
  { id: "pulizie", nome: "Impresa di pulizie", cat: "Artigiani", gruppo: "altre", gestione: "artigiani" },
  // Commercio e ristorazione
  { id: "negozio", nome: "Negozio", cat: "Commercio e ristorazione", gruppo: "commercio", gestione: "commercianti" },
  { id: "ecommerce", nome: "Vendita online", cat: "Commercio e ristorazione", gruppo: "commercio", gestione: "commercianti" },
  { id: "bar", nome: "Bar, caffetteria", cat: "Commercio e ristorazione", gruppo: "ristorazione", gestione: "commercianti" },
  { id: "ristorante", nome: "Ristorante, pizzeria", cat: "Commercio e ristorazione", gruppo: "ristorazione", gestione: "commercianti" },
  { id: "bnb", nome: "B&B, affittacamere", cat: "Commercio e ristorazione", gruppo: "ristorazione", gestione: "commercianti" },
  { id: "ambulante-cibo", nome: "Ambulante di alimenti", cat: "Commercio e ristorazione", gruppo: "ambulante-alim", gestione: "commercianti" },
  { id: "ambulante", nome: "Ambulante di abbigliamento", cat: "Commercio e ristorazione", gruppo: "ambulante-altro", gestione: "commercianti" },
  { id: "agente", nome: "Agente di commercio", cat: "Commercio e ristorazione", gruppo: "intermediari", gestione: "commercianti", enasarco: true },
  { id: "mediatore", nome: "Agente immobiliare", cat: "Commercio e ristorazione", gruppo: "intermediari", gestione: "commercianti" }
];
// Le 5 proposte iniziali (una per famiglia); le altre si trovano con la ricerca
export const PRIMI = ["consulente", "avvocato", "parrucchiere", "negozio", "bar"];
