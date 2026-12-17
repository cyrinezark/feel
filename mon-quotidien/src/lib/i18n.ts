/**
 * Every word the app shows, in English and French. Code stays in English; only these strings
 * change. Adding a key to `Strings` makes TypeScript require it in both languages.
 * Dates stay DD-MM-YYYY in both languages (ADR 0003).
 */
export type Lang = 'en' | 'fr';
/** What the user chose in Me: a language, or "auto" (follow the phone). */
export type LangChoice = Lang | 'auto';

export interface Strings {
  tabs: {
    today: string;
    food: string;
    body: string;
    mind: string;
    home: string;
    budget: string;
    me: string;
  };
  soon: {
    title: string;
    intro: string;
    food: string[];
    body: string[];
    mind: string[];
    home: string[];
  };
  common: { undo: string; remove: string; removeNamed: (name: string) => string };
  calendar: {
    pick: string;
    previous: string;
    next: string;
    today: string;
    close: string;
    months: [
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
    ];
    weekdays: [string, string, string, string, string, string, string];
    dayLabel: (date: string, chosen: boolean) => string;
  };
  today: {
    title: string;
    parts: Record<
      'overview' | 'hello' | 'mood' | 'food' | 'cycle' | 'gym' | 'money' | 'home',
      string
    >;
    partsLabel: string;
    greeting: { morning: string; afternoon: string; evening: string; night: string };
    helloAgain: string;
    thingsLeft: (count: number) => string;
    up: string;
    upAt: (time: string) => string;
    upAtLabel: string;
    notYet: string;
    notUpYet: string;
    upHint: string;
    focus: (time: string) => string;
    dip: (time: string) => string;
    bed: (time: string) => string;
    bestFocus: string;
    energyDip: string;
    bedBy: string;
    energyLabel: (focus: string, dip: string, bed: string) => string;
    sleepLink: string;
    notSetUp: string;
    setUp: string;
    openMoney: string;
    openSettings: string;
    mood: {
      title: string;
      levels: [string, string, string, string, string];
      happened: string;
      meds: string;
      medsSetUp: string;
      medsAction: string;
    };
    food: {
      energy: string;
      protein: string;
      water: string;
      setUpText: string;
      action: string;
    };
    cycle: {
      day: string;
      title: string;
      whole: string;
      setUpText: string;
      action: string;
      phases: [string, string, string, string];
    };
    gym: {
      thisWeek: string;
      title: string;
      setUpText: string;
      action: string;
      days: [string, string, string, string, string, string, string];
    };
    money: {
      setUpText: string;
      action: string;
      perDay: (amount: string) => string;
      daysLeft: (days: number) => string;
    };
    home: { title: string; setUpText: string; action: string };
  };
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
  money: {
    showDetails: string;
    hideDetails: string;
    goal: {
      add: string;
      addHint: string;
      title: (name: string) => string;
      name: string;
      target: string;
      from: string;
      byHand: string;
      saved: string;
      save: string;
      edit: string;
      remove: string;
      progress: (saved: string, target: string) => string;
      fromAccount: (name: string) => string;
    };
    synced: (time: string) => string;
    notLinked: string;
    syncing: string;
    syncNow: string;
    syncFailed: string;
    incomeFound: (date: string) => string;
    incomeTyped: (date: string) => string;
    spentIn: (month: string) => string;
    dayToDay: string;
    vsLastMonth: (pct: string) => string;
    sameAsLastMonth: string;
    daySpent: (date: string, amount: string) => string;
    whereItGoes: string;
    nothingYet: string;
    moveTo: string;
    moved: string;
    unusual: string;
    itsFine: string;
    gotIt: string;
    sortThem: string;
    twiceTitle: string;
    twiceBody: (amount: string, place: string, date: string) => string;
    bigTitle: (place: string) => string;
    bigBody: (amount: string, usual: string) => string;
    newCosts: (count: number) => string;
    newCostsBody: string;
    costLine: (name: string, amount: string, day: number) => string;
    toSortTitle: (count: number) => string;
    toSortBody: string;
    accounts: string;
    renew: (date: string) => string;
    renewSoon: (date: string) => string;
    stillToPay: (date: string) => string;
    nothingToPay: string;
    payments: string;
    pending: string;
    connectTitle: string;
    connectBody: string;
    connect: string;
    addBank: string;
    disconnect: string;
    disconnectConfirm: string;
    disconnected: string;
    country: string;
    searchBank: string;
    loadingBanks: string;
    noBanks: string;
    opening: string;
    connected: string;
    refused: string;
    mismatch: string;
    failed: string;
    needsAccount: string;
    byHand: string;
    byHandBody: string;
    countries: Record<string, string>;
    categories: Record<string, string>;
  };
  homeChores: {
    title: string;
    subtitle: (due: number) => string;
    add: string;
    thisWeek: string;
    choresDone: string;
    days: (n: number) => string;
    next: string;
    nothingPlanned: string;
    today: string;
    oneAtATime: string;
    allDone: string;
    done: string;
    later: string;
    undo: string;
    markedDone: (name: string) => string;
    week: string;
    maxPerDay: string;
    weekNote: string;
    all: string;
    tapToMark: string;
    every: (days: number) => string;
    lastDone: (date: string) => string;
    neverDone: string;
    remove: (name: string) => string;
    newTask: string;
    taskLabel: string;
    taskPlaceholder: string;
    howOften: string;
    save: string;
    cancel: string;
    rhythmTitle: string;
    rhythmBody: string;
    addSuggestions: string;
    suggestions: { name: string; everyDays: number }[];
    shortDays: [string, string, string, string, string, string, string];
  };
  food: {
    title: string;
    subtitle: (kcal: string, protein: string) => string;
    noGoals: string;
    didYouEat: string;
    meals: Record<'breakfast' | 'lunch' | 'dinner' | 'snack', string>;
    lightSubtitle: (meals: number, glasses: number) => string;
    waterTitle: string;
    tabs: { meals: string; pantry: string; groceries: string };
    soFar: string;
    energy: string;
    protein: string;
    water: string;
    ofGoal: (value: string, goal: string) => string;
    kcal: (n: number) => string;
    grams: (n: number) => string;
    glasses: (n: number, goal: number) => string;
    addGlass: string;
    removeGlass: string;
    addFood: string;
    foodName: string;
    foodPlaceholder: string;
    kcalLabel: string;
    proteinLabel: string;
    add: string;
    again: string;
    eaten: string;
    nothingEaten: string;
    remove: (name: string) => string;
    goals: string;
    goalsHint: string;
    kcalGoal: string;
    proteinGoal: string;
    waterGoal: string;
    saveGoals: string;
    ideas: string;
    ideasEmpty: string;
    uses: (have: number, of: number) => string;
    minutes: (n: number) => string;
    pantryHint: string;
    stock: { have: string; low: string; out: string };
    addPantry: string;
    pantryPlaceholder: string;
    pantryEmpty: string;
    groceries: string;
    groceriesEmpty: string;
    why: { out: string; low: string; added: string };
    addGrocery: string;
    groceryPlaceholder: string;
    bought: (name: string) => string;
    scanLater: string;
    mealIdeas: { name: string; needs: string[][]; protein: number; minutes: number }[];
  };
  mind: {
    title: string;
    subtitle: (count: number) => string;
    helpLine: string;
    helpTitle: string;
    help3114: string;
    help112: string;
    notTherapy: string;
    logMoment: string;
    whatKind: string;
    howStrong: string;
    level: (n: number) => string;
    lighter: string;
    stronger: string;
    note: string;
    notePlaceholder: string;
    save: string;
    cancel: string;
    kinds: Record<
      'anxiety' | 'crisis' | 'crying' | 'conflict' | 'anger' | 'empty' | 'overwhelm' | 'good',
      string
    >;
    tryNow: string;
    didItHelp: string;
    helped: string;
    today: string;
    nothingToday: string;
    yesterday: (count: number, strongest: number) => string;
    week: string;
    weekHint: string;
    helpedMost: string;
    helpedNone: string;
    times: (n: number) => string;
    talkCard: string;
    remove: string;
    tabs: { moments: string; skills: string; calm: string };
    skills: Record<
      | 'tipp'
      | 'stop'
      | 'breathing'
      | 'selfSoothe'
      | 'opposite'
      | 'accepts'
      | 'checkFacts'
      | 'dearMan'
      | 'radical'
      | 'wiseMind',
      { name: string; short: string; steps: string[] }
    >;
    breatheIn: string;
    breatheOut: string;
    breathing: string;
    start: string;
    stop: string;
    bubbles: string;
    newSheet: string;
    popped: (n: number) => string;
  };
  connect: {
    title: string;
    intro: string;
    health: Record<'appleHealth' | 'healthConnect', string>;
    healthText: string;
    watches: string;
    calendar: string;
    calendarText: string;
    connect: string;
    disconnect: string;
    connected: (time: string) => string;
    refused: string;
    onPhone: string;
    lastNight: string;
    asleep: (hours: string) => string;
    bedToWake: (bed: string, wake: string) => string;
    weekAverage: (hours: string) => string;
    noNight: string;
    steps: (n: string) => string;
    forEvent: (event: string, wake: string) => string;
  };
  share: {
    title: string;
    intro: string;
    whatIsShared: string;
    invite: string;
    inviteText: (code: string) => string;
    codeLabel: string;
    join: string;
    joined: string;
    withPeople: (names: string) => string;
    you: string;
    full: string;
    badCode: string;
    already: string;
    failed: string;
    leave: string;
    leaveSure: string;
    leaveYes: string;
    cancel: string;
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
    signedInAs: (email: string) => string;
    signOut: string;
    signOutEverywhere: string;
    signedOutEverywhere: string;
    changePassword: string;
    currentPassword: string;
    newPassword: string;
    savePassword: string;
    passwordChanged: string;
    wrongCurrent: string;
    deleteAccount: string;
    deleteWarning: string;
    deleteConfirm: string;
    deleteTypeHint: (word: string) => string;
    deleteWord: string;
    cancel: string;
    failed: string;
    securityTitle: string;
  };
  welcome: {
    tagline: string;
    promises: { title: string; text: string }[];
    safety: string;
    confirmPassword: string;
    mismatch: string;
    strength: [string, string, string, string, string];
    strengthLabel: (level: string) => string;
    rules: {
      long: (n: number) => string;
      lettersAndDigits: string;
      notCommon: string;
      notEmail: string;
    };
    weak: string;
    wait: (time: string) => string;
    busy: string;
    sentNeutral: (email: string) => string;
    signIn: string;
    signUp: string;
    email: string;
    password: string;
    newPassword: string;
    show: string;
    hide: string;
    passwordHint: string;
    signInAction: string;
    signUpAction: string;
    forgot: string;
    forgotTitle: string;
    forgotText: string;
    sendReset: string;
    backToSignIn: string;
    sentTitle: string;
    confirmText: (email: string) => string;
    resetText: (email: string) => string;
    newPasswordTitle: string;
    newPasswordText: string;
    save: string;
    wrong: string;
    unconfirmed: string;
    exists: string;
    failed: string;
    tooShort: string;
    badEmail: string;
  };
  onboarding: {
    step: (n: number, total: number) => string;
    back: string;
    start: string;
    next: string;
    finish: string;
    skip: string;
    openToday: string;
    friend: string;
    welcomeTitle: string;
    welcomeText: string;
    nameQ: string;
    namePlaceholder: string;
    aboutTitle: (name: string) => string;
    aboutText: string;
    gender: string;
    genders: Record<
      'woman' | 'man' | 'nonBinary' | 'transWoman' | 'transMan' | 'describe' | 'notSaid',
      string
    >;
    describePlaceholder: string;
    pronouns: string;
    pronounOptions: Record<'she' | 'he' | 'they' | 'other' | 'name', string>;
    bodyTitle: string;
    cycleQ: string;
    cycleOptions: Record<'yes' | 'irregular' | 'no' | 'notSaid', string>;
    usualLength: string;
    days: (n: number) => string;
    shorter: string;
    longer: string;
    lastPeriod: string;
    datePlaceholder: string;
    badDate: string;
    cycleNote: string;
    hormonesTitle: string;
    hormonesQ: string;
    optional: string;
    hormoneOptions: Record<'no' | 'testosterone' | 'oestrogen' | 'notSaid', string>;
    adapt: Record<'testosterone' | 'oestrogen' | 'noCycle' | 'neutral' | 'default', string>;
    daysTitle: string;
    usualWake: string;
    earlier: string;
    later: string;
    workDays: string;
    dayNames: [string, string, string, string, string, string, string];
    from: string;
    to: string;
    habitsTitle: string;
    habitsText: string;
    coffeeQ: string;
    coffeeOptions: Record<'no' | 'some' | 'more', string>;
    alcoholQ: string;
    alcoholOptions: Record<'no' | 'some' | 'more', string>;
    medsTitle: string;
    medsQ: string;
    yes: string;
    no: string;
    medsNote: string;
    modulesTitle: string;
    modulesText: string;
    moduleNames: Record<
      'sleep' | 'food' | 'cycle' | 'gym' | 'mind' | 'meds' | 'home' | 'money',
      string
    >;
    mindTitle: string;
    mindText: string;
    mindOptions: Record<'adhd' | 'autism' | 'bpd' | 'anxiety' | 'depression' | 'addiction', string>;
    lastTitle: string;
    morning: string;
    off: string;
    lastText: string;
    doneTitle: (name: string) => string;
    summary: (parts: string, count: number, morning: string | null) => string;
  };
  profileCard: {
    title: string;
    name: string;
    redo: string;
    modulesTitle: string;
    modulesText: string;
    depth: { light: string; detailed: string };
    depthHint: Record<'food' | 'gym' | 'money', string>;
    todayTitle: string;
    todayText: string;
    todayViews: { wheel: string; list: string };
    todayViewHint: { wheel: string; list: string };
  };
  medsCard: {
    title: string;
    intro: string;
    empty: string;
    name: string;
    namePlaceholder: string;
    time: string;
    add: string;
    removed: (name: string) => string;
    taken: (done: number, total: number) => string;
  };
  greetingWithName: (greeting: string, name: string) => string;
  desk: {
    dayLine: (weekday: string, date: string) => string;
    plan: (bed: string, wind: string, dip: string) => string;
    earlier: string;
    later: string;
    moodNone: string;
    moodSub: string;
    gymRest: string;
    gymToday: string;
    noData: string;
    medsTitle: string;
    tapWhenTaken: string;
    takenMark: string;
    foodTitle: string;
    moodTitle: string;
    sleepTitle: string;
    windDown: string;
    homeTitle: string;
    cycleTitle: (day: number, phase: string) => string;
    noteLow: string;
    noteDip: (time: string) => string;
    noteBed: (time: string) => string;
    noteMorning: string;
    perDayUntil: (amount: string, date: string) => string;
  };
  gym: {
    thisWeek: string;
    month: string;
    ofPlanned: (done: number, planned: number) => string;
    days: string;
    daysHint: string;
    trainedToday: string;
    trainedTodayDone: string;
    gymDay: string;
    restDay: string;
    next: (day: string) => string;
    noPlan: string;
    sessions: string;
    newSession: string;
    sessionName: string;
    newSessionName: string;
    exercise: string;
    newExercise: string;
    addExercise: string;
    deleteSession: string;
    edit: string;
    done: string;
    setsReps: (sets: number, reps: number) => string;
    less: string;
    more: string;
    noSessions: string;
    markDay: (day: string, done: boolean) => string;
    sessionsLink: string;
    weekdays: [string, string, string, string, string, string, string];
  };
  body: {
    title: string;
    sections: { cycle: string; sleep: string; gym: string };
    sectionsLabel: string;
  };
  cycle: {
    day: (n: number) => string;
    phases: Record<'period' | 'follicular' | 'ovulation' | 'luteal', string>;
    untilPeriod: (days: number) => string;
    late: string;
    started: string;
    startedToday: string;
    usual: (days: number) => string;
    learned: (days: number) => string;
    phaseTitle: (phase: string) => string;
    mayFeel: string;
    eat: string;
    move: string;
    advice: Record<
      'period' | 'follicular' | 'ovulation' | 'luteal',
      { feel: string; eat: string; move: string }
    >;
    adviceNote: string;
    todayTitle: (date: string) => string;
    symptoms: Record<
      'cramps' | 'headache' | 'tired' | 'bloated' | 'lowMood' | 'spotting' | 'acne' | 'cravings',
      string
    >;
    pastTitle: string;
    pastEmpty: string;
    setUpTitle: string;
    setUpText: string;
    save: string;
    edit: string;
    wheelLabel: (day: number, phase: string, until: string) => string;
  };
  sleep: {
    title: string;
    bedBy: string;
    windDown: string;
    wake: string;
    fromToday: string;
    fromUsual: string;
    comingSoon: string;
    upTomorrow: string;
    forWork: (work: string, wake: string) => string;
    usualWake: (hours: string) => string;
    need: string;
    hours: (minutes: number) => string;
    lessSleep: string;
    moreSleep: string;
    automaticSoon: string;
  };
}

