import type { Lang } from "./index";
import { fill } from "./order-texts";

/*
 * French for the e-mails and PDFs to customers (src/lib/quote-email.ts,
 * worker/shop/mail.ts, worker/shop/pdf.ts). A customer who ordered in French
 * gets both languages in one document, French first (Xander, Dec 2026).
 */
const FR_MAIL = {
  "Beste {0},": "Bonjour {0},",
  "Beste klant,": "Bonjour,",
  "Met vriendelijke groeten,": "Cordialement,",
  "Het team van Natuurhout": "L’équipe de Natuurhout",
  "Totaal incl. btw": "Total TVA comprise",

  // Quote and order requests (quote-email.ts)
  "Bedankt voor uw bestelling. We hebben ze goed ontvangen en bevestigen ze zo snel mogelijk per mail, met de afspraak voor levering of afhalen en hoe u betaalt.":
    "Merci pour votre commande. Nous l’avons bien reçue et la confirmons dès que possible par e-mail, avec les modalités de livraison ou de retrait et de paiement.",
  "Bedankt voor uw aanvraag. We hebben ze goed ontvangen en bekijken ze zo snel mogelijk. U krijgt per mail de levertermijn en het verdere verloop van uw bestelling.":
    "Merci pour votre demande. Nous l’avons bien reçue et l’examinons dès que possible. Vous recevez par e-mail le délai de livraison et la suite de votre commande.",
  "Bedankt voor uw bericht. We hebben het goed ontvangen en antwoorden zo snel mogelijk op dit e-mailadres.":
    "Merci pour votre message. Nous l’avons bien reçu et vous répondons dès que possible à cette adresse e-mail.",
  "Bedankt voor uw offerteaanvraag. We hebben ze goed ontvangen en behandelen ze zo snel mogelijk. U krijgt onze offerte op dit e-mailadres.":
    "Merci pour votre demande de devis. Nous l’avons bien reçue et la traitons dès que possible. Vous recevez notre devis à cette adresse e-mail.",
  "Bedankt voor uw offerteaanvraag via onze afsluitingscalculator. We hebben ze goed ontvangen en behandelen ze zo snel mogelijk. U krijgt onze offerte op dit e-mailadres.":
    "Merci pour votre demande de devis via notre calculateur de clôture. Nous l’avons bien reçue et la traitons dès que possible. Vous recevez notre devis à cette adresse e-mail.",
  "De leveringskosten (op basis van uw postcode) nemen we op in uw offerte.": "Les frais de livraison (selon votre code postal) seront repris dans votre devis.",
  "Prijzen incl. btw. {0}{1} bevestigen we per mail.": "Prix TVA comprise. Nous confirmons par e-mail {0}{1}.",
  "De afspraak voor levering of afhalen": "les modalités de livraison ou de retrait",
  "De levertermijn": "le délai de livraison",
  "en de leveringskosten (op basis van uw postcode)": "et les frais de livraison (selon votre code postal)",
  "en de levering": "et la livraison",
  "Dit zijn richtprijzen incl. btw op basis van onze actuele webshopprijzen. Voorraad, maatwerk{0} bevestigen we in uw offerte.":
    "Il s’agit de prix indicatifs TVA comprise, sur la base des prix actuels de notre boutique. Nous confirmons dans votre devis le stock, le sur mesure{0}.",
  "Iets vergeten of wilt u iets aanpassen? Antwoord gewoon op deze mail.": "Un oubli ou une modification\u00a0? Répondez simplement à cet e-mail.",
  "Overzicht van uw aanvraag": "Récapitulatif de votre demande",
  "Uw gegevens": "Vos coordonnées",
  Opmerkingen: "Remarques",
  Naam: "Nom",
  "E-mail": "E-mail",
  Telefoon: "Téléphone",
  Levering: "Livraison",
  "Leveren aan {0}": "Livraison à {0}",
  "Afhalen in Zele": "Retrait à Zele",
  "op aanvraag": "sur demande",
  Totaal: "Total",
  "Richtprijs materiaal": "Prix indicatif du matériel",
  "{0}, incl. btw{1}": "{0}, TVA comprise{1}",
  "(+ posten op aanvraag)": "(+ articles sur demande)",
  "Levering naar {0}": "Livraison à {0}",
  "Niet mogelijk zoals gevraagd.": "Impossible telle que demandée.",
  gratis: "gratuit",
  "Richtprijs incl. levering, incl. btw": "Prix indicatif livraison et TVA comprises",
  "Bedankt voor uw bestelling – Natuurhout": "Merci pour votre commande – Natuurhout",
  "Bedankt voor uw aanvraag – Natuurhout": "Merci pour votre demande – Natuurhout",
  "Bedankt voor uw bericht – Natuurhout": "Merci pour votre message – Natuurhout",
  "Bedankt voor uw offerteaanvraag – Natuurhout": "Merci pour votre demande de devis – Natuurhout",
  "Ma–vr 09:00–18:00 · za 09:00–12:00": "Lu–ve 09:00–18:00 · sa 09:00–12:00",

  // Order confirmed, pay by transfer
  "Bestelling {0} bevestigd": "Commande {0} confirmée",
  "Bestelling {0} bevestigd – betaalgegevens": "Commande {0} confirmée – données de paiement",
  "We nemen contact op om de levering af te spreken zodra de betaling binnen is.": "Nous vous contactons pour convenir de la livraison dès réception du paiement.",
  "Zodra de betaling binnen is, laten we weten wanneer u de bestelling in Zele kunt afhalen.": "Dès réception du paiement, nous vous informons quand vous pouvez retirer la commande à Zele.",
  "Bedankt voor uw bestelling. Hieronder het overzicht en de betaalgegevens; de bestelbevestiging zit als PDF in bijlage.":
    "Merci pour votre commande. Voici le récapitulatif et les données de paiement\u00a0; la confirmation de commande est jointe en PDF.",
  "Bedankt voor uw bestelling {0}. De bestelbevestiging zit als PDF in bijlage.": "Merci pour votre commande {0}. La confirmation de commande est jointe en PDF.",
  "Betalen via overschrijving": "Payer par virement",
  Bedrag: "Montant",
  Begunstigde: "Bénéficiaire",
  Mededeling: "Communication",
  "Gebruik de gestructureerde mededeling, dan koppelen we uw betaling meteen aan uw bestelling. In de PDF staat een QR-code die u met uw bank-app kunt scannen.":
    "Utilisez la communication structurée\u00a0: nous lions ainsi aussitôt votre paiement à votre commande. Le PDF contient un code QR à scanner avec votre application bancaire.",

  // Invoice and credit note
  "In bijlage vindt u de factuur {0} voor bestelling {1} ({2}).": "Vous trouverez en annexe la facture {0} pour la commande {1} ({2}).",
  "In bijlage vindt u de creditnota {0} voor bestelling {1} ({2}).": "Vous trouverez en annexe la note de crédit {0} pour la commande {1} ({2}).",
  "Deze factuur is betaald via {0}, bedankt!": "Cette facture a été payée par {0}, merci\u00a0!",
  "Deze factuur is betaald, bedankt!": "Cette facture a été payée, merci\u00a0!",
  "Factuur {0}": "Facture {0}",
  "Creditnota {0}": "Note de crédit {0}",
  "Factuur {0} – Natuurhout": "Facture {0} – Natuurhout",
  "Creditnota {0} – Natuurhout": "Note de crédit {0} – Natuurhout",

  // Order received (online payment)
  "Bestelling {0} ontvangen": "Commande {0} reçue",
  "Bestelling {0} ontvangen – Natuurhout": "Commande {0} reçue – Natuurhout",
  "Wij voeren de leveringen zelf uit en contacteren u op voorhand wanneer we komen leveren.": "Nous livrons nous-mêmes et vous prévenons à l’avance du moment de la livraison.",
  "We laten u weten wanneer u de bestelling in Zele kunt afhalen.": "Nous vous informons quand vous pouvez retirer la commande à Zele.",
  "Bedankt voor uw bestelling. Zodra uw online betaling bevestigd is, krijgt u de factuur per mail.": "Merci pour votre commande. Dès que votre paiement en ligne est confirmé, vous recevez la facture par e-mail.",
  "Bedankt voor uw bestelling {0}. Zodra uw online betaling bevestigd is, krijgt u de factuur per mail.": "Merci pour votre commande {0}. Dès que votre paiement en ligne est confirmé, vous recevez la facture par e-mail.",
  "Betaling niet afgerond? Via deze knop betaalt u opnieuw, of kiest u voor een overschrijving.": "Paiement non finalisé\u00a0? Ce bouton vous permet de payer à nouveau ou de choisir un virement.",
  "Mijn bestelling bekijken": "Voir ma commande",
  "Betaling niet afgerond? Betaal opnieuw of kies een overschrijving: {0}": "Paiement non finalisé\u00a0? Payez à nouveau ou choisissez un virement\u00a0: {0}",

  // Order ready
  "Uw bestelling {0} staat klaar": "Votre commande {0} est prête",
  "Goed nieuws: uw bestelling is klaar voor levering.": "Bonne nouvelle\u00a0: votre commande est prête à être livrée.",
  "Goed nieuws: uw bestelling staat klaar om af te halen.": "Bonne nouvelle\u00a0: votre commande est prête à être retirée.",
  "Uw bestelling {0} is klaar voor levering.": "Votre commande {0} est prête à être livrée.",
  "Uw bestelling {0} staat klaar om af te halen.": "Votre commande {0} est prête à être retirée.",
  "Vermeld uw bestelnummer {0}. We helpen u graag met inladen.": "Mentionnez votre numéro de commande {0}. Nous vous aidons volontiers à charger.",
  "Vermeld uw bestelnummer {0}.": "Mentionnez votre numéro de commande {0}.",
  "Wij voeren de leveringen zelf uit. We contacteren u om een leverdag af te spreken{0}.": "Nous livrons nous-mêmes. Nous vous contactons pour convenir d’un jour de livraison{0}.",
  "(op {0})": "(au {0})",
  "Leveradres: {0}": "Adresse de livraison\u00a0: {0}",
  "Vragen? Antwoord gewoon op deze mail of bel ons op {0}.": "Des questions\u00a0? Répondez simplement à cet e-mail ou appelez-nous au {0}.",
  "Vragen? Antwoord op deze mail of bel {0}.": "Des questions\u00a0? Répondez à cet e-mail ou appelez le {0}.",
  "Bestelling {0} klaar voor levering – Natuurhout": "Commande {0} prête à être livrée – Natuurhout",
  "Bestelling {0} staat klaar om af te halen – Natuurhout": "Commande {0} prête à être retirée – Natuurhout",

  // Cancelled, refunded
  "We hebben {0} teruggestort via MultiSafepay, op dezelfde manier als u betaalde{1}. Afhankelijk van uw bank staat het bedrag binnen enkele werkdagen op uw rekening.":
    "Nous avons remboursé {0} via MultiSafepay, par le même moyen que votre paiement{1}. Selon votre banque, le montant est sur votre compte dans quelques jours ouvrables.",
  "We hebben {0} teruggestort op uw rekening. Afhankelijk van uw bank ziet u het binnen enkele werkdagen.":
    "Nous avons remboursé {0} sur votre compte. Selon votre banque, vous le verrez dans quelques jours ouvrables.",
  "U betaalde al {0}: dat bedrag storten we zo snel mogelijk terug. We laten u weten wanneer het gebeurd is.":
    "Vous aviez déjà payé {0}\u00a0: nous vous remboursons ce montant dès que possible et vous prévenons quand c’est fait.",
  "U hoeft niets te betalen.": "Vous n’avez rien à payer.",
  "Uw bestelling {0} is geannuleerd.": "Votre commande {0} est annulée.",
  "Goed nieuws over uw geannuleerde bestelling {0}.": "Bonne nouvelle concernant votre commande annulée {0}.",
  "In bijlage vindt u de creditnota {0}.": "Vous trouverez en annexe la note de crédit {0}.",
  "Bestelling {0} geannuleerd": "Commande {0} annulée",
  "Terugbetaling bestelling {0}": "Remboursement de la commande {0}",
  "Bestelling {0} geannuleerd – Natuurhout": "Commande {0} annulée – Natuurhout",
  "Terugbetaling bestelling {0} – Natuurhout": "Remboursement de la commande {0} – Natuurhout",

  // PDFs
  Bestelbevestiging: "Confirmation de commande",
  Factuur: "Facture",
  Creditnota: "Note de crédit",
  Factuurnummer: "Numéro de facture",
  Bestelling: "Commande",
  Datum: "Date",
  "Op factuur": "Sur la facture",
  Klant: "Client",
  "Btw {0}": "TVA {0}",
  "btw {0}": "TVA {0}",
  Omschrijving: "Description",
  Aantal: "Quantité",
  "Prijs incl. btw": "Prix TVAC",
  "Totaal excl. btw ({0}%)": "Total HTVA ({0}%)",
  "Btw {0}%": "TVA {0}%",
  "Te crediteren incl. btw": "À créditer TVA comprise",
  "Te betalen vóór": "À payer avant le",
  "Scan met uw bank-app": "Scannez avec votre banque",
  "Na ontvangst van de betaling bereiden we uw bestelling voor en ontvangt u de factuur.": "Dès réception du paiement, nous préparons votre commande et vous recevez la facture.",
  "Betaald{0}{1}, bedankt!": "Payé{0}{1}, merci\u00a0!",
  "via {0}": "par {0}",
  "op {0}": "le {0}",
};

/** The Dutch text in the mail's language, with its values filled in. */
export const mailText =
  (lang: Lang) =>
  (text: keyof typeof FR_MAIL, ...args: (string | number | false | null | undefined)[]) =>
    fill(lang === "fr" ? FR_MAIL[text] : text, args);

/** Which versions a customer gets: French first, then the same in Dutch; or only Dutch. */
export const mailLanguages = (lang: string | null | undefined): Lang[] => (lang === "fr" ? ["fr", "nl"] : ["nl"]);

/** Between the French and the Dutch version of a mail. */
export const DUTCH_VERSION = "Nederlandse versie / version néerlandaise";
