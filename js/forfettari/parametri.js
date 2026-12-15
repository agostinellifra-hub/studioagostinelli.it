// generato da strumenti/importa_forfettari.mjs dal portale forfettari: non modificare a mano
// Parametri fiscali e previdenziali. Ogni valore ha la sua fonte e il suo stato.
// stato: "verificato" = riscontrato su fonte ufficiale; "da-verificare" = da riscontrare prima della pubblicazione.
// Modificare qui, mai nel motore.

export const PARAMETRI = {
  2026: {
    anno: 2026,
    soglie: {
      // L. 190/2014 c. 54 e 71, come modificata dalla L. 197/2022. Circ. AdE 32/E 2023.
      uscitaAnnoSuccessivo: 85000,   // ricavi > 85.000: forfettario per l'anno, uscita dal successivo
      uscitaImmediata: 100000,       // ricavi > 100.000: uscita immediata, IVA dall'operazione che supera
      fonte: "L. 190/2014 c. 54 e 71; circ. AdE 32/E 2023",
      stato: "verificato"
    },
    sostitutiva: {
      ordinaria: 0.15,
      startup: 0.05,                 // primi 5 anni, con requisiti del c. 65
      fonte: "L. 190/2014 c. 64-65",
      stato: "verificato"
    },
    // Coefficienti di redditività, all. 4 L. 190/2014. Gruppi per sezione/divisione ATECO.
    // Con ATECO 2025 alcune corrispondenze vanno ricontrollate codice per codice.
    coefficienti: [
      { id: "alimentari", nome: "Industrie alimentari e delle bevande", ateco: "10, 11", coeff: 0.40 },
      { id: "commercio", nome: "Commercio all'ingrosso e al dettaglio", ateco: "45, 46.2-46.9, 47.1-47.7, 47.9", coeff: 0.40 },
      { id: "ambulante-alim", nome: "Commercio ambulante di alimenti e bevande", ateco: "47.81", coeff: 0.40 },
      { id: "ambulante-altro", nome: "Commercio ambulante di altri prodotti", ateco: "47.82-47.89", coeff: 0.54 },
      { id: "costruzioni", nome: "Costruzioni e attività immobiliari", ateco: "41, 42, 43, 68", coeff: 0.86 },
      { id: "intermediari", nome: "Intermediari del commercio", ateco: "46.1", coeff: 0.62 },
      { id: "ristorazione", nome: "Alloggio e ristorazione (bar, ristoranti, B&B)", ateco: "55, 56", coeff: 0.40 },
      { id: "professioni", nome: "Professioni, servizi tecnici, sanitari, istruzione, finanza e assicurazioni", ateco: "64-66, 69-75, 85, 86-88", coeff: 0.78 },
      { id: "altre", nome: "Altre attività (artigiani, servizi alla persona, ecc.)", ateco: "tutte le altre", coeff: 0.67 }
    ],
    coefficientiFonte: { fonte: "L. 190/2014, allegato 4", stato: "da-verificare con ATECO 2025" },
    inps: {
      // VALORI 2025 (circolari INPS 38/2025 e 27/2025): da sostituire con le circolari 2026 appena pubblicate.
      minimale: 18555,
      fasciaAggiuntiva: 55448,       // oltre questo reddito +1 punto
      massimale: 120607,
      artigiani: { aliquota: 0.24, maternita: 7.44 },
      commercianti: { aliquota: 0.2448, maternita: 7.44 },
      gestioneSeparata: { aliquota: 0.2607 },
      riduzioneForfettari: 0.35,     // L. 190/2014 c. 77, su domanda, solo artigiani e commercianti
      fonte: "Circolari INPS 2025 (valori 2026 non ancora inseriti)",
      stato: "da-verificare"
    },
    irpef: {
      // Scaglioni 2026 (L. 199/2025: secondo scaglione al 33%).
      scaglioni: [
        { fino: 28000, aliquota: 0.23 },
        { fino: 50000, aliquota: 0.33 },
        { fino: Infinity, aliquota: 0.43 }
      ],
      addizionaleRegionale: 0.0133,  // Puglia, aliquota base: personalizzabile
      addizionaleComunale: 0.008,    // media indicativa: personalizzabile per comune
      fonte: "Art. 11 TUIR come modificato; addizionali indicative",
      stato: "da-verificare"
    },
    // Casse professionali: aliquota soggettiva MINIMA, contributo soggettivo minimo, maternità e quote fisse.
    // L'integrativo (2-5%) si addebita al cliente in fattura e non è un costo: escluso. Fonti: siti delle casse e stampa specializzata, verificati il 29/11/2026.
    casse: {
      fonte: "Delibere 2026 delle casse riportate da Money.it, Partitaiva.it, Fiscoetasse (29/11/2026)", stato: "da-verificare",
      forense: { nome: "Cassa Forense (avvocati)", aliquota: 0.17, minimo: 2790, maternita: 94, nota: "minimo ridotto a metà per gli under 35 nei primi 6 anni" },
      inarcassa: { nome: "Inarcassa (ingegneri e architetti)", aliquota: 0.145, minimo: 2785, maternita: 72, nota: "minimo riducibile a un terzo per i giovani" },
      cnpadc: { nome: "Cassa Dottori Commercialisti", aliquota: 0.12, minimo: 3180, maternita: 79.09, nota: "aliquota a scelta dal 12% al 100%: usata la minima" },
      cnpr: { nome: "Cassa Ragionieri (CNPR)", aliquota: 0.15, minimo: 3771.10, maternita: 12, nota: "aliquota a scelta dal 15% al 25%: usata la minima" },
      enpap: { nome: "ENPAP (psicologi)", aliquota: 0.10, minimo: 856, maternita: 130, nota: "minimo 2026 da confermare" },
      enpam: { nome: "ENPAM (medici e odontoiatri)", aliquota: 0.195, minimo: 0, fisso: 2049.83, maternita: 84.26, nota: "Quota A fissa (dai 40 anni) + Quota B 19,5% sul reddito libero professionale" },
      altra: { nome: "Altra cassa professionale", aliquota: 0.15, minimo: 0, maternita: 0, nota: "stima generica al 15%" }
    },
    enasarco: {
      // Agenti di commercio: contributo 17% sulle provvigioni, metà a carico dell'agente, trattenuta dal preponente.
      aliquotaAgente: 0.085,
      fonte: "Regolamento Enasarco (aliquota 17%, 50% agente). Minimali e massimali non applicati nella stima",
      stato: "da-verificare"
    },
    cciaa: {
      // Diritto annuale: imprese individuali in sezione speciale 44 €, sezione ordinaria 200 €. Esclusi i professionisti.
      sezioneSpeciale: 44, sezioneOrdinaria: 200,
      fonte: "DM 21/04/2011; eventuali maggiorazioni della Camera di Commercio di Foggia non incluse",
      stato: "da-verificare"
    },
    rateizzazione: {
      // Saldo e primo acconto di giugno: rate mensili fino a novembre, interessi 4% annuo (0,33% al mese).
      maxRate: 6, interesseMensile: 0.0033,
      fonte: "Art. 20 D.Lgs. 241/1997",
      stato: "verificato"
    },
    iva: { aliquotaOrdinaria: 0.22, fonte: "DPR 633/1972", stato: "verificato" },
    // Voci di costo proposte quando si simula il regime ordinario: percentuali degli incassi, modificabili.
    // deducibile = quota fiscalmente deducibile (auto promiscua 20%, telefonia 80%).
    vociCosto: [
      { id: "personale", nome: "Dipendenti", deducibile: 1, iva: false },
      { id: "affitto", nome: "Affitto locali", deducibile: 1, iva: true },
      { id: "utenze", nome: "Utenze e telefono", deducibile: 0.9, iva: true },
      { id: "auto", nome: "Auto a uso promiscuo", deducibile: 0.2, iva: true },
      { id: "leasing", nome: "Leasing e attrezzature", deducibile: 1, iva: true },
      { id: "merci", nome: "Merci e materiali", deducibile: 1, iva: true },
      { id: "altri", nome: "Altre spese", deducibile: 1, iva: true }
    ],
    // Profili di costo tipici per gruppo di attività (quota degli incassi). Punto di partenza, non dati reali.
    profiliCosto: {
      alimentari: { merci: 0.40, affitto: 0.06, utenze: 0.04, personale: 0.12, leasing: 0.03, auto: 0.01, altri: 0.03 },
      commercio: { merci: 0.55, affitto: 0.06, utenze: 0.02, personale: 0.08, leasing: 0.02, auto: 0.02, altri: 0.03 },
      "ambulante-alim": { merci: 0.50, affitto: 0.02, utenze: 0.02, personale: 0.05, leasing: 0.03, auto: 0.04, altri: 0.03 },
      "ambulante-altro": { merci: 0.45, affitto: 0.02, utenze: 0.02, personale: 0.03, leasing: 0.03, auto: 0.04, altri: 0.03 },
      costruzioni: { merci: 0.25, affitto: 0.01, utenze: 0.02, personale: 0.15, leasing: 0.04, auto: 0.03, altri: 0.03 },
      intermediari: { merci: 0, affitto: 0.03, utenze: 0.03, personale: 0.03, leasing: 0.01, auto: 0.08, altri: 0.04 },
      ristorazione: { merci: 0.35, affitto: 0.08, utenze: 0.05, personale: 0.18, leasing: 0.03, auto: 0.01, altri: 0.03 },
      professioni: { merci: 0, affitto: 0.06, utenze: 0.03, personale: 0.06, leasing: 0.02, auto: 0.03, altri: 0.05 },
      altre: { merci: 0.15, affitto: 0.05, utenze: 0.03, personale: 0.08, leasing: 0.03, auto: 0.03, altri: 0.04 }
    },
    acconti: {
      sogliaMinima: 51.65,           // sotto: nessun acconto
      sogliaUnica: 257.52,           // sotto: unico acconto a novembre
      primaRata: 0.5, secondaRata: 0.5, // forfettari: 50% + 50%
      fonte: "Art. 58 DL 124/2019; L. 97/1977",
      stato: "verificato"
    }
  }
};

export const ANNI = Object.keys(PARAMETRI).map(Number);
