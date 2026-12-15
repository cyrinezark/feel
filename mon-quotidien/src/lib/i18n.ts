/**
 * Every word the app shows, in English and French. Code stays in English; only these strings
 * change. Adding a key to `Strings` makes TypeScript require it in both languages.
 * Dates stay DD-MM-YYYY in both languages (ADR 0003).
 */
export type Lang = 'en' | 'fr';
/** What the user chose in Me: a language, or "auto" (follow the phone). */
export type LangChoice = Lang | 'auto';

export interface Strings {
  tabs: { today: string; budget: string; me: string };
  common: { undo: string; remove: string; removeNamed: (name: string) => string };
  today: { title: string };
  budget: {
    title: string;
    subtitle: string;
    leftToSpend: string;
    setUpIntro: string;
    setUp: string;
    opensBudget: string;
    over: (amount: string) => string;
    perDay: (amount: string, date: string) => string;
    accounts: string;
    name: string;
    balance: string;
    accountPlaceholder: string;
    updated: (date: string) => string;
    addAccount: string;
    fixedCosts: string;
    perMonth: (amount: string) => string;
    costPlaceholder: string;
    amount: string;
    dayOfMonth: string;
    addFixedCost: string;
    income: string;
    lastPayment: string;
    nextExpected: (date: string) => string;
    noIncomeYet: string;
    removed: (name: string) => string;
    account: string;
    fixedCost: string;
  };
  me: { title: string; subtitle: string };
  reminder: {
    title: string;
    off: string;
    everyDay: (time: string) => string;
    time: string;
    blocked: string;
    webOnly: string;
    notificationTitle: string;
    notificationBody: string;
    channel: string;
  };
  language: { title: string; auto: string; en: string; fr: string };
  account: {
    title: string;
    intro: string;
    email: string;
    send: string;
    sent: (email: string) => string;
    code: string;
    verify: string;
    otherEmail: string;
    failed: string;
    signedInAs: (email: string) => string;
    signOut: string;
  };
}

const en: Strings = {
  tabs: { today: 'Today', budget: 'Budget', me: 'Me' },
  common: { undo: 'Undo', remove: 'Remove', removeNamed: (name) => `Remove ${name}` },
  today: { title: 'Today' },
  budget: {
    title: 'Budget',
    subtitle: 'Typed in by hand until bank connection.',
    leftToSpend: 'Left to spend',
    setUpIntro:
      'Add your accounts and fixed costs once, and this shows what is left until the next CAF payment.',
    setUp: 'Set up budget',
    opensBudget: 'Opens your budget',
    over: (amount) => `${amount} over`,
    perDay: (amount, date) => `About ${amount} a day until ${date}`,
    accounts: 'Accounts',
    name: 'Name',
    balance: 'Balance (€)',
    accountPlaceholder: 'e.g. Revolut',
    updated: (date) => `Updated ${date}`,
    addAccount: '+ Add account',
    fixedCosts: 'Fixed costs',
    perMonth: (amount) => `${amount} a month`,
    costPlaceholder: 'e.g. Rent',
    amount: 'Amount (€)',
    dayOfMonth: 'Day of month',
    addFixedCost: '+ Add fixed cost',
    income: 'CAF payment',
    lastPayment: 'Last payment (DD-MM-YYYY)',
    nextExpected: (date) => `Next one expected on ${date}`,
    noIncomeYet: 'Until this is set, fixed costs are counted to the end of the month.',
    removed: (name) => `Removed ${name}`,
    account: 'account',
    fixedCost: 'fixed cost',
  },
  me: { title: 'Me', subtitle: 'Your settings. Everything here can be turned off.' },
  reminder: {
    title: 'Morning reminder',
    off: 'Off',
    everyDay: (time) => `Every day at ${time}`,
    time: 'Time (HH:MM)',
    blocked: 'Notifications are blocked for Feel. You can allow them in your phone settings.',
    webOnly: 'The web version cannot send notifications. Try it on your phone.',
    notificationTitle: 'Good morning',
    notificationBody: 'Tap when you are up and your day plan will be ready.',
    channel: 'Daily reminders',
  },
  language: { title: 'Language', auto: 'Like my phone', en: 'English', fr: 'Français' },
  account: {
    title: 'Account',
    intro: 'Sign in to keep your settings on every device. No password: we email you a link.',
    email: 'Email',
    send: 'Email me a sign-in link',
    sent: (email) => `Sent to ${email}. Tap the link in the email, or type the code from it.`,
    code: '6-digit code',
    verify: 'Sign in',
    otherEmail: 'Use another email',
    failed: 'That did not work. Check the email address or the code and try again.',
    signedInAs: (email) => `Signed in as ${email}. Your settings are saved in your account.`,
    signOut: 'Sign out',
  },
};

