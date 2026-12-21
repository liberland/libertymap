import { createContext, useContext } from 'react'
import type { Group, MetricId } from './metrics'

export const LANGS = ['en', 'cs', 'sr', 'hr', 'zh'] as const
export type Lang = (typeof LANGS)[number]
/** BCP 47 tags for Intl (country names, dates, numbers). Serbian is written in Latin script here. */
export const LOCALE: Record<Lang, string> = { en: 'en-GB', cs: 'cs-CZ', sr: 'sr-Latn-RS', hr: 'hr-HR', zh: 'zh-Hans-CN' }
export const LANG_LABEL: Record<Lang, string> = { en: 'EN', cs: 'CS', sr: 'SR', hr: 'HR', zh: '中文' }
export const LANG_NAME: Record<Lang, string> = { en: 'English', cs: 'Čeština', sr: 'Srpski', hr: 'Hrvatski', zh: '中文' }

type Metric = { label: string; hint: string }
export type Dict = {
  skip: string
  prototype: string
  languages: string
  countdownLabel: string
  davosDates: string
  days: string; hours: string; minutes: string; seconds: string
  heroKicker: string
  heroTitle: string
  heroLead: string
  tfd: string
  /** Legend, earliest (most freedom) first. */
  months: [string, string, string, string, string]
  noData: string
  weakLaw: string
  weakLawNote: string
  rankingNote: string
  globeHint: string
  globeAria: string
  liberland: string
  search: string
  searchPlaceholder: string
  searchNone: string
  earliest: string
  latest: string
  tfdSentence: (days: number) => string
  rankOf: (rank: number, of: number) => string
  estimate: string
  groups: Record<Group, string>
  metrics: Record<Exclude<MetricId, 'exp'>, Metric>
  /** Tile ratings, poor (0) to excellent (4). */
  levels: [string, string, string, string, string]
  source: string
  year: string
  openSource: string
  licence: string
  back: string
  ideaKicker: string
  ideaTitle: string
  steps: [string, string][]
  videoAlt: string
  davosKicker: string
  davosTitle: string
  davosText: string
  aboutData: string
  aboutText: (date: string) => string
  method: string
  disclaimer: string
  visitors: (n: string) => string
  consentText: string
  consentAccept: string
  consentDecline: string
  privacySettings: string
}