const en: Strings = {
  tabs: {
    today: 'Today',
    food: 'Food',
    body: 'Body',
    mind: 'Mind',
    home: 'Home',
    budget: 'Money',
    me: 'Me',
  },
  soon: {
    title: 'Being built',
    intro: 'This part is on its way. Here is what it will do:',
    food: [
      "Today's meals at a glance",
      'What to eat next',
      'Pantry, and grocery lists to share',
      'Scan a receipt to fill the pantry',
    ],
    body: [
      'Your whole cycle, if you have one',
      'A sleep plan from when you get up',
      'Gym sessions and progress',
      'Weight and routine goals',
    ],
    mind: [
      'Note a strong moment in a few taps',
      'Emotion cards and DBT skills',
      'Patterns over the weeks',
      'Help in a crisis, always one tap away',
    ],
    home: [
      'Chores that come back every few days',
      'Shared with someone you live with',
      'Gentle reminders, easy to snooze',
    ],
  },
  common: { undo: 'Undo', remove: 'Remove', removeNamed: (name) => `Remove ${name}` },
  calendar: {
    pick: 'Pick a date',
    previous: 'Previous month',
    next: 'Next month',
    today: 'Today',
    close: 'Close',
    months: [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
    ],
    weekdays: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
    dayLabel: (date, chosen) => (chosen ? `${date}, chosen` : date),
  },
  today: {
    title: 'Today',
    parts: {
      overview: 'Overview',
      hello: 'Hello',
      mood: 'Mood',
      food: 'Food',
      cycle: 'Cycle',
      gym: 'Gym',
      money: 'Money',
      home: 'Home',
    },
    partsLabel: 'Parts of today',
    greeting: {
      morning: 'Good morning',
      afternoon: 'Good afternoon',
      evening: 'Good evening',
      night: 'Hello',
    },
    helloAgain: 'Hello again',
    thingsLeft: (count) =>
      count === 0
        ? 'Everything is done for now'
        : count === 1
          ? 'One thing left today'
          : `${count} things left today`,
    up: "I'm up",
    upAt: (time) => `Up at ${time}`,
    upAtLabel: 'Up at',
    notYet: 'Not yet',
    notUpYet: 'Not up yet',
    upHint: 'Tap when you are up: your day plan appears here.',
    focus: (time) => `Most awake around ${time}`,
    dip: (time) => `A dip around ${time}`,
    bed: (time) => `Bed around ${time}`,
    bestFocus: 'Best focus',
    energyDip: 'Energy dip',
    bedBy: 'Bed by',
    energyLabel: (focus, dip, bed) =>
      `Energy today: best focus around ${focus}, a dip around ${dip}, bed at ${bed}`,
    sleepLink: 'Sleep and nights',
    notSetUp: 'Not set up yet',
    setUp: 'Set up',
    openMoney: 'Open Money',
    openSettings: 'Settings',
    mood: {
      title: 'How are you?',
      levels: ['Low', 'Meh', 'Okay', 'Good', 'Great'],
      happened: 'Something happened?',
      meds: 'Meds',
      medsSetUp: 'Add your meds to tick them off here.',
      medsAction: 'Add meds',
    },
    food: {
      energy: 'Energy',
      protein: 'Protein',
      water: 'Water',
      setUpText: 'Meals and water show up here once Food is set up.',
      action: 'Set up Food',
    },
    cycle: {
      day: 'Day',
      title: 'Your cycle',
      whole: 'Whole cycle',
      setUpText:
        'Only if you have one: tell Feel when your last period started to see your phases.',
      action: 'Set up the cycle',
      phases: ['Period', 'Follicular', 'Ovulation', 'Luteal'],
    },
    gym: {
      thisWeek: 'this week',
      title: 'No gym days yet',
      setUpText: 'Pick your gym days to see your week here.',
      action: 'Set up gym days',
      days: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
    },
    money: {
      setUpText: 'Add your accounts once to see what is left to spend.',
      action: 'Set up Money',
      perDay: (amount) => `${amount} a day`,
      daysLeft: (days) =>
        days === 1 ? '1 day until the next payment' : `${days} days until the next payment`,
    },
    home: {
      title: 'No chores yet',
      setUpText: 'Add chores to see what is due today and who does it.',
      action: 'Add chores',
    },
  },
  budget: {
    title: 'Money',
    subtitle: 'Automatic once a bank is connected.',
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
    lastPayment: 'Last payment',
    nextExpected: (date) => `Next one expected on ${date}`,
    noIncomeYet: 'Until this is set, fixed costs are counted to the end of the month.',
    removed: (name) => `Removed ${name}`,
    account: 'account',
    fixedCost: 'fixed cost',
  },
  money: {
    showDetails: 'Show details',
    hideDetails: 'Hide details',
    goal: {
      add: '+ Saving for something?',
      addHint: 'One goal, filled by a savings account or by hand.',
      title: (name) => `Saving for ${name}`,
      name: 'For what',
      target: 'Target (€)',
      from: 'Counts from',
      byHand: 'By hand',
      saved: 'Saved so far (€)',
      save: 'Save goal',
      edit: 'Edit',
      remove: 'Remove goal',
      progress: (saved, target) => `${saved} of ${target}`,
      fromAccount: (name) => `From ${name}`,
    },
    synced: (time) => `Banks synced at ${time}`,
    notLinked: 'No bank linked yet',
    syncing: 'Syncing…',
    syncNow: 'Sync now',
    syncFailed: 'The bank could not be reached. Showing the last numbers.',
    incomeFound: (date) => `Next income worked out from your last one (${date}).`,
    incomeTyped: (date) => `Next income from the date you gave (${date}).`,
    spentIn: (month) => `Spent in ${month} so far`,
    dayToDay: 'day-to-day, without rent and bills',
    vsLastMonth: (pct) => `${pct} vs last month at this date`,
    sameAsLastMonth: 'Same as last month at this date',
    daySpent: (date, amount) => `${date}: ${amount}`,
    whereItGoes: 'Where it goes',
    nothingYet: 'Nothing spent yet this month.',
    moveTo: 'Move to… (Feel will remember this place)',
    moved: 'Moved',
    unusual: 'Worth a look',
    itsFine: "It's fine",
    gotIt: 'Got it',
    sortThem: 'Sort them',
    twiceTitle: 'Same payment twice',
    twiceBody: (amount, place, date) =>
      `${amount} at ${place}, twice on ${date}. Maybe normal, maybe a double charge.`,
    bigTitle: (place) => `Bigger than usual at ${place}`,
    bigBody: (amount, usual) => `${amount}, usually about ${usual}.`,
    newCosts: (count) => (count === 1 ? '1 monthly cost found' : `${count} monthly costs found`),
    newCostsBody: 'They come back each month, so they are already taken out of what is left.',
    costLine: (name, amount, day) => `${name} · ${amount} · around day ${day}`,
    toSortTitle: (count) => (count === 1 ? '1 payment to sort' : `${count} payments to sort`),
    toSortBody: 'Feel did not know where to put them. One tap each, then it remembers.',
    accounts: 'Accounts',
    renew: (date) =>
      `Through Enable Banking (EU open banking). Your bank asks to renew access on ${date}.`,
    renewSoon: (date) => `Access ends on ${date}: connect again to keep it automatic.`,
    stillToPay: (date) => `Still to pay before ${date}`,
    nothingToPay: 'Nothing else to pay before then.',
    payments: 'Latest payments',
    pending: 'pending',
    connectTitle: 'Connect your bank',
    connectBody:
      'Balances and payments come in by themselves: nothing to type. You log in at your bank; Feel only reads, it can never move money.',
    connect: 'Connect a bank',
    addBank: '+ Another bank',
    disconnect: 'Disconnect banks',
    disconnectConfirm: 'Stop access and forget the bank data on this device',
    disconnected: 'Banks disconnected.',
    country: 'Country',
    searchBank: 'Search your bank',
    loadingBanks: 'Loading banks…',
    noBanks: 'No bank found.',
    opening: 'Opening your bank…',
    connected: 'Bank connected. Your numbers are up to date.',
    refused: 'The bank connection was cancelled. Nothing was shared.',
    mismatch: 'This link was not started here, so it was ignored.',
    failed: 'The bank connection did not work. Try again in a moment.',
    needsAccount: 'Connecting a bank needs a Feel account (sign in first).',
    byHand: 'Typed by hand',
    byHandBody: 'Until a bank is connected, you can type balances and monthly costs here.',
    countries: {
      FR: 'France',
      BE: 'Belgium',
      ES: 'Spain',
      IT: 'Italy',
      DE: 'Germany',
      NL: 'Netherlands',
      PT: 'Portugal',
      IE: 'Ireland',
      LT: 'Lithuania',
    },
    categories: {
      income: 'Income',
      friends: 'Friends & paybacks',
      rent: 'Rent',
      bills: 'Bills',
      subscriptions: 'Subscriptions',
      gym: 'Gym',
      groceries: 'Groceries',
      'food-out': 'Eating out',
      transport: 'Transport',
      shopping: 'Shopping & me',
      gifts: 'Gifts',
      health: 'Health',
      home: 'Home',
      travel: 'Travel',
      other: 'Other',
      uncategorized: 'To sort',
      savings: 'Savings',
      internal: 'Between my accounts',
    },
  },
  homeChores: {
    title: 'Home',
    subtitle: (due) =>
      due === 0 ? 'Nothing due today' : due === 1 ? '1 thing due today' : `${due} things due today`,
    add: 'Add a chore',
    thisWeek: 'This week',
    choresDone: 'chores done',
    days: (n) => (n === 1 ? '1 day' : `${n} days`),
    next: 'Next',
    nothingPlanned: 'nothing planned',
    today: 'Today',
    oneAtATime: 'one at a time is enough',
    allDone: 'All done for today. Enjoy your space.',
    done: 'Done',
    later: 'Later',
    undo: 'Undo',
    markedDone: (name) => `${name} done.`,
    week: 'The next 7 days',
    maxPerDay: 'max 2 a day',
    weekNote: 'Chores slide to the next free day by themselves. No red marks.',
    all: 'All chores',
    tapToMark: 'tap one to mark it done',
    every: (days) =>
      days === 1
        ? 'every day'
        : days === 7
          ? 'every week'
          : days === 14
            ? 'every 2 weeks'
            : days === 30
              ? 'every month'
              : `every ${days} days`,
    lastDone: (date) => `last done ${date}`,
    neverDone: 'not done yet',
    remove: (name) => `Remove ${name}`,
    newTask: 'New chore',
    taskLabel: 'Chore',
    taskPlaceholder: 'Anything: water the plants, laundry…',
    howOften: 'How often?',
    save: 'Add it',
    cancel: 'Cancel',
    rhythmTitle: 'A good rhythm for one person',
    rhythmBody:
      'Laundry every 3–4 days · towels weekly · sheets every 2 weeks · check the fridge before shopping · 10-minute tidy each evening.',
    addSuggestions: 'Add these',
    suggestions: [
      { name: 'Laundry', everyDays: 4 },
      { name: 'Towels', everyDays: 7 },
      { name: 'Sheets', everyDays: 14 },
      { name: 'Check the fridge', everyDays: 7 },
      { name: 'Evening tidy', everyDays: 1 },
      { name: 'Bins', everyDays: 3 },
    ],
    shortDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  },
  food: {
    title: 'Food',
    subtitle: (kcal, protein) => `${kcal} · ${protein} a day`,
    noGoals: 'Your own goals, only if you want them',
    didYouEat: 'Did you eat today?',
    meals: { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snack' },
    lightSubtitle: (meals, glasses) =>
      `${meals === 1 ? '1 meal' : `${meals} meals`} · ${glasses === 1 ? '1 glass' : `${glasses} glasses`} today`,
    waterTitle: 'Water',
    tabs: { meals: 'Meals', pantry: 'Pantry', groceries: 'Groceries' },
    soFar: 'So far today',
    energy: 'Energy',
    protein: 'Protein',
    water: 'Water',
    ofGoal: (value, goal) => `${value} of ${goal}`,
    kcal: (n) => `${n} kcal`,
    grams: (n) => `${n} g`,
    glasses: (n, goal) => `${n} of ${goal} glasses`,
    addGlass: '+ Glass',
    removeGlass: 'One glass less',
    addFood: 'Add food',
    foodName: 'What',
    foodPlaceholder: 'e.g. omelette, skyr, pasta…',
    kcalLabel: 'kcal (optional)',
    proteinLabel: 'Protein g (optional)',
    add: 'Add',
    again: 'Again',
    eaten: 'Eaten today',
    nothingEaten: 'Nothing logged yet. A rough guess is enough.',
    remove: (name) => `Remove ${name}`,
    goals: 'Your goals',
    goalsHint: 'Leave empty to just keep track without a target.',
    kcalGoal: 'kcal a day',
    proteinGoal: 'Protein g a day',
    waterGoal: 'Glasses of water',
    saveGoals: 'Save goals',
    ideas: 'What to eat next',
    ideasEmpty: 'Add what you have in the Pantry and ideas will come from it.',
    uses: (have, of) => `uses ${have} of ${of} things you have`,
    minutes: (n) => `${n} min`,
    pantryHint:
      'Tap once when it runs low, again when it is used up: it goes on the grocery list by itself.',
    stock: { have: 'have', low: 'running low', out: 'used up' },
    addPantry: 'Add',
    pantryPlaceholder: 'Something you have',
    pantryEmpty: 'Nothing here yet. Add what is in your cupboards and fridge.',
    groceries: 'Grocery list',
    groceriesEmpty: 'Nothing to buy. Things you mark used up land here.',
    why: { out: 'used up', low: 'running low', added: 'added' },
    addGrocery: 'Add',
    groceryPlaceholder: 'Something to buy',
    bought: (name) => `${name}: bought`,
    scanLater: 'Barcode and receipt scanning come with the iPhone app.',
    mealIdeas: [
      {
        name: 'Cheese omelette',
        needs: [
          ['egg', 'oeuf', 'œuf'],
          ['cheese', 'fromage', 'feta', 'emmental'],
        ],
        protein: 25,
        minutes: 10,
      },
      {
        name: 'Egg fried rice',
        needs: [
          ['rice', 'riz'],
          ['egg', 'oeuf', 'œuf'],
          ['spinach', 'épinard', 'frozen veg', 'légume'],
        ],
        protein: 20,
        minutes: 15,
      },
      {
        name: 'Lentil and tomato soup',
        needs: [
          ['lentil', 'lentille'],
          ['onion', 'oignon'],
          ['tomato', 'tomate'],
        ],
        protein: 18,
        minutes: 30,
      },
      {
        name: 'Yogurt, oats and fruit',
        needs: [
          ['yogurt', 'yaourt', 'skyr'],
          ['oat', 'avoine', 'granola'],
          ['banana', 'banane', 'fruit', 'berries'],
        ],
        protein: 17,
        minutes: 3,
      },
      {
        name: 'Tuna tomato pasta',
        needs: [
          ['pasta', 'pâtes', 'pates'],
          ['tuna', 'thon'],
          ['tomato', 'tomate'],
        ],
        protein: 28,
        minutes: 15,
      },
      {
        name: 'Chicken, rice and vegetables',
        needs: [
          ['chicken', 'poulet'],
          ['rice', 'riz', 'potato', 'pomme de terre'],
          ['carrot', 'carotte', 'broccoli', 'brocoli', 'légume'],
        ],
        protein: 35,
        minutes: 25,
      },
      {
        name: 'Avocado toast with egg',
        needs: [
          ['bread', 'pain'],
          ['avocado', 'avocat'],
          ['egg', 'oeuf', 'œuf'],
        ],
        protein: 15,
        minutes: 8,
      },
      {
        name: 'Chickpea wraps',
        needs: [
          ['chickpea', 'pois chiche'],
          ['wrap', 'tortilla', 'pain'],
          ['salad', 'salade', 'cucumber', 'concombre'],
        ],
        protein: 16,
        minutes: 10,
      },
    ],
  },
  mind: {
    title: 'Mind',
    subtitle: (count) =>
      count === 0
        ? 'Nothing logged today'
        : count === 1
          ? '1 moment today'
          : `${count} moments today`,
    helpLine: 'Need to talk now? 3114 · free, 24/7',
    helpTitle: 'You are not alone with this',
    help3114: 'Call 3114 — suicide prevention, free, 24/7',
    help112: 'Call 112 — emergency',
    notTherapy: 'Feel offers general tools, not care. In danger, call 112.',
    logMoment: 'Log a moment',
    whatKind: 'What is it?',
    howStrong: 'How strong?',
    level: (n) => `${n}/10`,
    lighter: 'Lighter',
    stronger: 'Stronger',
    note: 'What happened (optional)',
    notePlaceholder: 'A few words are enough',
    save: 'Save',
    cancel: 'Cancel',
    kinds: {
      anxiety: 'Anxiety',
      crisis: 'Crisis',
      crying: 'Crying',
      conflict: 'Conflict',
      anger: 'Anger',
      empty: 'Emptiness',
      overwhelm: 'Overwhelmed',
      good: 'Good moment',
    },
    tryNow: 'Try now',
    didItHelp: 'What helped? (tap)',
    helped: 'helped',
    today: 'Today',
    nothingToday: 'Nothing logged. That is fine too.',
    yesterday: (count, strongest) =>
      `Yesterday · ${count} ${count === 1 ? 'moment' : 'moments'} · strongest ${strongest}/10`,
    week: 'The last 7 days',
    weekHint: 'Strongest hard moment of each day.',
    helpedMost: 'What helps you',
    helpedNone: 'Tap what helped after a moment, and it will show here.',
    times: (n) => (n === 1 ? 'once' : `${n} times`),
    talkCard:
      'Several hard days in a row. It may help to talk with someone you trust, a doctor or a therapist.',
    remove: 'Remove',
    tabs: { moments: 'Moments', skills: 'Skills', calm: 'Calm' },
    skills: {
      tipp: {
        name: 'TIPP',
        short: 'Bring the body down fast when the emotion is very strong.',
        steps: [
          'Temperature: cold water on your face for 30 seconds, or hold something cold.',
          'Intense movement: a few minutes of fast walking or jumping.',
          'Paced breathing: breathe out longer than you breathe in.',
          'Paired relaxation: tense a muscle as you breathe in, let go as you breathe out.',
        ],
      },
      stop: {
        name: 'STOP',
        short: 'Pause before acting on an urge.',
        steps: [
          'Stop: freeze for a moment.',
          'Take a step back: breathe.',
          'Observe: what is happening, inside and around you?',
          'Proceed mindfully: what would help, right now?',
        ],
      },
      breathing: {
        name: 'Paced breathing',
        short: 'In for 4, out for 6, for two minutes.',
        steps: [
          'Breathe in through the nose for 4.',
          'Breathe out slowly for 6.',
          'Keep going for about two minutes.',
        ],
      },
      selfSoothe: {
        name: 'Self-soothe',
        short: 'Be gentle with yourself through the five senses.',
        steps: [
          'See: something calm or pretty.',
          'Hear: music or a sound you like.',
          'Smell: a soft scent.',
          'Taste: something warm.',
          'Touch: a blanket, a shower, a pet.',
        ],
      },
      opposite: {
        name: 'Opposite action',
        short: 'When the emotion does not fit the facts, do the opposite of its urge.',
        steps: [
          'Name the emotion and its urge (hide, attack, stay in bed…).',
          'Does it fit the facts? If not:',
          'Do the opposite, all the way: reach out, be kind, get up.',
        ],
      },
      accepts: {
        name: 'ACCEPTS',
        short: 'Get through the moment without making it worse.',
        steps: [
          'Activities: do something that takes attention.',
          'Contributing: help someone.',
          'Comparisons: remember a time you got through.',
          'Emotions: watch something that brings another feeling.',
          'Pushing away: put it aside for now.',
          'Thoughts: count, name colours, a puzzle.',
          'Sensations: ice, a strong taste, a shower.',
        ],
      },
      checkFacts: {
        name: 'Check the facts',
        short: 'See if the emotion fits what really happened.',
        steps: [
          'What exactly happened?',
          'What am I adding (guesses, meanings)?',
          'Is there a threat? How likely, how bad?',
          'Does the emotion and its strength fit the facts?',
        ],
      },
      dearMan: {
        name: 'DEAR MAN',
        short: 'Ask for what you need, calmly.',
        steps: [
          'Describe the facts.',
          'Express how you feel.',
          'Assert what you want, clearly.',
          'Reinforce: why it helps them too.',
          'Mindful: stay on your point.',
          'Appear confident.',
          'Negotiate: be open to another way.',
        ],
      },
      radical: {
        name: 'Radical acceptance',
        short: 'Stop fighting what cannot be changed right now.',
        steps: [
          'Notice the fight with reality ("it should not be").',
          'Remind yourself: this is how it is, right now.',
          'Breathe, open your hands, soften your face.',
          'Accepting is not agreeing.',
        ],
      },
      wiseMind: {
        name: 'Wise mind',
        short: 'Find the place where feeling and reason meet.',
        steps: [
          'Breathe in and out slowly a few times.',
          'Notice the emotion, and the facts.',
          'Ask inside: what does wise mind say?',
          'Wait for the answer, without pushing.',
        ],
      },
    },
    breatheIn: 'Breathe in',
    breatheOut: 'Breathe out',
    breathing: 'Breathing',
    start: 'Start',
    stop: 'Stop',
    bubbles: 'Bubble wrap',
    newSheet: 'New sheet',
    popped: (n) => `${n} popped`,
  },
  connect: {
    title: 'Connected',
    intro: 'Feel fills itself from your phone. It only reads, and nothing leaves the phone.',
    health: { appleHealth: 'Apple Health', healthConnect: 'Health Connect' },
    healthText: 'Sleep, steps, workouts and periods.',
    watches:
      'Smart watches: Apple Watch, Garmin, Withings, Oura, Fitbit, Samsung, Polar… write into the phone’s health app. Connect it once and Feel reads them all.',
    calendar: 'Calendars',
    calendarText: 'Only when each day starts, to plan your night. Never the titles.',
    connect: 'Connect',
    disconnect: 'Disconnect',
    connected: (time) => `Connected · read at ${time}`,
    refused: 'Not allowed. You can allow it in the phone’s settings, then try again.',
    onPhone: 'Open Feel on your phone to connect your health app, watch and calendars.',
    lastNight: 'Last night',
    asleep: (hours) => `${hours} asleep`,
    bedToWake: (bed, wake) => `${bed} → ${wake}`,
    weekAverage: (hours) => `${hours} a night this week`,
    noNight: 'No night found yet. Wear your watch to bed, or use the phone’s sleep schedule.',
    steps: (n) => `${n} steps today`,
    forEvent: (event, wake) => `First thing tomorrow at ${event}, so up at ${wake}.`,
  },
  share: {
    title: 'Sharing the home',
    intro:
      'Up to 2 people who live with you can share the grocery list, the pantry and the chores.',
    whatIsShared: 'Only those. Your health, mood, money and everything else stay yours.',
    invite: 'Invite someone',
    inviteText: (code) =>
      `Give them this code: ${code}. It works once, for 48 hours. They sign in to Feel, then type it here.`,
    codeLabel: 'Code someone gave you',
    join: 'Join',
    joined: 'Done. You now share the lists with them.',
    withPeople: (names) => `Shared with ${names}`,
    you: 'you',
    full: 'This home already has 3 people.',
    badCode: 'This code does not work. It may have been used or be older than 48 hours.',
    already: 'You already share a home. Leave it first.',
    failed: 'That did not work. Check the connection and try again.',
    leave: 'Stop sharing',
    leaveSure: 'Your lists stay on this phone as they are now. The others keep theirs.',
    leaveYes: 'Yes, stop',
    cancel: 'Cancel',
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
    signedInAs: (email) => `Signed in as ${email}. Your settings are saved in your account.`,
    signOut: 'Sign out',
    signOutEverywhere: 'Sign out on every device',
    signedOutEverywhere: 'Signed out everywhere. Sign in again on the devices you use.',
    changePassword: 'Change password',
    currentPassword: 'Current password',
    newPassword: 'New password',
    savePassword: 'Save the new password',
    passwordChanged: 'Password changed.',
    wrongCurrent: 'The current password is not right.',
    deleteAccount: 'Delete my account',
    deleteWarning:
      'Deletes your account and everything saved in it, for good. What is on this device stays until you remove the app.',
    deleteConfirm: 'Delete for good',
    deleteTypeHint: (word) => `Type ${word} to confirm.`,
    deleteWord: 'DELETE',
    cancel: 'Cancel',
    failed: 'That did not work. Check your connection and try again.',
    securityTitle: 'Security',
  },
  welcome: {
    tagline: 'Plans your day around how you feel.',
    promises: [
      {
        title: 'Your day, your energy',
        text: 'Plans built around when you got up and how you feel.',
      },
      {
        title: 'Private by design',
        text: 'Health answers stay on your phone. Never sold, never shared.',
      },
      { title: 'Only what you need', text: 'Every part can be turned off. Nothing is assumed.' },
    ],
    safety: 'Encrypted connection · health answers stay on this device',
    confirmPassword: 'Type it again',
    mismatch: 'The two passwords are not the same.',
    strength: ['Very weak', 'Weak', 'Okay', 'Strong', 'Very strong'],
    strengthLabel: (level) => `Password strength: ${level}`,
    rules: {
      long: (n) => `At least ${n} characters`,
      lettersAndDigits: 'Letters and at least one number',
      notCommon: 'Not a common or easy-to-guess password',
      notEmail: 'Does not contain your email',
    },
    weak: 'Choose a stronger password: follow the list under it.',
    wait: (time) => `Too many tries on this device. Try again in ${time}.`,
    busy: 'One moment…',
    sentNeutral: (email) =>
      `If ${email} can be used, a link is on its way. Tap it to confirm: you come back here signed in. Already have an account? Sign in, or use "Forgot your password?".`,
    signIn: 'Sign in',
    signUp: 'Create an account',
    email: 'Email',
    password: 'Password',
    newPassword: 'New password',
    show: 'Show',
    hide: 'Hide',
    passwordHint: 'At least 10 characters, with letters and a number.',
    signInAction: 'Sign in',
    signUpAction: 'Create my account',
    forgot: 'Forgot your password?',
    forgotTitle: 'New password',
    forgotText:
      'Type your email: we send you a link to choose a password. Also for accounts made before passwords existed.',
    sendReset: 'Send the link',
    backToSignIn: 'Back to sign in',
    sentTitle: 'Check your email',
    confirmText: (email) =>
      `We sent a link to ${email}. Tap it to confirm your account: you come back here signed in.`,
    resetText: (email) => `We sent a link to ${email}. Tap it to choose your new password.`,
    newPasswordTitle: 'Choose a new password',
    newPasswordText: 'You will sign in with it from now on.',
    save: 'Save and continue',
    wrong: 'Wrong email or password.',
    unconfirmed: 'Confirm your email first: tap the link we sent you.',
    exists: 'This email already has an account. Sign in, or use "Forgot your password?".',
    failed: 'That did not work. Check your connection and try again.',
    tooShort: 'The password needs at least 10 characters.',
    badEmail: 'Check the email address.',
  },
  onboarding: {
    step: (n, total) => `${n} of ${total}`,
    back: 'Back',
    start: 'Start',
    next: 'Next',
    finish: 'Finish',
    skip: 'Skip this',
    openToday: 'Open Today',
    friend: 'friend',
    welcomeTitle: 'Welcome',
    welcomeText:
      'A few questions, two minutes. Skip anything you want: you can change every answer later.',
    nameQ: 'What should we call you?',
    namePlaceholder: 'First name or nickname',
    aboutTitle: (name) => `About you, ${name}`,
    aboutText: 'Used for the words we use and for health advice that fits you. Never shared.',
    gender: 'Gender',
    genders: {
      woman: 'Woman',
      man: 'Man',
      nonBinary: 'Non-binary',
      transWoman: 'Trans woman',
      transMan: 'Trans man',
      describe: 'Let me describe',
      notSaid: 'Prefer not to say',
    },
    describePlaceholder: 'In your own words',
    pronouns: 'Pronouns',
    pronounOptions: {
      she: 'she/her',
      he: 'he/him',
      they: 'they/them',
      other: 'Other',
      name: 'Just my name',
    },
    bodyTitle: 'Your body',
    cycleQ: 'Do you have a menstrual cycle?',
    cycleOptions: {
      yes: 'Yes',
      irregular: 'Not regularly',
      no: 'No',
      notSaid: 'Prefer not to say',
    },
    usualLength: 'Usual length',
    days: (n) => `${n} days`,
    shorter: 'Shorter',
    longer: 'Longer',
    lastPeriod: 'Last period started',
    datePlaceholder: 'DD-MM-YYYY',
    badDate: 'Type the date as DD-MM-YYYY.',
    cycleNote: 'Set once. Feel learns your real length from what you log.',
    hormonesTitle: 'Hormones',
    hormonesQ: 'Hormone therapy',
    optional: '(optional)',
    hormoneOptions: {
      no: 'No',
      testosterone: 'Testosterone',
      oestrogen: 'Oestrogen',
      notSaid: 'Prefer not to say',
    },
    adapt: {
      testosterone:
        'Testosterone can make periods lighter or stop them. Cycle tracking becomes optional, and energy and gym advice follow your own logs instead of cycle phases.',
      oestrogen:
        'With oestrogen, Feel can track mood and energy patterns over your own rhythm, without assuming a period.',
      noCycle:
        'No cycle tracking. Energy, food and gym advice will use your sleep, mood and logs instead.',
      neutral:
        'Words stay neutral unless you choose otherwise. Body advice follows what you tell us, not a gender.',
      default:
        'Feel never guesses from gender. Cycle tracking, words and advice follow your answers here.',
    },
    daysTitle: 'Your days',
    usualWake: 'Usual wake-up',
    earlier: 'Earlier',
    later: 'Later',
    workDays: 'Work or study days',
    dayNames: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    from: 'From',
    to: 'To',
    habitsTitle: 'Habits',
    habitsText: 'Optional. Advice only talks about what is part of your life.',
    coffeeQ: 'Do you drink coffee?',
    coffeeOptions: { no: 'No', some: 'Yes, 1–2 a day', more: 'Yes, more' },
    alcoholQ: 'Alcohol?',
    alcoholOptions: { no: 'No', some: 'Sometimes', more: 'Often' },
    medsTitle: 'Meds & supplements',
    medsQ: 'Do you take any every day?',
    yes: 'Yes',
    no: 'No',
    medsNote: 'Add, change or remove them any time in Me.',
    modulesTitle: 'What should Feel help with?',
    modulesText: 'Parts that are off stay hidden. Change this any time in Me.',
    moduleNames: {
      sleep: 'Sleep',
      food: 'Food',
      cycle: 'Cycle',
      gym: 'Gym',
      mind: 'Mind',
      meds: 'Meds',
      home: 'Home',
      money: 'Money',
    },
    mindTitle: 'Anything Mind should adapt to?',
    mindText: 'Optional. Changes the words, cards and skills in Mind. Never shared.',
    mindOptions: {
      adhd: 'ADHD',
      autism: 'Autism',
      bpd: 'BPD',
      anxiety: 'Anxiety',
      depression: 'Depression',
      addiction: 'Addiction',
    },
    lastTitle: 'Last thing',
    morning: 'Morning notification',
    off: 'Off',
    lastText:
      'Health answers stay on this phone. You can add up to 2 people later, and they only see what you choose.',
    doneTitle: (name) => `You're set, ${name}`,
    summary: (parts, count, morning) =>
      `${count} parts on: ${parts}. ${
        morning === null ? 'No morning notification.' : `See you at ${morning}.`
      }`,
  },
  profileCard: {
    title: 'About you',
    name: 'Name',
    redo: 'Go through the first questions again',
    modulesTitle: 'Parts of Feel',
    modulesText: 'Parts that are off are hidden from Today and the bar.',
    depth: { light: 'Light', detailed: 'Detailed' },
    depthHint: {
      food: 'Light: did you eat, did you drink. Detailed: kcal, protein and goals.',
      gym: 'Light: gym days, and "I trained today". Detailed: sessions, exercises and weights.',
      money:
        'Light: left to spend and what is still to pay. Detailed: categories and every payment.',
    },
    todayTitle: 'Today on the phone',
    todayText: 'How Today shows your day.',
    todayViews: { wheel: 'Wheel', list: 'List' },
    todayViewHint: {
      wheel: 'One part per screen: swipe or turn the wheel to go from one to the next.',
      list: 'Every part on one page, one under the other: scroll down to see them all.',
    },
  },
  medsCard: {
    title: 'Meds',
    intro: 'Ticked off on Today. Kept on this phone only.',
    empty: 'No meds yet.',
    name: 'Name',
    namePlaceholder: 'e.g. Vitamin D',
    time: 'Time',
    add: 'Add',
    removed: (name) => `${name} removed`,
    taken: (done, total) => `${done} of ${total}`,
  },
  greetingWithName: (greeting, name) => `${greeting}, ${name}`,
  desk: {
    dayLine: (weekday, date) => `${weekday} · ${date}`,
    plan: (bed, wind, dip) => `Bed by ${bed} · wind down ${wind} · energy dip ~${dip}`,
    earlier: '5 minutes earlier',
    later: '5 minutes later',
    moodNone: '—',
    moodSub: 'Pick a face in Mood',
    gymRest: 'Rest today',
    gymToday: 'Gym day today',
    noData: 'Not set up yet',
    medsTitle: 'Meds',
    tapWhenTaken: 'tap when taken',
    takenMark: '✓ taken',
    foodTitle: 'Food today',
    moodTitle: 'How are you?',
    sleepTitle: 'Tonight',
    windDown: 'Wind down',
    homeTitle: 'Home',
    cycleTitle: (day, phase) => `Cycle · day ${day}, ${phase.toLowerCase()}`,
    noteLow: 'A heavy day. Keep it light: one thing at a time, and bed a little earlier.',
    noteDip: (time) => `Energy usually dips around ${time}: a short walk or a snack helps.`,
    noteBed: (time) => `Aim for bed by ${time}. Screens down an hour before.`,
    noteMorning: "Tap “I'm up” when you get up, and the day plans itself around it.",
    perDayUntil: (amount, date) => `${amount} a day until ${date}`,
  },
  gym: {
    thisWeek: 'This week',
    month: 'This month',
    ofPlanned: (done, planned) => `${done} of ${planned}`,
    days: 'Gym days',
    daysHint: 'Tap the days you usually go.',
    trainedToday: 'I trained today',
    trainedTodayDone: 'Trained today ✓ (tap to undo)',
    gymDay: 'Gym day',
    restDay: 'Rest day',
    next: (day) => `Next: ${day}`,
    noPlan: 'No gym days yet',
    sessions: 'Sessions',
    newSession: '+ New session',
    sessionName: 'Session name',
    newSessionName: 'New session',
    exercise: 'Exercise',
    newExercise: 'e.g. Squat',
    addExercise: '+ Exercise',
    deleteSession: 'Delete this session',
    edit: 'Edit',
    done: 'Done',
    setsReps: (sets, reps) => `${sets} × ${reps}`,
    less: 'Less weight',
    more: 'More weight',
    noSessions: 'Add a session to keep your exercises and weights.',
    markDay: (day, done) => (done ? `${day}: trained` : `${day}: not trained`),
    sessionsLink: 'Sessions and progress',
    weekdays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
  },
  body: {
    title: 'Body',
    sections: { cycle: 'Cycle', sleep: 'Sleep', gym: 'Gym' },
    sectionsLabel: 'Sections of Body',
  },
  cycle: {
    day: (n) => `Day ${n}`,
    phases: {
      period: 'Period',
      follicular: 'Follicular',
      ovulation: 'Ovulation',
      luteal: 'Luteal',
    },
    untilPeriod: (days) =>
      days === 0
        ? 'Period expected today'
        : days === 1
          ? 'Period in about 1 day'
          : `Period in about ${days} days`,
    late: 'Later than usual. That happens: tap below when it starts.',
    started: 'My period started today',
    startedToday: 'Started today ✓ (tap to undo)',
    usual: (days) => `Usual length ${days} days.`,
    learned: (days) => `Learned from your cycles: ${days} days.`,
    phaseTitle: (phase) => `${phase} phase`,
    mayFeel: 'You may feel',
    eat: 'Eat more',
    move: 'Move',
    advice: {
      period: {
        feel: 'tired, crampy, wanting to stay in.',
        eat: 'iron (lentils, spinach, red meat if you eat it), warm meals, water.',
        move: 'gentle walks, stretching, rest without guilt.',
      },
      follicular: {
        feel: 'more energy and a lighter mood as the days go on.',
        eat: 'protein and fresh food to build on the energy.',
        move: 'a good time for harder sessions and trying new things.',
      },
      ovulation: {
        feel: 'social and strong; some feel a small pain on one side.',
        eat: 'fibre and colourful vegetables.',
        move: 'strength and intense sessions feel easier.',
      },
      luteal: {
        feel: 'slower, more sensitive, hungrier near the end.',
        eat: 'complex carbs, magnesium (nuts, dark chocolate), regular meals.',
        move: 'keep the weights, rest a little longer between sets.',
      },
    },
    adviceNote: 'Everyone is different: this is a guide, not a rule.',
    todayTitle: (date) => `Today, ${date}`,
    symptoms: {
      cramps: 'Cramps',
      headache: 'Headache',
      tired: 'Tired',
      bloated: 'Bloated',
      lowMood: 'Low mood',
      spotting: 'Spotting',
      acne: 'Acne',
      cravings: 'Cravings',
    },
    pastTitle: 'Past cycles',
    pastEmpty: 'Your cycles appear here once you log when your period starts.',
    setUpTitle: 'Set up your cycle',
    setUpText: 'Only if you have one. Two answers, and Feel shows where you are each day.',
    save: 'Save',
    edit: 'Edit',
    wheelLabel: (day, phase, until) => `Cycle day ${day}, ${phase} phase. ${until}.`,
  },
  sleep: {
    title: 'Tonight',
    bedBy: 'Bed by',
    windDown: 'Wind down',
    wake: 'Up at',
    fromToday: 'From when you got up today.',
    fromUsual: 'From your usual wake-up. Tap "I\'m up" on Today to plan from the real time.',
    comingSoon: 'Night notes and Apple Health are coming next.',
    upTomorrow: 'Up tomorrow',
    forWork: (work, wake) => `Work at ${work} tomorrow, so up at ${wake} to get ready calmly.`,
    usualWake: (hours) => `From your usual wake-up and ${hours} of sleep.`,
    need: 'Sleep you need',
    hours: (m) => `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}`,
    lessSleep: 'Half an hour less sleep',
    moreSleep: 'Half an hour more sleep',
    automaticSoon:
      'With the iPhone app, Feel will read your nights from the phone, without typing.',
  },
};

const fr: Strings = {
  tabs: {
    today: "Aujourd'hui",
    food: 'Repas',
    body: 'Corps',
    mind: 'Esprit',
    home: 'Maison',
    budget: 'Argent',
    me: 'Moi',
  },
  soon: {
    title: 'En construction',
    intro: 'Cette partie arrive. Voici ce qu’elle fera :',
    food: [
      'Les repas du jour en un coup d’œil',
      'Quoi manger ensuite',
      'Le placard, et des listes de courses à partager',
      'Scanner un ticket pour remplir le placard',
    ],
    body: [
      'Tout ton cycle, si tu en as un',
      'Un plan de sommeil à partir de ton réveil',
      'Les séances de sport et les progrès',
      'Objectifs de poids et de routine',
    ],
    mind: [
      'Noter un moment fort en quelques touches',
      'Cartes des émotions et compétences TCD',
      'Les tendances sur plusieurs semaines',
      'De l’aide en cas de crise, toujours à une touche',
    ],
    home: [
      'Les tâches qui reviennent tous les quelques jours',
      'Partagées avec la personne avec qui tu vis',
      'Des rappels doux, faciles à repousser',
    ],
  },
  common: { undo: 'Annuler', remove: 'Supprimer', removeNamed: (name) => `Supprimer ${name}` },
  calendar: {
    pick: 'Choisir une date',
    previous: 'Mois précédent',
    next: 'Mois suivant',
    today: 'Aujourd’hui',
    close: 'Fermer',
    months: [
      'janvier',
      'février',
      'mars',
      'avril',
      'mai',
      'juin',
      'juillet',
      'août',
      'septembre',
      'octobre',
      'novembre',
      'décembre',
    ],
    weekdays: ['L', 'M', 'M', 'J', 'V', 'S', 'D'],
    dayLabel: (date, chosen) => (chosen ? `${date}, choisie` : date),
  },
  today: {
    title: "Aujourd'hui",
    parts: {
      overview: 'Résumé',
      hello: 'Bonjour',
      mood: 'Humeur',
      food: 'Repas',
      cycle: 'Cycle',
      gym: 'Sport',
      money: 'Argent',
      home: 'Maison',
    },
    partsLabel: 'Parties de la journée',
    greeting: {
      morning: 'Bonjour',
      afternoon: 'Bon après-midi',
      evening: 'Bonsoir',
      night: 'Salut',
    },
    helloAgain: 'Re-bonjour',
    thingsLeft: (count) =>
      count === 0
        ? 'Tout est fait pour l’instant'
        : count === 1
          ? 'Une chose à faire aujourd’hui'
          : `${count} choses à faire aujourd’hui`,
    up: 'Je suis debout',
    upAt: (time) => `Debout à ${time}`,
    upAtLabel: 'Debout à',
    notYet: 'Pas encore',
    notUpYet: 'Pas encore debout',
    upHint: 'Touche quand tu es debout : le plan de ta journée apparaît ici.',
    focus: (time) => `Le plus en forme vers ${time}`,
    dip: (time) => `Un creux vers ${time}`,
    bed: (time) => `Au lit vers ${time}`,
    bestFocus: 'Concentration',
    energyDip: 'Creux',
    bedBy: 'Au lit',
    energyLabel: (focus, dip, bed) =>
      `Ton énergie aujourd’hui : concentration vers ${focus}, un creux vers ${dip}, au lit à ${bed}`,
    sleepLink: 'Sommeil et nuits',
    notSetUp: 'Pas encore configuré',
    setUp: 'Configurer',
    openMoney: "Ouvrir l'argent",
    openSettings: 'Réglages',
    mood: {
      title: 'Comment ça va ?',
      levels: ['Bas', 'Bof', 'Ça va', 'Bien', 'Super'],
      happened: 'Il s’est passé quelque chose ?',
      meds: 'Médicaments',
      medsSetUp: 'Ajoute tes médicaments pour les cocher ici.',
      medsAction: 'Ajouter mes médicaments',
    },
    food: {
      energy: 'Énergie',
      protein: 'Protéines',
      water: 'Eau',
      setUpText: 'Les repas et l’eau s’affichent ici une fois Repas configuré.',
      action: 'Configurer les repas',
    },
    cycle: {
      day: 'Jour',
      title: 'Ton cycle',
      whole: 'Tout le cycle',
      setUpText:
        'Seulement si tu en as un : indique le début de tes dernières règles pour voir tes phases.',
      action: 'Configurer le cycle',
      phases: ['Règles', 'Folliculaire', 'Ovulation', 'Lutéale'],
    },
    gym: {
      thisWeek: 'cette semaine',
      title: 'Pas encore de jours de sport',
      setUpText: 'Choisis tes jours de sport pour voir ta semaine ici.',
      action: 'Choisir mes jours',
      days: ['L', 'M', 'M', 'J', 'V', 'S', 'D'],
    },
    money: {
      setUpText: 'Ajoute tes comptes une fois pour voir ce qu’il te reste à dépenser.',
      action: 'Configurer l’argent',
      perDay: (amount) => `${amount} par jour`,
      daysLeft: (days) =>
        days === 1
          ? '1 jour avant le prochain versement'
          : `${days} jours avant le prochain versement`,
    },
    home: {
      title: 'Pas encore de tâches',
      setUpText: 'Ajoute des tâches pour voir ce qui est à faire aujourd’hui et par qui.',
      action: 'Ajouter des tâches',
    },
  },
  budget: {
    title: 'Argent',
    subtitle: 'Automatique dès qu’une banque est connectée.',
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
    lastPayment: 'Dernier versement',
    nextExpected: (date) => `Prochain versement prévu le ${date}`,
    noIncomeYet:
      'Tant que ce n’est pas rempli, les frais fixes sont comptés jusqu’à la fin du mois.',
    removed: (name) => `${name} supprimé`,
    account: 'Compte',
    fixedCost: 'Frais fixe',
  },
  money: {
    showDetails: 'Voir le détail',
    hideDetails: 'Masquer le détail',
    goal: {
      add: '+ Tu mets de côté pour quelque chose ?',
      addHint: 'Un objectif, rempli par un compte épargne ou à la main.',
      title: (name) => `De côté pour ${name}`,
      name: 'Pour quoi',
      target: 'Objectif (€)',
      from: 'Compté depuis',
      byHand: 'À la main',
      saved: 'Déjà de côté (€)',
      save: 'Enregistrer',
      edit: 'Modifier',
      remove: 'Retirer l’objectif',
      progress: (saved, target) => `${saved} sur ${target}`,
      fromAccount: (name) => `Depuis ${name}`,
    },
    synced: (time) => `Banques synchronisées à ${time}`,
    notLinked: 'Aucune banque connectée',
    syncing: 'Synchronisation…',
    syncNow: 'Synchroniser',
    syncFailed: 'La banque ne répond pas. Ce sont les derniers chiffres.',
    incomeFound: (date) => `Prochain versement déduit du dernier (${date}).`,
    incomeTyped: (date) => `Prochain versement selon la date donnée (${date}).`,
    spentIn: (month) => `Dépensé en ${month} pour l’instant`,
    dayToDay: 'le quotidien, sans loyer ni factures',
    vsLastMonth: (pct) => `${pct} par rapport au mois dernier à la même date`,
    sameAsLastMonth: 'Comme le mois dernier à la même date',
    daySpent: (date, amount) => `${date} : ${amount}`,
    whereItGoes: 'Où ça part',
    nothingYet: 'Rien de dépensé ce mois-ci.',
    moveTo: 'Déplacer vers… (Feel s’en souviendra pour ce lieu)',
    moved: 'Déplacé',
    unusual: 'À regarder',
    itsFine: 'C’est normal',
    gotIt: 'Compris',
    sortThem: 'Les trier',
    twiceTitle: 'Le même paiement deux fois',
    twiceBody: (amount, place, date) =>
      `${amount} chez ${place}, deux fois le ${date}. Peut-être normal, peut-être un doublon.`,
    bigTitle: (place) => `Plus que d’habitude chez ${place}`,
    bigBody: (amount, usual) => `${amount}, d’habitude environ ${usual}.`,
    newCosts: (count) =>
      count === 1 ? '1 frais mensuel trouvé' : `${count} frais mensuels trouvés`,
    newCostsBody: 'Ils reviennent chaque mois, ils sont donc déjà retirés de ce qui reste.',
    costLine: (name, amount, day) => `${name} · ${amount} · vers le ${day}`,
    toSortTitle: (count) => (count === 1 ? '1 paiement à trier' : `${count} paiements à trier`),
    toSortBody: 'Feel ne savait pas où les mettre. Un geste chacun, ensuite il s’en souvient.',
    accounts: 'Comptes',
    renew: (date) =>
      `Via Enable Banking (open banking européen). Ta banque demande de renouveler l’accès le ${date}.`,
    renewSoon: (date) =>
      `L’accès se termine le ${date} : reconnecte-toi pour que tout reste automatique.`,
    stillToPay: (date) => `Encore à payer avant le ${date}`,
    nothingToPay: 'Plus rien à payer d’ici là.',
    payments: 'Derniers paiements',
    pending: 'en attente',
    connectTitle: 'Connecte ta banque',
    connectBody:
      'Les soldes et paiements arrivent tout seuls : rien à taper. Tu te connectes chez ta banque ; Feel lit seulement, sans jamais pouvoir déplacer d’argent.',
    connect: 'Connecter une banque',
    addBank: '+ Une autre banque',
    disconnect: 'Déconnecter les banques',
    disconnectConfirm: 'Arrêter l’accès et oublier les données bancaires sur cet appareil',
    disconnected: 'Banques déconnectées.',
    country: 'Pays',
    searchBank: 'Cherche ta banque',
    loadingBanks: 'Chargement des banques…',
    noBanks: 'Aucune banque trouvée.',
    opening: 'Ouverture de ta banque…',
    connected: 'Banque connectée. Tes chiffres sont à jour.',
    refused: 'La connexion a été annulée. Rien n’a été partagé.',
    mismatch: 'Ce lien n’a pas été lancé ici, il a été ignoré.',
    failed: 'La connexion à la banque n’a pas marché. Réessaie dans un moment.',
    needsAccount: 'Pour connecter une banque, il faut un compte Feel (connecte-toi d’abord).',
    byHand: 'Saisi à la main',
    byHandBody:
      'Tant qu’aucune banque n’est connectée, tu peux taper ici les soldes et les frais mensuels.',
    countries: {
      FR: 'France',
      BE: 'Belgique',
      ES: 'Espagne',
      IT: 'Italie',
      DE: 'Allemagne',
      NL: 'Pays-Bas',
      PT: 'Portugal',
      IE: 'Irlande',
      LT: 'Lituanie',
    },
    categories: {
      income: 'Revenus',
      friends: 'Proches & remboursements',
      rent: 'Loyer',
      bills: 'Factures',
      subscriptions: 'Abonnements',
      gym: 'Sport',
      groceries: 'Courses',
      'food-out': 'Repas dehors',
      transport: 'Transports',
      shopping: 'Shopping & moi',
      gifts: 'Cadeaux',
      health: 'Santé',
      home: 'Maison',
      travel: 'Voyages',
      other: 'Autre',
      uncategorized: 'À trier',
      savings: 'Épargne',
      internal: 'Entre mes comptes',
    },
  },
  homeChores: {
    title: 'Maison',
    subtitle: (due) =>
      due === 0
        ? 'Rien à faire aujourd’hui'
        : due === 1
          ? '1 chose à faire aujourd’hui'
          : `${due} choses à faire aujourd’hui`,
    add: 'Ajouter une tâche',
    thisWeek: 'Cette semaine',
    choresDone: 'tâches faites',
    days: (n) => (n === 1 ? '1 jour' : `${n} jours`),
    next: 'Ensuite',
    nothingPlanned: 'rien de prévu',
    today: 'Aujourd’hui',
    oneAtATime: 'une à la fois suffit',
    allDone: 'Tout est fait pour aujourd’hui. Profite de ton espace.',
    done: 'Fait',
    later: 'Plus tard',
    undo: 'Annuler',
    markedDone: (name) => `${name} : fait.`,
    week: 'Les 7 prochains jours',
    maxPerDay: '2 par jour maximum',
    weekNote: 'Les tâches glissent toutes seules au prochain jour libre. Pas de marques rouges.',
    all: 'Toutes les tâches',
    tapToMark: 'touche-en une pour la marquer faite',
    every: (days) =>
      days === 1
        ? 'chaque jour'
        : days === 7
          ? 'chaque semaine'
          : days === 14
            ? 'toutes les 2 semaines'
            : days === 30
              ? 'chaque mois'
              : `tous les ${days} jours`,
    lastDone: (date) => `faite le ${date}`,
    neverDone: 'pas encore faite',
    remove: (name) => `Retirer ${name}`,
    newTask: 'Nouvelle tâche',
    taskLabel: 'Tâche',
    taskPlaceholder: 'N’importe quoi : arroser les plantes, lessive…',
    howOften: 'À quelle fréquence ?',
    save: 'Ajouter',
    cancel: 'Annuler',
    rhythmTitle: 'Un bon rythme pour une personne',
    rhythmBody:
      'Lessive tous les 3–4 jours · serviettes chaque semaine · draps toutes les 2 semaines · vérifier le frigo avant les courses · 10 minutes de rangement le soir.',
    addSuggestions: 'Ajouter celles-ci',
    suggestions: [
      { name: 'Lessive', everyDays: 4 },
      { name: 'Serviettes', everyDays: 7 },
      { name: 'Draps', everyDays: 14 },
      { name: 'Vérifier le frigo', everyDays: 7 },
      { name: 'Rangement du soir', everyDays: 1 },
      { name: 'Poubelles', everyDays: 3 },
    ],
    shortDays: ['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'],
  },
  food: {
    title: 'Alimentation',
    subtitle: (kcal, protein) => `${kcal} · ${protein} par jour`,
    noGoals: 'Tes propres objectifs, seulement si tu en veux',
    didYouEat: 'As-tu mangé aujourd’hui ?',
    meals: { breakfast: 'Petit-déj', lunch: 'Déjeuner', dinner: 'Dîner', snack: 'En-cas' },
    lightSubtitle: (meals, glasses) =>
      `${meals} repas · ${glasses} verre${glasses > 1 ? 's' : ''} aujourd’hui`,
    waterTitle: 'Eau',
    tabs: { meals: 'Repas', pantry: 'Placard', groceries: 'Courses' },
    soFar: 'Aujourd’hui jusqu’ici',
    energy: 'Énergie',
    protein: 'Protéines',
    water: 'Eau',
    ofGoal: (value, goal) => `${value} sur ${goal}`,
    kcal: (n) => `${n} kcal`,
    grams: (n) => `${n} g`,
    glasses: (n, goal) => `${n} verres sur ${goal}`,
    addGlass: '+ Verre',
    removeGlass: 'Un verre de moins',
    addFood: 'Ajouter un aliment',
    foodName: 'Quoi',
    foodPlaceholder: 'ex. omelette, skyr, pâtes…',
    kcalLabel: 'kcal (facultatif)',
    proteinLabel: 'Protéines g (facultatif)',
    add: 'Ajouter',
    again: 'Encore',
    eaten: 'Mangé aujourd’hui',
    nothingEaten: 'Rien de noté pour l’instant. Une estimation suffit.',
    remove: (name) => `Retirer ${name}`,
    goals: 'Tes objectifs',
    goalsHint: 'Laisse vide pour simplement suivre, sans cible.',
    kcalGoal: 'kcal par jour',
    proteinGoal: 'Protéines g par jour',
    waterGoal: 'Verres d’eau',
    saveGoals: 'Enregistrer',
    ideas: 'Quoi manger ensuite',
    ideasEmpty: 'Ajoute ce que tu as dans le Placard et les idées viendront de là.',
    uses: (have, of) => `utilise ${have} des ${of} choses que tu as`,
    minutes: (n) => `${n} min`,
    pantryHint:
      'Touche une fois quand ça baisse, encore quand c’est fini : ça va tout seul sur la liste de courses.',
    stock: { have: 'en stock', low: 'bientôt fini', out: 'fini' },
    addPantry: 'Ajouter',
    pantryPlaceholder: 'Quelque chose que tu as',
    pantryEmpty: 'Rien pour l’instant. Ajoute ce qu’il y a dans tes placards et ton frigo.',
    groceries: 'Liste de courses',
    groceriesEmpty: 'Rien à acheter. Ce que tu marques fini arrive ici.',
    why: { out: 'fini', low: 'bientôt fini', added: 'ajouté' },
    addGrocery: 'Ajouter',
    groceryPlaceholder: 'Quelque chose à acheter',
    bought: (name) => `${name} : acheté`,
    scanLater: 'Le scan des codes-barres et des tickets arrive avec l’app iPhone.',
    mealIdeas: [
      {
        name: 'Omelette au fromage',
        needs: [
          ['egg', 'oeuf', 'œuf'],
          ['cheese', 'fromage', 'feta', 'emmental'],
        ],
        protein: 25,
        minutes: 10,
      },
      {
        name: 'Riz sauté aux œufs',
        needs: [
          ['rice', 'riz'],
          ['egg', 'oeuf', 'œuf'],
          ['spinach', 'épinard', 'frozen veg', 'légume'],
        ],
        protein: 20,
        minutes: 15,
      },
      {
        name: 'Soupe lentilles tomate',
        needs: [
          ['lentil', 'lentille'],
          ['onion', 'oignon'],
          ['tomato', 'tomate'],
        ],
        protein: 18,
        minutes: 30,
      },
      {
        name: 'Yaourt, flocons et fruit',
        needs: [
          ['yogurt', 'yaourt', 'skyr'],
          ['oat', 'avoine', 'granola'],
          ['banana', 'banane', 'fruit', 'berries'],
        ],
        protein: 17,
        minutes: 3,
      },
      {
        name: 'Pâtes thon tomate',
        needs: [
          ['pasta', 'pâtes', 'pates'],
          ['tuna', 'thon'],
          ['tomato', 'tomate'],
        ],
        protein: 28,
        minutes: 15,
      },
      {
        name: 'Poulet, riz et légumes',
        needs: [
          ['chicken', 'poulet'],
          ['rice', 'riz', 'potato', 'pomme de terre'],
          ['carrot', 'carotte', 'broccoli', 'brocoli', 'légume'],
        ],
        protein: 35,
        minutes: 25,
      },
      {
        name: 'Tartine avocat et œuf',
        needs: [
          ['bread', 'pain'],
          ['avocado', 'avocat'],
          ['egg', 'oeuf', 'œuf'],
        ],
        protein: 15,
        minutes: 8,
      },
      {
        name: 'Wraps aux pois chiches',
        needs: [
          ['chickpea', 'pois chiche'],
          ['wrap', 'tortilla', 'pain'],
          ['salad', 'salade', 'cucumber', 'concombre'],
        ],
        protein: 16,
        minutes: 10,
      },
    ],
  },
  mind: {
    title: 'Esprit',
    subtitle: (count) =>
      count === 0
        ? 'Rien de noté aujourd’hui'
        : count === 1
          ? '1 moment aujourd’hui'
          : `${count} moments aujourd’hui`,
    helpLine: 'Besoin de parler maintenant ? 3114 · gratuit, 24 h/24',
    helpTitle: 'Tu n’as pas à traverser ça sans aide',
    help3114: 'Appeler le 3114 — prévention du suicide, gratuit, 24 h/24',
    help112: 'Appeler le 112 — urgences',
    notTherapy: 'Feel propose des outils généraux, pas des soins. En danger, appelle le 112.',
    logMoment: 'Noter un moment',
    whatKind: 'C’est quoi ?',
    howStrong: 'Quelle intensité ?',
    level: (n) => `${n}/10`,
    lighter: 'Plus léger',
    stronger: 'Plus fort',
    note: 'Ce qui s’est passé (facultatif)',
    notePlaceholder: 'Quelques mots suffisent',
    save: 'Enregistrer',
    cancel: 'Annuler',
    kinds: {
      anxiety: 'Anxiété',
      crisis: 'Crise',
      crying: 'Pleurs',
      conflict: 'Conflit',
      anger: 'Colère',
      empty: 'Vide',
      overwhelm: 'Débordement',
      good: 'Bon moment',
    },
    tryNow: 'À essayer maintenant',
    didItHelp: 'Ce qui a aidé ? (touche)',
    helped: 'a aidé',
    today: 'Aujourd’hui',
    nothingToday: 'Rien de noté. C’est bien aussi.',
    yesterday: (count, strongest) =>
      `Hier · ${count} moment${count === 1 ? '' : 's'} · le plus fort ${strongest}/10`,
    week: 'Les 7 derniers jours',
    weekHint: 'Le moment difficile le plus fort de chaque jour.',
    helpedMost: 'Ce qui t’aide',
    helpedNone: 'Touche ce qui a aidé après un moment, et ça apparaîtra ici.',
    times: (n) => (n === 1 ? 'une fois' : `${n} fois`),
    talkCard:
      'Plusieurs jours difficiles d’affilée. En parler à une personne de confiance, à ton médecin ou à un thérapeute peut aider.',
    remove: 'Retirer',
    tabs: { moments: 'Moments', skills: 'Compétences', calm: 'Apaiser' },
    skills: {
      tipp: {
        name: 'TIPP',
        short: 'Faire redescendre le corps vite quand l’émotion est très forte.',
        steps: [
          'Température : de l’eau froide sur le visage 30 secondes, ou tenir quelque chose de froid.',
          'Mouvement intense : quelques minutes de marche rapide ou de sauts.',
          'Respiration rythmée : expirer plus longtemps qu’inspirer.',
          'Relaxation : contracter un muscle en inspirant, relâcher en expirant.',
        ],
      },
      stop: {
        name: 'STOP',
        short: 'Faire une pause avant d’agir sur une impulsion.',
        steps: [
          'Stop : se figer un instant.',
          'Prendre du recul : respirer.',
          'Observer : que se passe-t-il, dedans et autour ?',
          'Poursuivre en conscience : qu’est-ce qui aiderait, là maintenant ?',
        ],
      },
      breathing: {
        name: 'Respiration rythmée',
        short: 'Inspirer sur 4, expirer sur 6, pendant deux minutes.',
        steps: [
          'Inspirer par le nez sur 4.',
          'Expirer lentement sur 6.',
          'Continuer environ deux minutes.',
        ],
      },
      selfSoothe: {
        name: 'Se réconforter',
        short: 'Être doux avec soi par les cinq sens.',
        steps: [
          'Voir : quelque chose de calme ou de beau.',
          'Entendre : une musique ou un son aimé.',
          'Sentir : une odeur douce.',
          'Goûter : quelque chose de chaud.',
          'Toucher : une couverture, une douche, un animal.',
        ],
      },
      opposite: {
        name: 'Action opposée',
        short: 'Quand l’émotion ne colle pas aux faits, faire l’inverse de son envie.',
        steps: [
          'Nommer l’émotion et son envie (se cacher, attaquer, rester au lit…).',
          'Colle-t-elle aux faits ? Sinon :',
          'Faire l’inverse, à fond : aller vers les autres, être doux, se lever.',
        ],
      },
      accepts: {
        name: 'ACCEPTS',
        short: 'Traverser le moment sans l’aggraver.',
        steps: [
          'Activités : faire quelque chose qui occupe l’attention.',
          'Contribuer : aider quelqu’un.',
          'Comparer : se rappeler une fois où on s’en est sorti.',
          'Émotions : regarder quelque chose qui apporte un autre ressenti.',
          'Mettre de côté : pour l’instant.',
          'Pensées : compter, nommer des couleurs, un casse-tête.',
          'Sensations : glaçon, goût fort, douche.',
        ],
      },
      checkFacts: {
        name: 'Vérifier les faits',
        short: 'Voir si l’émotion correspond à ce qui s’est vraiment passé.',
        steps: [
          'Que s’est-il passé exactement ?',
          'Qu’est-ce que j’ajoute (suppositions, interprétations) ?',
          'Y a-t-il une menace ? Probable ? Grave ?',
          'L’émotion et son intensité collent-elles aux faits ?',
        ],
      },
      dearMan: {
        name: 'DEAR MAN',
        short: 'Demander ce dont tu as besoin, calmement.',
        steps: [
          'Décrire les faits.',
          'Exprimer ce que tu ressens.',
          'Affirmer ce que tu veux, clairement.',
          'Renforcer : en quoi ça aide l’autre aussi.',
          'Rester sur ton point.',
          'Parler avec assurance.',
          'Négocier : accepter d’autres solutions.',
        ],
      },
      radical: {
        name: 'Acceptation radicale',
        short: 'Arrêter de lutter contre ce qui ne peut pas changer maintenant.',
        steps: [
          'Remarquer la lutte avec la réalité (« ça ne devrait pas être »).',
          'Se rappeler : c’est comme ça, maintenant.',
          'Respirer, ouvrir les mains, détendre le visage.',
          'Accepter n’est pas approuver.',
        ],
      },
      wiseMind: {
        name: 'Esprit sage',
        short: 'Trouver l’endroit où ressenti et raison se rejoignent.',
        steps: [
          'Respirer lentement quelques fois.',
          'Remarquer l’émotion, et les faits.',
          'Demander à l’intérieur : que dit l’esprit sage ?',
          'Attendre la réponse, sans forcer.',
        ],
      },
    },
    breatheIn: 'Inspire',
    breatheOut: 'Expire',
    breathing: 'Respiration',
    start: 'Commencer',
    stop: 'Arrêter',
    bubbles: 'Papier bulle',
    newSheet: 'Nouvelle feuille',
    popped: (n) => `${n} éclatée${n === 1 ? '' : 's'}`,
  },
  connect: {
    title: 'Connexions',
    intro:
      'Feel se remplit tout seul depuis ton téléphone. Il ne fait que lire, et rien ne quitte le téléphone.',
    health: { appleHealth: 'Santé (Apple)', healthConnect: 'Health Connect' },
    healthText: 'Sommeil, pas, entraînements et règles.',
    watches:
      'Montres connectées : Apple Watch, Garmin, Withings, Oura, Fitbit, Samsung, Polar… écrivent dans l’app santé du téléphone. Connecte-la une fois et Feel les lit toutes.',
    calendar: 'Calendriers',
    calendarText:
      'Seulement l’heure où commence chaque journée, pour préparer ta nuit. Jamais les titres.',
    connect: 'Connecter',
    disconnect: 'Déconnecter',
    connected: (time) => `Connecté · lu à ${time}`,
    refused: 'Pas autorisé. Tu peux l’autoriser dans les réglages du téléphone, puis réessayer.',
    onPhone:
      'Ouvre Feel sur ton téléphone pour connecter ton app santé, ta montre et tes calendriers.',
    lastNight: 'La nuit dernière',
    asleep: (hours) => `${hours} de sommeil`,
    bedToWake: (bed, wake) => `${bed} → ${wake}`,
    weekAverage: (hours) => `${hours} par nuit cette semaine`,
    noNight:
      'Pas encore de nuit trouvée. Garde ta montre la nuit, ou utilise l’horaire de sommeil du téléphone.',
    steps: (n) => `${n} pas aujourd’hui`,
    forEvent: (event, wake) => `Premier rendez-vous demain à ${event}, donc debout à ${wake}.`,
  },
  share: {
    title: 'Partager la maison',
    intro:
      'Jusqu’à 2 personnes qui vivent avec toi peuvent partager la liste de courses, les placards et les tâches.',
    whatIsShared: 'Seulement ça. Ta santé, ton humeur, ton argent et tout le reste restent à toi.',
    invite: 'Inviter quelqu’un',
    inviteText: (code) =>
      `Donne ce code : ${code}. Il marche une fois, pendant 48 heures. La personne se connecte à Feel, puis le tape ici.`,
    codeLabel: 'Code reçu',
    join: 'Rejoindre',
    joined: 'C’est fait. Vous partagez maintenant les listes.',
    withPeople: (names) => `Partagé avec ${names}`,
    you: 'toi',
    full: 'Cette maison a déjà 3 personnes.',
    badCode: 'Ce code ne marche pas. Il a peut-être déjà servi ou date de plus de 48 heures.',
    already: 'Tu partages déjà une maison. Quitte-la d’abord.',
    failed: 'Ça n’a pas marché. Vérifie la connexion et réessaie.',
    leave: 'Arrêter de partager',
    leaveSure: 'Tes listes restent sur ce téléphone telles quelles. Les autres gardent les leurs.',
    leaveYes: 'Oui, arrêter',
    cancel: 'Annuler',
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
    signedInAs: (email) => `Compte : ${email}. Tes réglages sont enregistrés dans ton compte.`,
    signOut: 'Se déconnecter',
    signOutEverywhere: 'Se déconnecter sur tous les appareils',
    signedOutEverywhere: 'Déconnexion partout. Reconnecte-toi sur les appareils que tu utilises.',
    changePassword: 'Changer de mot de passe',
    currentPassword: 'Mot de passe actuel',
    newPassword: 'Nouveau mot de passe',
    savePassword: 'Enregistrer le nouveau mot de passe',
    passwordChanged: 'Mot de passe changé.',
    wrongCurrent: 'Le mot de passe actuel n’est pas le bon.',
    deleteAccount: 'Supprimer mon compte',
    deleteWarning:
      'Supprime ton compte et tout ce qui y est enregistré, définitivement. Ce qui est sur cet appareil reste jusqu’à ce que tu supprimes l’app.',
    deleteConfirm: 'Supprimer définitivement',
    deleteTypeHint: (word) => `Tape ${word} pour confirmer.`,
    deleteWord: 'SUPPRIMER',
    cancel: 'Annuler',
    failed: 'Ça n’a pas marché. Vérifie ta connexion et réessaie.',
    securityTitle: 'Sécurité',
  },
  welcome: {
    tagline: 'Organise ta journée selon comment tu te sens.',
    promises: [
      {
        title: 'Ta journée, ton énergie',
        text: 'Un plan construit autour de ton réveil et de ton état.',
      },
      {
        title: 'Privé dès le départ',
        text: 'Tes réponses santé restent sur ton téléphone. Jamais vendues, jamais partagées.',
      },
      {
        title: 'Seulement ce qu’il te faut',
        text: 'Chaque partie peut être désactivée. Rien n’est supposé.',
      },
    ],
    safety: 'Connexion chiffrée · réponses santé gardées sur cet appareil',
    confirmPassword: 'Tape-le encore une fois',
    mismatch: 'Les deux mots de passe ne sont pas identiques.',
    strength: ['Très faible', 'Faible', 'Correct', 'Solide', 'Très solide'],
    strengthLabel: (level) => `Solidité du mot de passe : ${level}`,
    rules: {
      long: (n) => `Au moins ${n} caractères`,
      lettersAndDigits: 'Des lettres et au moins un chiffre',
      notCommon: 'Pas un mot de passe courant ou facile à deviner',
      notEmail: 'Ne contient pas ton e-mail',
    },
    weak: 'Choisis un mot de passe plus solide : suis la liste en dessous.',
    wait: (time) => `Trop d’essais sur cet appareil. Réessaie dans ${time}.`,
    busy: 'Un instant…',
    sentNeutral: (email) =>
      `Si ${email} peut être utilisé, un lien arrive. Touche-le pour confirmer : tu reviens ici avec ton compte ouvert. Déjà un compte ? Connecte-toi, ou utilise « Mot de passe oublié ? ».`,
    signIn: 'Connexion',
    signUp: 'Créer un compte',
    email: 'E-mail',
    password: 'Mot de passe',
    newPassword: 'Nouveau mot de passe',
    show: 'Afficher',
    hide: 'Masquer',
    passwordHint: 'Au moins 10 caractères, avec des lettres et un chiffre.',
    signInAction: 'Me connecter',
    signUpAction: 'Créer mon compte',
    forgot: 'Mot de passe oublié ?',
    forgotTitle: 'Nouveau mot de passe',
    forgotText:
      'Tape ton e-mail : on t’envoie un lien pour choisir un mot de passe. Aussi pour les comptes créés avant les mots de passe.',
    sendReset: 'Envoyer le lien',
    backToSignIn: 'Retour à la connexion',
    sentTitle: 'Regarde tes e-mails',
    confirmText: (email) =>
      `On a envoyé un lien à ${email}. Touche-le pour confirmer ton compte : tu reviens ici avec ton compte ouvert.`,
    resetText: (email) =>
      `On a envoyé un lien à ${email}. Touche-le pour choisir ton nouveau mot de passe.`,
    newPasswordTitle: 'Choisis un nouveau mot de passe',
    newPasswordText: 'Tu te connecteras avec à partir de maintenant.',
    save: 'Enregistrer et continuer',
    wrong: 'E-mail ou mot de passe incorrect.',
    unconfirmed: 'Confirme d’abord ton e-mail : touche le lien qu’on t’a envoyé.',
    exists: 'Cet e-mail a déjà un compte. Connecte-toi, ou utilise « Mot de passe oublié ? ».',
    failed: 'Ça n’a pas marché. Vérifie ta connexion et réessaie.',
    tooShort: 'Le mot de passe doit faire au moins 10 caractères.',
    badEmail: 'Vérifie l’adresse e-mail.',
  },
  onboarding: {
    step: (n, total) => `${n} sur ${total}`,
    back: 'Retour',
    start: 'Commencer',
    next: 'Suivant',
    finish: 'Terminer',
    skip: 'Passer',
    openToday: "Ouvrir Aujourd'hui",
    friend: 'toi',
    welcomeTitle: 'Bienvenue',
    welcomeText:
      'Quelques questions, deux minutes. Passe ce que tu veux : chaque réponse se change plus tard.',
    nameQ: 'Comment veux-tu qu’on t’appelle ?',
    namePlaceholder: 'Prénom ou surnom',
    aboutTitle: (name) => `À propos de toi, ${name}`,
    aboutText:
      'Sert aux mots qu’on utilise et à des conseils santé qui te correspondent. Jamais partagé.',
    gender: 'Genre',
    genders: {
      woman: 'Femme',
      man: 'Homme',
      nonBinary: 'Non-binaire',
      transWoman: 'Femme trans',
      transMan: 'Homme trans',
      describe: 'Je décris',
      notSaid: 'Je préfère ne pas dire',
    },
    describePlaceholder: 'Avec tes mots',
    pronouns: 'Pronoms',
    pronounOptions: {
      she: 'elle',
      he: 'il',
      they: 'iel',
      other: 'Autre',
      name: 'Juste mon prénom',
    },
    bodyTitle: 'Ton corps',
    cycleQ: 'As-tu un cycle menstruel ?',
    cycleOptions: {
      yes: 'Oui',
      irregular: 'Pas régulier',
      no: 'Non',
      notSaid: 'Je préfère ne pas dire',
    },
    usualLength: 'Durée habituelle',
    days: (n) => `${n} jours`,
    shorter: 'Plus court',
    longer: 'Plus long',
    lastPeriod: 'Début des dernières règles',
    datePlaceholder: 'JJ-MM-AAAA',
    badDate: 'Écris la date en JJ-MM-AAAA.',
    cycleNote: 'Réglé une fois. Feel apprend ta vraie durée à partir de ce que tu notes.',
    hormonesTitle: 'Hormones',
    hormonesQ: 'Traitement hormonal',
    optional: '(facultatif)',
    hormoneOptions: {
      no: 'Non',
      testosterone: 'Testostérone',
      oestrogen: 'Œstrogènes',
      notSaid: 'Je préfère ne pas dire',
    },
    adapt: {
      testosterone:
        'La testostérone peut alléger ou arrêter les règles. Le suivi du cycle devient facultatif, et les conseils d’énergie et de sport suivent tes propres notes.',
      oestrogen:
        'Avec des œstrogènes, Feel peut suivre ton humeur et ton énergie sur ton propre rythme, sans supposer de règles.',
      noCycle:
        'Pas de suivi du cycle. Les conseils d’énergie, de repas et de sport utiliseront ton sommeil, ton humeur et tes notes.',
      neutral:
        'Les mots restent neutres sauf si tu choisis autrement. Les conseils suivent ce que tu dis, pas un genre.',
      default:
        'Feel ne devine jamais à partir du genre. Le suivi du cycle, les mots et les conseils suivent tes réponses ici.',
    },
    daysTitle: 'Tes journées',
    usualWake: 'Réveil habituel',
    earlier: 'Plus tôt',
    later: 'Plus tard',
    workDays: 'Jours de travail ou d’études',
    dayNames: ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'],
    from: 'De',
    to: 'À',
    habitsTitle: 'Habitudes',
    habitsText: 'Facultatif. Les conseils ne parlent que de ce qui fait partie de ta vie.',
    coffeeQ: 'Bois-tu du café ?',
    coffeeOptions: { no: 'Non', some: 'Oui, 1 ou 2 par jour', more: 'Oui, plus' },
    alcoholQ: 'Alcool ?',
    alcoholOptions: { no: 'Non', some: 'Parfois', more: 'Souvent' },
    medsTitle: 'Médicaments et compléments',
    medsQ: 'En prends-tu tous les jours ?',
    yes: 'Oui',
    no: 'Non',
    medsNote: 'Ajoute, change ou retire-les quand tu veux dans Moi.',
    modulesTitle: 'Pour quoi Feel doit-il t’aider ?',
    modulesText: 'Les parties désactivées restent cachées. Ça se change dans Moi.',
    moduleNames: {
      sleep: 'Sommeil',
      food: 'Repas',
      cycle: 'Cycle',
      gym: 'Sport',
      mind: 'Esprit',
      meds: 'Médicaments',
      home: 'Maison',
      money: 'Argent',
    },
    mindTitle: 'Esprit doit-il s’adapter à quelque chose ?',
    mindText: 'Facultatif. Change les mots, les cartes et les outils dans Esprit. Jamais partagé.',
    mindOptions: {
      adhd: 'TDAH',
      autism: 'Autisme',
      bpd: 'TPL (borderline)',
      anxiety: 'Anxiété',
      depression: 'Dépression',
      addiction: 'Addiction',
    },
    lastTitle: 'Dernière chose',
    morning: 'Notification du matin',
    off: 'Non',
    lastText:
      'Les réponses santé restent sur ce téléphone. Tu pourras ajouter jusqu’à 2 personnes, et elles ne verront que ce que tu choisis.',
    doneTitle: (name) => `C’est prêt, ${name}`,
    summary: (parts, count, morning) =>
      `${count} parties activées : ${parts}. ${
        morning === null ? 'Pas de notification le matin.' : `À ${morning} demain matin.`
      }`,
  },
  profileCard: {
    title: 'À propos de toi',
    name: 'Prénom',
    redo: 'Refaire les premières questions',
    modulesTitle: 'Parties de Feel',
    modulesText: 'Les parties désactivées sont cachées d’Aujourd’hui et de la barre.',
    depth: { light: 'Léger', detailed: 'Détaillé' },
    depthHint: {
      food: 'Léger : as-tu mangé, as-tu bu. Détaillé : kcal, protéines et objectifs.',
      gym: 'Léger : jours de sport et « J’ai fait du sport aujourd’hui ». Détaillé : séances, exercices et poids.',
      money:
        'Léger : reste à dépenser et ce qui reste à payer. Détaillé : catégories et chaque paiement.',
    },
    todayTitle: 'Aujourd’hui sur le téléphone',
    todayText: 'Comment Aujourd’hui montre ta journée.',
    todayViews: { wheel: 'Roue', list: 'Liste' },
    todayViewHint: {
      wheel: 'Une partie par écran : glisse ou tourne la roue pour passer à la suivante.',
      list: 'Toutes les parties sur une page, l’une sous l’autre : fais défiler pour tout voir.',
    },
  },
  medsCard: {
    title: 'Médicaments',
    intro: 'À cocher dans Aujourd’hui. Gardés sur ce téléphone seulement.',
    empty: 'Pas encore de médicaments.',
    name: 'Nom',
    namePlaceholder: 'ex. Vitamine D',
    time: 'Heure',
    add: 'Ajouter',
    removed: (name) => `${name} retiré`,
    taken: (done, total) => `${done} sur ${total}`,
  },
  greetingWithName: (greeting, name) => `${greeting}, ${name}`,
  desk: {
    dayLine: (weekday, date) => `${weekday} · ${date}`,
    plan: (bed, wind, dip) => `Au lit à ${bed} · ralentir dès ${wind} · baisse d’énergie ~${dip}`,
    earlier: '5 minutes plus tôt',
    later: '5 minutes plus tard',
    moodNone: '—',
    moodSub: 'Choisis un visage dans Humeur',
    gymRest: 'Repos aujourd’hui',
    gymToday: 'Sport aujourd’hui',
    noData: 'Pas encore configuré',
    medsTitle: 'Médicaments',
    tapWhenTaken: 'toucher une fois pris',
    takenMark: '✓ pris',
    foodTitle: 'Repas du jour',
    moodTitle: 'Comment ça va ?',
    sleepTitle: 'Ce soir',
    windDown: 'Ralentir',
    homeTitle: 'Maison',
    cycleTitle: (day, phase) => `Cycle · jour ${day}, ${phase.toLowerCase()}`,
    noteLow: 'Journée lourde. On garde ça léger : une chose à la fois, et au lit un peu plus tôt.',
    noteDip: (time) =>
      `L’énergie baisse souvent vers ${time} : une petite marche ou un en-cas aide.`,
    noteBed: (time) => `Vise le lit vers ${time}. Écrans éteints une heure avant.`,
    noteMorning: 'Touche « Je suis debout » au réveil, et la journée s’organise autour.',
    perDayUntil: (amount, date) => `${amount} par jour jusqu’au ${date}`,
  },
  gym: {
    thisWeek: 'Cette semaine',
    month: 'Ce mois-ci',
    ofPlanned: (done, planned) => `${done} sur ${planned}`,
    days: 'Jours de sport',
    daysHint: 'Touche les jours où tu y vas d’habitude.',
    trainedToday: 'J’ai fait du sport aujourd’hui',
    trainedTodayDone: 'Sport fait aujourd’hui ✓ (toucher pour annuler)',
    gymDay: 'Jour de sport',
    restDay: 'Jour de repos',
    next: (day) => `Prochaine : ${day}`,
    noPlan: 'Pas encore de jours de sport',
    sessions: 'Séances',
    newSession: '+ Nouvelle séance',
    sessionName: 'Nom de la séance',
    newSessionName: 'Nouvelle séance',
    exercise: 'Exercice',
    newExercise: 'ex. Squat',
    addExercise: '+ Exercice',
    deleteSession: 'Supprimer cette séance',
    edit: 'Modifier',
    done: 'Terminé',
    setsReps: (sets, reps) => `${sets} × ${reps}`,
    less: 'Moins lourd',
    more: 'Plus lourd',
    noSessions: 'Ajoute une séance pour garder tes exercices et tes charges.',
    markDay: (day, done) => (done ? `${day} : sport fait` : `${day} : pas de sport`),
    sessionsLink: 'Séances et progrès',
    weekdays: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'],
  },
  body: {
    title: 'Corps',
    sections: { cycle: 'Cycle', sleep: 'Sommeil', gym: 'Sport' },
    sectionsLabel: 'Parties de Corps',
  },
  cycle: {
    day: (n) => `Jour ${n}`,
    phases: {
      period: 'Règles',
      follicular: 'Folliculaire',
      ovulation: 'Ovulation',
      luteal: 'Lutéale',
    },
    untilPeriod: (days) =>
      days === 0
        ? 'Règles prévues aujourd’hui'
        : days === 1
          ? 'Règles dans environ 1 jour'
          : `Règles dans environ ${days} jours`,
    late: 'Plus tard que d’habitude. Ça arrive : touche ci-dessous quand elles commencent.',
    started: 'Mes règles ont commencé aujourd’hui',
    startedToday: 'Commencées aujourd’hui ✓ (toucher pour annuler)',
    usual: (days) => `Durée habituelle ${days} jours.`,
    learned: (days) => `Apprise de tes cycles : ${days} jours.`,
    phaseTitle: (phase) => `Phase ${phase.toLowerCase()}`,
    mayFeel: 'Ce que tu peux ressentir',
    eat: 'Mange plus de',
    move: 'Bouge',
    advice: {
      period: {
        feel: 'de la fatigue, des crampes, l’envie de rester chez toi.',
        eat: 'fer (lentilles, épinards, viande rouge si tu en manges), repas chauds, eau.',
        move: 'marche douce, étirements, repos sans culpabilité.',
      },
      follicular: {
        feel: 'plus d’énergie et une humeur plus légère au fil des jours.',
        eat: 'protéines et produits frais pour suivre l’énergie.',
        move: 'un bon moment pour des séances plus dures et essayer des choses.',
      },
      ovulation: {
        feel: 'envie de voir du monde, beaucoup d’énergie ; parfois une petite douleur d’un côté.',
        eat: 'fibres et légumes de toutes les couleurs.',
        move: 'la force et les séances intenses passent mieux.',
      },
      luteal: {
        feel: 'moins d’énergie, plus de sensibilité, plus de faim vers la fin.',
        eat: 'glucides complexes, magnésium (noix, chocolat noir), repas réguliers.',
        move: 'garde les charges, repose-toi un peu plus entre les séries.',
      },
    },
    adviceNote: 'Chaque corps est différent : c’est un repère, pas une règle.',
    todayTitle: (date) => `Aujourd’hui, ${date}`,
    symptoms: {
      cramps: 'Crampes',
      headache: 'Mal de tête',
      tired: 'Fatigue',
      bloated: 'Ballonnements',
      lowMood: 'Moral bas',
      spotting: 'Saignements légers',
      acne: 'Acné',
      cravings: 'Envies',
    },
    pastTitle: 'Cycles passés',
    pastEmpty: 'Tes cycles s’affichent ici quand tu notes le début de tes règles.',
    setUpTitle: 'Configurer ton cycle',
    setUpText: 'Seulement si tu en as un. Deux réponses, et Feel montre où tu en es chaque jour.',
    save: 'Enregistrer',
    edit: 'Modifier',
    wheelLabel: (day, phase, until) => `Jour ${day} du cycle, phase ${phase}. ${until}.`,
  },
  sleep: {
    title: 'Ce soir',
    bedBy: 'Au lit à',
    windDown: 'Ralentir',
    wake: 'Debout à',
    fromToday: 'Calculé depuis ton lever aujourd’hui.',
    fromUsual:
      'Calculé depuis ton réveil habituel. Touche « Je suis debout » dans Aujourd’hui pour l’heure réelle.',
    comingSoon: 'Les notes de nuit et Apple Health arrivent ensuite.',
    upTomorrow: 'Debout demain',
    forWork: (work, wake) =>
      `Travail à ${work} demain, donc debout à ${wake} pour te préparer au calme.`,
    usualWake: (hours) => `Depuis ton réveil habituel et ${hours} de sommeil.`,
    need: 'Sommeil dont tu as besoin',
    hours: (m) => `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}`,
    lessSleep: 'Une demi-heure de sommeil en moins',
    moreSleep: 'Une demi-heure de sommeil en plus',
    automaticSoon: 'Avec l’app iPhone, Feel lira tes nuits depuis le téléphone, sans rien taper.',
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