const fr: Strings = {
  tabs: { today: "Aujourd'hui", budget: 'Budget', me: 'Moi' },
  common: { undo: 'Annuler', remove: 'Supprimer', removeNamed: (name) => `Supprimer ${name}` },
  today: { title: "Aujourd'hui" },
  budget: {
    title: 'Budget',
    subtitle: 'Saisi à la main en attendant la connexion bancaire.',
    leftToSpend: 'Reste à dépenser',
    setUpIntro:
      'Ajoute tes comptes et tes frais fixes une fois, et tu verras ce qu’il te reste jusqu’au prochain versement de la CAF.',
    setUp: 'Configurer le budget',
    opensBudget: 'Ouvre ton budget',
    over: (amount) => `${amount} de dépassement`,
    perDay: (amount, date) => `Environ ${amount} par jour jusqu’au ${date}`,
    accounts: 'Comptes',
    name: 'Nom',
    balance: 'Solde (€)',
    accountPlaceholder: 'ex. Revolut',
    updated: (date) => `Mis à jour le ${date}`,
    addAccount: '+ Ajouter un compte',
    fixedCosts: 'Frais fixes',
    perMonth: (amount) => `${amount} par mois`,
    costPlaceholder: 'ex. Loyer',
    amount: 'Montant (€)',
    dayOfMonth: 'Jour du mois',
    addFixedCost: '+ Ajouter un frais fixe',
    income: 'Versement CAF',
    lastPayment: 'Dernier versement (JJ-MM-AAAA)',
    nextExpected: (date) => `Prochain versement prévu le ${date}`,
    noIncomeYet:
      'Tant que ce n’est pas rempli, les frais fixes sont comptés jusqu’à la fin du mois.',
    removed: (name) => `${name} supprimé`,
    account: 'Compte',
    fixedCost: 'Frais fixe',
  },
  me: { title: 'Moi', subtitle: 'Tes réglages. Tout peut être désactivé.' },
  reminder: {
    title: 'Rappel du matin',
    off: 'Désactivé',
    everyDay: (time) => `Tous les jours à ${time}`,
    time: 'Heure (HH:MM)',
    blocked:
      'Les notifications sont bloquées pour Feel. Tu peux les autoriser dans les réglages du téléphone.',
    webOnly: 'La version web ne peut pas envoyer de notifications. Essaie sur ton téléphone.',
    notificationTitle: 'Bonjour',
    notificationBody: 'Touche quand tu es debout, ton plan de la journée sera prêt.',
    channel: 'Rappels quotidiens',
  },
  language: { title: 'Langue', auto: 'Comme mon téléphone', en: 'English', fr: 'Français' },
  account: {
    title: 'Compte',
    intro:
      'Connecte-toi pour retrouver tes réglages sur tous tes appareils. Pas de mot de passe : on t’envoie un lien par e-mail.',
    email: 'E-mail',
    send: 'Recevoir un lien de connexion',
    sent: (email) =>
      `Envoyé à ${email}. Touche le lien dans l’e-mail, ou tape le code qu’il contient.`,
    code: 'Code à 6 chiffres',
    verify: 'Se connecter',
    otherEmail: 'Utiliser un autre e-mail',
    failed: 'Ça n’a pas marché. Vérifie l’adresse ou le code et réessaie.',
    signedInAs: (email) =>
      `Connecté·e avec ${email}. Tes réglages sont enregistrés dans ton compte.`,
    signOut: 'Se déconnecter',
  },
};

const STRINGS: Record<Lang, Strings> = { en, fr };

export function stringsFor(lang: Lang): Strings {
  return STRINGS[lang];
}

/** French if the device prefers French, English otherwise. */
export function resolveLang(choice: LangChoice, deviceLocale: string): Lang {
  if (choice !== 'auto') return choice;
  return deviceLocale.toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

export function isLangChoice(value: unknown): value is LangChoice {
  return value === 'auto' || value === 'en' || value === 'fr';
}