const en: Dict = {
  skip: 'Skip to the map',
  prototype: 'Prototype',
  languages: 'Language',
  countdownLabel: 'Davos in',
  davosDates: 'World Economic Forum · 18–22 January 2027',
  days: 'days', hours: 'h', minutes: 'min', seconds: 's',
  heroKicker: 'Prototype · Free Republic of Liberland',
  heroTitle: 'How long do you work for the state?',
  heroLead: 'Tax Freedom Day for the whole world. The earlier in the year, the freer the country. Turn the globe and click a country.',
  tfd: 'Tax Freedom Day',
  months: ['Before April', 'April', 'May', 'June', 'July or later'],
  noData: 'No data',
  weakLaw: 'Hatched: weak rule of law',
  weakLawNote: 'An early Tax Freedom Day in a hatched country is not freedom: the state spends little because it collects little and cannot enforce the law.',
  rankingNote: 'Only countries with working rule of law (score 60+ of 100).',
  globeHint: 'Drag to turn the globe',
  globeAria: 'Globe coloured by Tax Freedom Day. Use the country search or the ranking for keyboard access.',
  liberland: 'Liberland',
  search: 'Find a country',
  searchPlaceholder: 'Type a country name',
  searchNone: 'No country found',
  earliest: 'Earliest Tax Freedom Day',
  latest: 'Latest',
  tfdSentence: (n) => `Until this day, on average everything the country produces goes to the state: ${n} days of the year.`,
  rankOf: (r, of) => `${r}. of ${of}`,
  estimate: 'IMF estimate',
  groups: { money: 'Money', rules: 'Rules', safety: 'Safety' },
  metrics: {
    rev: { label: 'Taxes and contributions', hint: '% of GDP the state collects' },
    debt: { label: 'Public debt', hint: '% of GDP · future taxes' },
    inf: { label: 'Inflation', hint: 'price growth per year' },
    gdp: { label: 'Wealth per person', hint: 'GDP per capita, purchasing-power parity' },
    rl: { label: 'Rule of law', hint: 'courts, contracts, property · 0–100' },
    cc: { label: 'Clean government', hint: 'control of corruption · 0–100' },
    rq: { label: 'Business-friendly rules', hint: 'regulatory quality · 0–100' },
    va: { label: 'Free speech and elections', hint: 'voice and accountability · 0–100' },
    hom: { label: 'Homicides', hint: 'per 100,000 people a year' },
  },
  levels: ['poor', 'weak', 'average', 'good', 'excellent'],
  source: 'Source',
  year: 'Year',
  openSource: 'Open the exact value',
  licence: 'Licence',
  back: 'Back to the ranking',
  ideaKicker: 'The idea in practice',
  ideaTitle: 'One date says more than a table.',
  steps: [
    ['Turn the globe', 'Every country is coloured by its Tax Freedom Day: bright yellow early in the year, dark red late.'],
    ['Click a country', 'You see the date, how many days a year go to the state, and the world rank.'],
    ['Choose where to live', 'Nine more numbers on taxes, debt, inflation, wealth, rule of law and safety. Each one opens its source.'],
  ],
  videoAlt: 'LibertyMap intro video',
  davosKicker: 'Davos 2027',
  davosTitle: 'First shown in Davos.',
  davosText: 'LibertyMap is a working prototype, not a finished product. It will be presented during the World Economic Forum, 18–22 January 2027.',
  aboutData: 'About the data',
  aboutText: (d) => `Archive snapshot of ${d}. Sources: IMF Fiscal Monitor and World Economic Outlook (October 2026), World Bank Worldwide Governance Indicators (2025 edition) and World Development Indicators. Annual data, not real-time. A missing value is shown as missing, never as zero.`,
  method: 'Tax Freedom Day = general government expenditure as a share of GDP × 365, computed by LibertyMap the same way for every country. Spending is used rather than taxes alone, because deficits are future taxes. The latest IMF year may be a staff estimate.',
  disclaimer: 'Independent prototype. Institutions are named only as data sources. Borders on the map imply no position on the status of any territory.',
  visitors: (n) => `${n} visitors so far`,
  consentText: 'May we use Google Analytics to see how people find LibertyMap? It sets cookies. A cookieless visit counter runs either way and stores nothing about you.',
  consentAccept: 'Accept',
  consentDecline: 'Decline',
  privacySettings: 'Analytics settings',
}

const cs: Dict = {
  skip: 'Přejít na mapu',
  prototype: 'Prototyp',
  languages: 'Jazyk',
  countdownLabel: 'Do Davosu zbývá',
  davosDates: 'Světové ekonomické fórum · 18.–22. ledna 2027',
  days: 'dní', hours: 'h', minutes: 'min', seconds: 's',
  heroKicker: 'Prototyp · Svobodná republika Liberland',
  heroTitle: 'Jak dlouho v roce pracujete pro stát?',
  heroLead: 'Den daňové svobody pro celý svět. Čím dřív v roce, tím svobodnější země. Otočte zeměkoulí a klikněte na zemi.',
  tfd: 'Den daňové svobody',
  months: ['Před dubnem', 'Duben', 'Květen', 'Červen', 'Červenec a později'],
  noData: 'Bez dat',
  weakLaw: 'Šrafováno: slabý právní stát',
  weakLawNote: 'Brzký Den daňové svobody v šrafované zemi neznamená svobodu: stát tam málo utrácí, protože málo vybere a nedokáže vymáhat právo.',
  rankingNote: 'Jen země s fungujícím právním státem (skóre 60+ ze 100).',
  globeHint: 'Zeměkoulí otočíte tažením',
  globeAria: 'Zeměkoule obarvená podle Dne daňové svobody. Z klávesnice použijte vyhledávání země nebo pořadí.',
  liberland: 'Liberland',
  search: 'Najít zemi',
  searchPlaceholder: 'Napište název země',
  searchNone: 'Žádná země nenalezena',
  earliest: 'Nejdřívější Den daňové svobody',
  latest: 'Nejpozdější',
  tfdSentence: (n) => `Do tohoto dne jde v průměru vše, co země vyrobí, na stát: ${n} dní v roce.`,
  rankOf: (r, of) => `${r}. z ${of}`,
  estimate: 'odhad MMF',
  groups: { money: 'Peníze', rules: 'Pravidla', safety: 'Bezpečnost' },
  metrics: {
    rev: { label: 'Daně a odvody', hint: '% HDP, které stát vybere' },
    debt: { label: 'Státní dluh', hint: '% HDP · budoucí daně' },
    inf: { label: 'Inflace', hint: 'růst cen za rok' },
    gdp: { label: 'Bohatství na osobu', hint: 'HDP na obyvatele v paritě kupní síly' },
    rl: { label: 'Právní stát', hint: 'soudy, smlouvy, vlastnictví · 0–100' },
    cc: { label: 'Čistá správa', hint: 'kontrola korupce · 0–100' },
    rq: { label: 'Pravidla pro podnikání', hint: 'kvalita regulace · 0–100' },
    va: { label: 'Svoboda slova a voleb', hint: 'hlas a odpovědnost · 0–100' },
    hom: { label: 'Vraždy', hint: 'na 100 000 obyvatel ročně' },
  },
  levels: ['slabé', 'podprůměrné', 'průměrné', 'dobré', 'výborné'],
  source: 'Zdroj',
  year: 'Rok',
  openSource: 'Otevřít přesnou hodnotu',
  licence: 'Licence',
  back: 'Zpět na pořadí',
  ideaKicker: 'Myšlenka v praxi',
  ideaTitle: 'Jedno datum řekne víc než tabulka.',
  steps: [
    ['Otočte zeměkoulí', 'Každá země má barvu podle Dne daňové svobody: světle žlutá brzy v roce, tmavě červená pozdě.'],
    ['Klikněte na zemi', 'Uvidíte datum, kolik dní v roce jde na stát, a pořadí ve světě.'],
    ['Vyberte si domov', 'Dalších devět čísel: daně, dluh, inflace, bohatství, právní stát a bezpečnost. Každé otevře svůj zdroj.'],
  ],
  videoAlt: 'Úvodní video LibertyMap',
  davosKicker: 'Davos 2027',
  davosTitle: 'Poprvé ukážeme v Davosu.',
  davosText: 'LibertyMap je funkční prototyp, ne hotový produkt. Představíme ho během Světového ekonomického fóra, 18.–22. ledna 2027.',
  aboutData: 'O datech',
  aboutText: (d) => `Snímek archivu ze dne ${d}. Zdroje: MMF Fiscal Monitor a World Economic Outlook (říjen 2026), Světová banka Worldwide Governance Indicators (vydání 2025) a World Development Indicators. Roční data, ne v reálném čase. Chybějící hodnota je uvedena jako chybějící, nikdy jako nula.`,
  method: 'Den daňové svobody = výdaje veřejných rozpočtů jako podíl HDP × 365, spočítané LibertyMap pro každou zemi stejně. Počítá se z výdajů, ne jen z daní, protože schodky jsou budoucí daně. Poslední rok MMF může být odhad.',
  disclaimer: 'Nezávislý prototyp. Instituce jsou uvedeny jen jako zdroje dat. Hranice na mapě nevyjadřují postoj k postavení žádného území.',
  visitors: (n) => `Dosud ${n} návštěvníků`,
  consentText: 'Smíme použít Google Analytics, abychom viděli, jak lidé LibertyMap nacházejí? Ukládá cookies. Počítadlo návštěv bez cookies běží v každém případě a nic o vás neukládá.',
  consentAccept: 'Povolit',
  consentDecline: 'Odmítnout',
  privacySettings: 'Nastavení analytiky',
}

const sr: Dict = {
  skip: 'Pređi na mapu',
  prototype: 'Prototip',
  languages: 'Jezik',
  countdownLabel: 'Do Davosa je ostalo',
  davosDates: 'Svetski ekonomski forum · 18–22. januar 2027.',
  days: 'dana', hours: 'h', minutes: 'min', seconds: 's',
  heroKicker: 'Prototip · Slobodna Republika Liberland',
  heroTitle: 'Koliko dugo u godini radite za državu?',
  heroLead: 'Dan poreske slobode za ceo svet. Što ranije u godini, to je zemlja slobodnija. Okrenite globus i kliknite na zemlju.',
  tfd: 'Dan poreske slobode',
  months: ['Pre aprila', 'April', 'Maj', 'Jun', 'Jul ili kasnije'],
  noData: 'Nema podataka',
  weakLaw: 'Šrafirano: slaba vladavina prava',
  weakLawNote: 'Rani Dan poreske slobode u šrafiranoj zemlji nije sloboda: država malo troši jer malo prikupi i ne može da sprovodi zakon.',
  rankingNote: 'Samo zemlje sa funkcionalnom vladavinom prava (ocena 60+ od 100).',
  globeHint: 'Prevucite da okrenete globus',
  globeAria: 'Globus obojen prema Danu poreske slobode. Sa tastature koristite pretragu zemalja ili poredak.',
  liberland: 'Liberland',
  search: 'Pronađi zemlju',
  searchPlaceholder: 'Upišite naziv zemlje',
  searchNone: 'Nijedna zemlja nije pronađena',
  earliest: 'Najraniji Dan poreske slobode',
  latest: 'Najkasniji',
  tfdSentence: (n) => `Do ovog dana sve što zemlja proizvede u proseku ide državi: ${n} dana u godini.`,
  rankOf: (r, of) => `${r}. od ${of}`,
  estimate: 'procena MMF-a',
  groups: { money: 'Novac', rules: 'Pravila', safety: 'Bezbednost' },
  metrics: {
    rev: { label: 'Porezi i doprinosi', hint: '% BDP-a koji država prikupi' },
    debt: { label: 'Javni dug', hint: '% BDP-a · budući porezi' },
    inf: { label: 'Inflacija', hint: 'rast cena godišnje' },
    gdp: { label: 'Bogatstvo po osobi', hint: 'BDP po stanovniku po paritetu kupovne moći' },
    rl: { label: 'Vladavina prava', hint: 'sudovi, ugovori, imovina · 0–100' },
    cc: { label: 'Čista uprava', hint: 'kontrola korupcije · 0–100' },
    rq: { label: 'Pravila za poslovanje', hint: 'kvalitet regulative · 0–100' },
    va: { label: 'Sloboda govora i izbora', hint: 'glas i odgovornost · 0–100' },
    hom: { label: 'Ubistva', hint: 'na 100.000 stanovnika godišnje' },
  },
  levels: ['slabo', 'ispod proseka', 'prosečno', 'dobro', 'odlično'],
  source: 'Izvor',
  year: 'Godina',
  openSource: 'Otvori tačnu vrednost',
  licence: 'Licenca',
  back: 'Nazad na poredak',
  ideaKicker: 'Ideja u praksi',
  ideaTitle: 'Jedan datum govori više od tabele.',
  steps: [
    ['Okrenite globus', 'Svaka zemlja je obojena prema Danu poreske slobode: svetložuta rano u godini, tamnocrvena kasno.'],
    ['Kliknite na zemlju', 'Videćete datum, koliko dana u godini ide državi i mesto na svetskoj listi.'],
    ['Izaberite gde ćete živeti', 'Još devet brojeva: porezi, dug, inflacija, bogatstvo, vladavina prava i bezbednost. Svaki otvara svoj izvor.'],
  ],
  videoAlt: 'Uvodni video LibertyMap',
  davosKicker: 'Davos 2027',
  davosTitle: 'Prvi put u Davosu.',
  davosText: 'LibertyMap je funkcionalni prototip, a ne gotov proizvod. Predstavićemo ga tokom Svetskog ekonomskog foruma, 18–22. januara 2027.',
  aboutData: 'O podacima',
  aboutText: (d) => `Snimak arhive od ${d}. Izvori: MMF Fiscal Monitor i World Economic Outlook (oktobar 2026), Svetska banka Worldwide Governance Indicators (izdanje 2025) i World Development Indicators. Godišnji podaci, ne u realnom vremenu. Vrednost koja nedostaje prikazana je kao nedostajuća, nikada kao nula.`,
  method: 'Dan poreske slobode = javni rashodi kao udeo u BDP-u × 365, koje LibertyMap izračunava na isti način za svaku zemlju. Koriste se rashodi, a ne samo porezi, jer su deficiti budući porezi. Poslednja godina MMF-a može biti procena.',
  disclaimer: 'Nezavisni prototip. Institucije se navode samo kao izvori podataka. Granice na mapi ne izražavaju stav o statusu bilo koje teritorije.',
  visitors: (n) => `Do sada ${n} posetilaca`,
  consentText: 'Da li smemo da koristimo Google Analytics da vidimo kako ljudi pronalaze LibertyMap? Postavlja kolačiće. Brojač poseta bez kolačića radi u svakom slučaju i ne čuva ništa o vama.',
  consentAccept: 'Prihvati',
  consentDecline: 'Odbij',
  privacySettings: 'Podešavanja analitike',
}

const hr: Dict = {
  skip: 'Prijeđi na kartu',
  prototype: 'Prototip',
  languages: 'Jezik',
  countdownLabel: 'Do Davosa je ostalo',
  davosDates: 'Svjetski gospodarski forum · 18. – 22. siječnja 2027.',
  days: 'dana', hours: 'h', minutes: 'min', seconds: 's',
  heroKicker: 'Prototip · Slobodna Republika Liberland',
  heroTitle: 'Koliko dugo u godini radite za državu?',
  heroLead: 'Dan porezne slobode za cijeli svijet. Što ranije u godini, to je zemlja slobodnija. Okrenite globus i kliknite na zemlju.',
  tfd: 'Dan porezne slobode',
  months: ['Prije travnja', 'Travanj', 'Svibanj', 'Lipanj', 'Srpanj ili kasnije'],
  noData: 'Nema podataka',
  weakLaw: 'Šrafirano: slaba vladavina prava',
  weakLawNote: 'Rani Dan porezne slobode u šrafiranoj zemlji nije sloboda: država malo troši jer malo prikupi i ne može provoditi zakon.',
  rankingNote: 'Samo zemlje s funkcionalnom vladavinom prava (ocjena 60+ od 100).',
  globeHint: 'Povucite za okretanje globusa',
  globeAria: 'Globus obojen prema Danu porezne slobode. S tipkovnice koristite pretraživanje zemalja ili poredak.',
  liberland: 'Liberland',
  search: 'Pronađi zemlju',
  searchPlaceholder: 'Upišite naziv zemlje',
  searchNone: 'Nije pronađena nijedna zemlja',
  earliest: 'Najraniji Dan porezne slobode',
  latest: 'Najkasniji',
  tfdSentence: (n) => `Do ovog dana sve što zemlja proizvede u prosjeku odlazi državi: ${n} dana u godini.`,
  rankOf: (r, of) => `${r}. od ${of}`,
  estimate: 'procjena MMF-a',
  groups: { money: 'Novac', rules: 'Pravila', safety: 'Sigurnost' },
  metrics: {
    rev: { label: 'Porezi i doprinosi', hint: '% BDP-a koji država prikupi' },
    debt: { label: 'Javni dug', hint: '% BDP-a · budući porezi' },
    inf: { label: 'Inflacija', hint: 'rast cijena godišnje' },
    gdp: { label: 'Bogatstvo po osobi', hint: 'BDP po stanovniku prema paritetu kupovne moći' },
    rl: { label: 'Vladavina prava', hint: 'sudovi, ugovori, vlasništvo · 0–100' },
    cc: { label: 'Čista uprava', hint: 'kontrola korupcije · 0–100' },
    rq: { label: 'Pravila za poslovanje', hint: 'kvaliteta regulative · 0–100' },
    va: { label: 'Sloboda govora i izbora', hint: 'glas i odgovornost · 0–100' },
    hom: { label: 'Ubojstva', hint: 'na 100.000 stanovnika godišnje' },
  },
  levels: ['slabo', 'ispodprosječno', 'prosječno', 'dobro', 'izvrsno'],
  source: 'Izvor',
  year: 'Godina',
  openSource: 'Otvori točnu vrijednost',
  licence: 'Licencija',
  back: 'Natrag na poredak',
  ideaKicker: 'Ideja u praksi',
  ideaTitle: 'Jedan datum govori više od tablice.',
  steps: [
    ['Okrenite globus', 'Svaka je zemlja obojena prema Danu porezne slobode: svijetložuta rano u godini, tamnocrvena kasno.'],
    ['Kliknite na zemlju', 'Vidjet ćete datum, koliko dana u godini ide državi i mjesto na svjetskoj ljestvici.'],
    ['Odaberite gdje živjeti', 'Još devet brojeva: porezi, dug, inflacija, bogatstvo, vladavina prava i sigurnost. Svaki otvara svoj izvor.'],
  ],
  videoAlt: 'Uvodni video LibertyMap',
  davosKicker: 'Davos 2027',
  davosTitle: 'Prvi put u Davosu.',
  davosText: 'LibertyMap je funkcionalni prototip, a ne gotov proizvod. Predstavit ćemo ga tijekom Svjetskog gospodarskog foruma, 18. – 22. siječnja 2027.',
  aboutData: 'O podacima',
  aboutText: (d) => `Snimka arhive od ${d}. Izvori: MMF Fiscal Monitor i World Economic Outlook (listopad 2026.), Svjetska banka Worldwide Governance Indicators (izdanje 2025.) i World Development Indicators. Godišnji podaci, ne u stvarnom vremenu. Vrijednost koja nedostaje prikazana je kao nedostajuća, nikada kao nula.`,
  method: 'Dan porezne slobode = javni rashodi kao udio u BDP-u × 365, koje LibertyMap izračunava na isti način za svaku zemlju. Koriste se rashodi, a ne samo porezi, jer su deficiti budući porezi. Posljednja godina MMF-a može biti procjena.',
  disclaimer: 'Neovisni prototip. Institucije su navedene samo kao izvori podataka. Granice na karti ne izražavaju stav o statusu bilo kojeg područja.',
  visitors: (n) => `Do sada ${n} posjetitelja`,
  consentText: 'Smijemo li koristiti Google Analytics da vidimo kako ljudi pronalaze LibertyMap? Postavlja kolačiće. Brojač posjeta bez kolačića radi u svakom slučaju i ne sprema ništa o vama.',
  consentAccept: 'Prihvati',
  consentDecline: 'Odbij',
  privacySettings: 'Postavke analitike',
}

const zh: Dict = {
  skip: '跳到地图',
  prototype: '原型',
  languages: '语言',
  countdownLabel: '距达沃斯还有',
  davosDates: '世界经济论坛 · 2027年1月18日至22日',
  days: '天', hours: '小时', minutes: '分', seconds: '秒',
  heroKicker: '原型 · 利伯兰自由共和国',
  heroTitle: '一年中你要为国家工作多久？',
  heroLead: '全球每个国家的“税收自由日”。越早到来，国家越自由。转动地球，点击一个国家。',
  tfd: '税收自由日',
  months: ['4月之前', '4月', '5月', '6月', '7月及以后'],
  noData: '无数据',
  weakLaw: '斜线：法治薄弱',
  weakLawNote: '斜线国家的税收自由日早并不代表自由：政府支出少，是因为收入少且无力执法。',
  rankingNote: '仅包括法治健全的国家（得分 60 以上，满分 100）。',
  globeHint: '拖动即可转动地球',
  globeAria: '按税收自由日着色的地球。使用键盘时，请用国家搜索或排名列表。',
  liberland: '利伯兰',
  search: '查找国家',
  searchPlaceholder: '输入国家名称',
  searchNone: '未找到国家',
  earliest: '税收自由日最早',
  latest: '最晚',
  tfdSentence: (n) => `在这一天之前，国家的平均产出全部归于政府：一年中的 ${n} 天。`,
  rankOf: (r, of) => `第 ${r} 名，共 ${of} 个`,
  estimate: 'IMF 估计值',
  groups: { money: '金钱', rules: '规则', safety: '安全' },
  metrics: {
    rev: { label: '税收与社保缴费', hint: '政府收入占 GDP 的百分比' },
    debt: { label: '公共债务', hint: '占 GDP 的百分比 · 未来的税' },
    inf: { label: '通货膨胀', hint: '每年物价涨幅' },
    gdp: { label: '人均财富', hint: '按购买力平价计算的人均 GDP' },
    rl: { label: '法治', hint: '法院、合同、产权 · 0–100' },
    cc: { label: '政府廉洁', hint: '腐败控制 · 0–100' },
    rq: { label: '营商规则', hint: '监管质量 · 0–100' },
    va: { label: '言论与选举自由', hint: '话语权与问责 · 0–100' },
    hom: { label: '凶杀率', hint: '每年每十万人' },
  },
  levels: ['弱', '偏弱', '中等', '良好', '优秀'],
  source: '来源',
  year: '年份',
  openSource: '打开原始数值',
  licence: '许可',
  back: '返回排名',
  ideaKicker: '实际应用',
  ideaTitle: '一个日期胜过一张表格。',
  steps: [
    ['转动地球', '每个国家按税收自由日着色：越早越亮黄，越晚越深红。'],
    ['点击国家', '查看日期、一年中有多少天为政府工作，以及全球排名。'],
    ['选择居住地', '另外九项数据：税收、债务、通胀、财富、法治与安全。每项都可打开来源。'],
  ],
  videoAlt: 'LibertyMap 介绍视频',
  davosKicker: '达沃斯 2027',
  davosTitle: '首次亮相达沃斯。',
  davosText: 'LibertyMap 是一个可运行的原型，而非成品。我们将在2027年1月18日至22日世界经济论坛期间展示它。',
  aboutData: '关于数据',
  aboutText: (d) => `存档快照日期：${d}。来源：国际货币基金组织《财政监测报告》和《世界经济展望》（2026年10月）、世界银行全球治理指标（2025年版）及世界发展指标。年度数据，非实时。缺失值显示为缺失，绝不显示为零。`,
  method: '税收自由日 = 广义政府支出占 GDP 的比例 × 365，由 LibertyMap 对每个国家用同一方法计算。之所以用支出而不只用税收，是因为赤字就是未来的税。IMF 最新年份可能是估计值。',
  disclaimer: '独立原型。所列机构仅作为数据来源。地图边界不代表对任何领土地位的立场。',
  visitors: (n) => `迄今 ${n} 位访客`,
  consentText: '我们可以使用 Google Analytics 了解用户如何找到 LibertyMap 吗？它会设置 Cookie。无论如何，都会运行一个不使用 Cookie 的访问计数器，不保存任何关于您的信息。',
  consentAccept: '接受',
  consentDecline: '拒绝',
  privacySettings: '分析设置',
}

export const dictionaries: Record<Lang, Dict> = { en, cs, sr, hr, zh }

type Ctx = { t: Dict; lang: Lang; setLang: (l: Lang) => void }
export const I18n = createContext<Ctx>({ t: en, lang: 'en', setLang: () => {} })
export const useI18n = () => useContext(I18n)

export const fmtNumber = (v: number, lang: Lang, digits = 1) =>
  new Intl.NumberFormat(LOCALE[lang], { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v)

export const fmtDayMonth = (d: Date, lang: Lang) => new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(d)
export const fmtDate = (iso: string, lang: Lang) => new Intl.DateTimeFormat(LOCALE[lang], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(iso))

const nameCache = new Map<string, Intl.DisplayNames>()
/** Country name in the UI language, from ISO 3166-1 alpha-2; falls back to the map's English name. */
export function countryNameIn(lang: Lang, iso2: string | undefined, fallback: string): string {
  if (!iso2) return fallback
  let dn = nameCache.get(lang)
  if (!dn) { dn = new Intl.DisplayNames([LOCALE[lang]], { type: 'region' }); nameCache.set(lang, dn) }
  try { return dn.of(iso2) ?? fallback } catch { return fallback }
}
