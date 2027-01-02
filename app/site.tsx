"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

const copy = {
  en: {
    navHome:"Home", navCtzs:"cTZS", navWallet:"Wallet", navConvert:"Convert", navRequest:"Request", testWord:"test", testAvax:"test AVAX for gas", amountCtzs:"Amount in cTZS", viewExplorer:"View on explorer",
    launch:"Open test wallet", balance:"Balance", working:"Working…", convertAction:"Convert", language:"Language", light:"Light mode", dark:"Dark mode",
    footerLine:"Building better ways to move value from Tanzania to the world.",
    testnet:"Avalanche Fuji testnet · Test tokens have no monetary value",
    heroEyebrow:"TANZANIA-BUILT · AVALANCHE-POWERED",
    heroTitle:"Money should move as freely as ideas.",
    heroBody:"We are building blockchain payment infrastructure designed to connect everyday payments in Tanzania with the global digital economy.",
    explore:"Explore the cTZS test token", buildStatus:"A financial network in progress",
    sectionSolutions:"Infrastructure for a more connected economy",
    sectionSolutionsBody:"A connected set of products for people, businesses and developers.",
    localTitle:"Local payments",localBody:"A simpler path to digital payments for people and merchants in Tanzania.",
    crossTitle:"Cross-border value",crossBody:"Explore how blockchain rails can make moving value across borders more accessible.",
    developerTitle:"Developer infrastructure",developerBody:"Payment APIs and merchant tools designed for products that need reliable settlement.",
    sectionHow:"Try the current testnet experience", step1:"Connect a wallet",step1Body:"Use email, Google or an external wallet through Reown.",
    step2:"Get test assets",step2Body:"Use Avalanche Fuji test AVAX and test USDC. Never send real funds.",
    step3:"Explore cTZS",step3Body:"Convert, send and receive test tokens on the Fuji network.",
    disclaimer:"Important: cTZS is currently a test token. It is not backed by TZS, has no monetary value and cannot be redeemed.",
    ctzsEyebrow:"DIGITAL TZS · TESTNET EXPERIMENT",
    ctzsTitle:"Exploring a digital Tanzanian shilling.",
    ctzsIntro:"cTZS is CROP's test token on Avalanche Fuji. It lets us test token transfers, conversion flows and wallet experiences before any real-world issuance is considered.",
    ctzsStatus:"TESTNET ONLY", tokenOverview:"Token overview", tokenOverviewBody:"A programmable token prototype used to test the technical foundations of a future TZS-denominated digital asset. It is not a live stablecoin.",
    tokenNetwork:"Network",tokenNetworkValue:"Avalanche Fuji",tokenStandard:"Token standard",tokenStandardValue:"ERC-20",tokenDecimals:"Decimals",tokenDecimalsValue:"6",tokenValue:"Current value",tokenValueValue:"No monetary value",
    howTitle:"How the test flow works",howBody:"The current prototype is designed to exercise a simple USDC-to-cTZS flow on Avalanche Fuji.",
    flow1:"Connect your wallet",flow1Body:"Connect through the wallet experience. You remain responsible for your wallet and approvals.",
    flow2:"Use test USDC",flow2Body:"Get test USDC from the official testnet faucet where supported. Test assets are not redeemable.",
    flow3:"Convert to cTZS",flow3Body:"The test conversion contract applies a configurable test rate and available pool balance.",
    flow4:"Send or receive",flow4Body:"Transfer test cTZS to another Fuji address or create a payment request link.",
    technicalTitle:"Technical design",technicalBody:"The current build uses Avalanche Fuji to test the token and payment experience. The token contract and conversion contract are separate components.",
    techChain:"Blockchain",techChainValue:"Avalanche C-Chain (Fuji)",techAsset:"Asset",techAssetValue:"Test cTZS and test USDC",techWallet:"Wallet access",techWalletValue:"Reown AppKit",techExplorer:"Network explorer",
    safetyTitle:"Transparency and safety",safetyBody:"This prototype is experimental. Do not treat cTZS as cash, a deposit, an investment or a claim on Tanzanian shillings.",
    safety1:"No TZS reserves are held for this test token.",safety2:"No real mobile-money or bank payout is available.",safety3:"Testnet contracts may change and have not been independently audited.",safety4:"Never share your seed phrase or private key with anyone.",
    roadmapTitle:"What comes next",roadmapBody:"The roadmap separates technical testing from the work required to issue a real backed asset.",
    road1:"Testnet foundation",road1Body:"Token, wallet, conversion and transaction flows on Fuji.",road2:"Developer and merchant tools",road2Body:"API design, payment intents, webhooks and checkout prototypes.",road3:"Real-world readiness",road3Body:"Issuer structure, TZS reserves, legal review, partners, redemption and independent assurance.",
    faqTitle:"Frequently asked questions",faq1:"Is cTZS a real Tanzanian shilling stablecoin?",faq1Body:"No. It is currently a test token on Avalanche Fuji and is not backed by or redeemable for TZS.",
    faq2:"Can I buy cTZS or withdraw it to M-Pesa?",faq2Body:"No. Real-money purchases, mobile-money payouts and redemption are not available.",
    faq3:"Why use Avalanche Fuji?",faq3Body:"Fuji is a test network that lets the team validate contracts and user flows without using real funds.",
    faq4:"Can developers integrate cTZS today?",faq4Body:"The public developer API is not available yet. API and merchant gateway tooling are planned.",
    ctaTitle:"Explore the current prototype",ctaBody:"Try the wallet and conversion experience using test assets only.",
    openWallet:"Open wallet",tryConvert:"Try conversion",docs:"API documentation (coming soon)",
    walletTitle:"Your test wallet",walletIntro:"Connect a wallet to manage test cTZS and USDC on Avalanche Fuji.",
    connect:"Connect wallet",send:"Send",receive:"Receive",recipient:"Recipient address",amount:"Amount",sendToken:"Send token",
    copyAddress:"Copy address",copied:"Copied",network:"Network",switchNetwork:"Switch to Avalanche Fuji",onlyTest:"Only send Avalanche Fuji test tokens to this address.",
    noBalance:"Balance unavailable",notSet:"Token not configured",invalidAddress:"Enter a valid wallet address.",tooMuch:"Amount exceeds your balance.",sending:"Sending…",sent:"Sent",waiting:"Waiting for confirmation",failed:"Transaction failed",
    account:"Account",settings:"Settings",disconnect:"Disconnect wallet",topup:"Top up",withdraw:"Withdraw",market:"Market",notAvailable:"This feature is not available in the testnet prototype.",
    convertTitle:"Convert test assets",youPay:"You pay",youReceive:"You receive",testRate:"Illustrative test rate",notMarket:"This is a test rate, not a market price.",notEnough:"Not enough balance.",poolLow:"The test pool does not hold enough tokens.",notConfigured:"Conversion is not configured yet.",approve:"Step 1 of 2: approve in your wallet",confirm:"Step 2 of 2: confirm the conversion",converting:"Converting…",done:"Conversion complete",
    requestTitle:"Create a payment request",yourAddress:"Your wallet address",createLink:"Create payment link",copyLink:"Copy link",linkReady:"Payment link created.",testOnly:"Fuji testnet only. Test cTZS has no real value.",
  },
  sw: {
    navHome:"Mwanzo",navCtzs:"cTZS",navWallet:"Pochi",navConvert:"Badilisha",navRequest:"Omba malipo", testWord:"ya majaribio", testAvax:"AVAX za majaribio kwa ada ya mtandao", amountCtzs:"Kiasi cha cTZS", viewExplorer:"Tazama kwenye explorer",
    launch:"Fungua pochi ya majaribio",balance:"Salio",working:"Inaendelea…",convertAction:"Badilisha",language:"Lugha",light:"Mandhari angavu",dark:"Mandhari meusi",
    footerLine:"Tunajenga njia bora za kuhamisha thamani kutoka Tanzania kwenda duniani.",
    testnet:"Mtandao wa majaribio wa Avalanche Fuji · Tokeni hazina thamani ya fedha",
    heroEyebrow:"IMEJENGWA TANZANIA · INAENDESHWA NA AVALANCHE",
    heroTitle:"Fedha zinapaswa kusafiri kwa uhuru kama mawazo.",
    heroBody:"Tunajenga miundombinu ya malipo ya blockchain inayolenga kuunganisha malipo ya kila siku Tanzania na uchumi wa kidijitali duniani.",
    explore:"Ijue tokeni ya majaribio cTZS",buildStatus:"Mtandao wa kifedha unaojengwa",
    sectionSolutions:"Miundombinu kwa uchumi uliounganishwa zaidi",sectionSolutionsBody:"Bidhaa zinazounganisha watu, biashara na watengenezaji wa programu.",
    localTitle:"Malipo ya ndani",localBody:"Njia rahisi zaidi ya malipo ya kidijitali kwa watu na wafanyabiashara Tanzania.",
    crossTitle:"Uhamishaji wa thamani kimataifa",crossBody:"Kuchunguza jinsi blockchain inavyoweza kurahisisha uhamishaji wa thamani kuvuka mipaka.",
    developerTitle:"Miundombinu kwa watengenezaji",developerBody:"API za malipo na zana za wafanyabiashara kwa bidhaa zinazohitaji malipo yanayoaminika.",
    sectionHow:"Jaribu mfumo wa sasa wa majaribio",step1:"Unganisha pochi",step1Body:"Tumia barua pepe, Google au pochi yako kupitia Reown.",
    step2:"Pata tokeni za majaribio",step2Body:"Tumia AVAX na USDC za majaribio kwenye Avalanche Fuji. Usitume fedha halisi.",
    step3:"Chunguza cTZS",step3Body:"Badilisha, tuma na pokea tokeni za majaribio kwenye mtandao wa Fuji.",
    disclaimer:"Muhimu: cTZS kwa sasa ni tokeni ya majaribio. Haina dhamana ya TZS, haina thamani ya fedha na haiwezi kubadilishwa kuwa shilingi.",
    ctzsEyebrow:"TZS YA KIDIJITALI · JARIBIO LA TESTNET",ctzsTitle:"Tunachunguza shilingi ya Tanzania ya kidijitali.",
    ctzsIntro:"cTZS ni tokeni ya majaribio ya CROP kwenye Avalanche Fuji. Inatusaidia kupima uhamisho wa tokeni, ubadilishaji na matumizi ya pochi kabla ya kufikiria utoaji wa mali halisi.",
    ctzsStatus:"MAJARIBIO TU",tokenOverview:"Maelezo ya tokeni",tokenOverviewBody:"Mfano wa tokeni inayoweza kuratibiwa kwa ajili ya kupima msingi wa teknolojia ya mali ya kidijitali inayoweza kuhusishwa na TZS. Si stablecoin hai.",
    tokenNetwork:"Mtandao",tokenNetworkValue:"Avalanche Fuji",tokenStandard:"Kiwango cha tokeni",tokenStandardValue:"ERC-20",tokenDecimals:"Desimali",tokenDecimalsValue:"6",tokenValue:"Thamani ya sasa",tokenValueValue:"Haina thamani ya fedha",
    howTitle:"Jinsi jaribio linavyofanya kazi",howBody:"Mfumo wa sasa unalenga kupima ubadilishaji rahisi wa USDC kwenda cTZS kwenye Avalanche Fuji.",
    flow1:"Unganisha pochi yako",flow1Body:"Unganisha kupitia pochi. Unawajibika kwa pochi yako na idhini za miamala.",
    flow2:"Tumia USDC za majaribio",flow2Body:"Pata USDC za majaribio kupitia faucet rasmi inapopatikana. Tokeni hizi haziwezi kubadilishwa kuwa fedha.",
    flow3:"Badilisha kwenda cTZS",flow3Body:"Mkataba wa ubadilishaji hutumia kiwango cha majaribio kinachoweza kuwekwa na salio lililopo kwenye pool.",
    flow4:"Tuma au pokea",flow4Body:"Hamisha cTZS za majaribio kwenda anwani nyingine ya Fuji au tengeneza kiungo cha ombi la malipo.",
    technicalTitle:"Muundo wa teknolojia",technicalBody:"Toleo la sasa linatumia Avalanche Fuji kupima tokeni na uzoefu wa malipo. Mkataba wa tokeni na mkataba wa ubadilishaji ni sehemu tofauti.",
    techChain:"Blockchain",techChainValue:"Avalanche C-Chain (Fuji)",techAsset:"Mali",techAssetValue:"cTZS na USDC za majaribio",techWallet:"Muunganisho wa pochi",techWalletValue:"Reown AppKit",techExplorer:"Kichunguzi cha mtandao",
    safetyTitle:"Uwazi na usalama",safetyBody:"Mfumo huu ni wa majaribio. Usichukulie cTZS kama fedha taslimu, amana, uwekezaji au madai ya kupata shilingi za Tanzania.",
    safety1:"Hakuna akiba ya TZS inayohifadhiwa kwa tokeni hii ya majaribio.",safety2:"Hakuna malipo halisi ya simu au benki yanayopatikana.",safety3:"Mikataba ya testnet inaweza kubadilika na haijakaguliwa na mkaguzi huru.",safety4:"Usimpe mtu yeyote seed phrase au private key yako.",
    roadmapTitle:"Hatua zinazofuata",roadmapBody:"Ramani hii inatenganisha majaribio ya teknolojia na kazi zinazohitajika kutoa mali halisi yenye dhamana.",
    road1:"Msingi wa testnet",road1Body:"Tokeni, pochi, ubadilishaji na miamala kwenye Fuji.",road2:"Zana za watengenezaji na wafanyabiashara",road2Body:"Muundo wa API, maombi ya malipo, webhooks na mifano ya checkout.",road3:"Maandalizi ya matumizi halisi",road3Body:"Muundo wa mtoaji, akiba ya TZS, mapitio ya sheria, washirika, ukombozi na uhakiki huru.",
    faqTitle:"Maswali yanayoulizwa mara kwa mara",faq1:"Je, cTZS ni stablecoin halisi ya shilingi ya Tanzania?",faq1Body:"Hapana. Kwa sasa ni tokeni ya majaribio kwenye Avalanche Fuji na haina dhamana wala haiwezi kubadilishwa kuwa TZS.",
    faq2:"Je, naweza kununua cTZS au kutoa kwenda M-Pesa?",faq2Body:"Hapana. Ununuzi wa fedha halisi, malipo ya simu na ukombozi havipatikani.",
    faq3:"Kwa nini kutumia Avalanche Fuji?",faq3Body:"Fuji ni mtandao wa majaribio unaowezesha timu kuhakiki mikataba na matumizi bila kutumia fedha halisi.",
    faq4:"Je, watengenezaji wanaweza kuunganisha cTZS leo?",faq4Body:"API ya umma bado haipatikani. API na zana za gateway ya wafanyabiashara ziko kwenye mpango.",
    ctaTitle:"Chunguza mfumo wa majaribio",ctaBody:"Jaribu pochi na ubadilishaji kwa kutumia tokeni za majaribio pekee.",
    openWallet:"Fungua pochi",tryConvert:"Jaribu ubadilishaji",docs:"Nyaraka za API (zinakuja)",
    walletTitle:"Pochi yako ya majaribio",walletIntro:"Unganisha pochi ili kusimamia cTZS na USDC za majaribio kwenye Avalanche Fuji.",
    connect:"Unganisha pochi",send:"Tuma",receive:"Pokea",recipient:"Anwani ya mpokeaji",amount:"Kiasi",sendToken:"Tuma tokeni",
    copyAddress:"Nakili anwani",copied:"Imenakiliwa",network:"Mtandao",switchNetwork:"Badili kwenda Avalanche Fuji",onlyTest:"Tuma tokeni za majaribio za Avalanche Fuji pekee kwenye anwani hii.",
    noBalance:"Salio halipatikani",notSet:"Tokeni haijawekwa",invalidAddress:"Weka anwani sahihi ya pochi.",tooMuch:"Kiasi kinazidi salio lako.",sending:"Inatuma…",sent:"Imetumwa",waiting:"Inasubiri uthibitisho",failed:"Muamala umeshindwa",
    account:"Akaunti",settings:"Mipangilio",disconnect:"Tenganisha pochi",topup:"Weka fedha",withdraw:"Toa fedha",market:"Soko",notAvailable:"Huduma hii haipatikani kwenye toleo la majaribio.",
    convertTitle:"Badilisha tokeni za majaribio",youPay:"Unalipa",youReceive:"Unapokea",testRate:"Kiwango cha majaribio",notMarket:"Hiki ni kiwango cha majaribio, si bei ya soko.",notEnough:"Salio halitoshi.",poolLow:"Pool ya majaribio haina tokeni za kutosha.",notConfigured:"Ubadilishaji bado haujawekwa.",approve:"Hatua ya 1 kati ya 2: idhinisha kwenye pochi",confirm:"Hatua ya 2 kati ya 2: thibitisha ubadilishaji",converting:"Inabadilisha…",done:"Ubadilishaji umekamilika",
    requestTitle:"Tengeneza ombi la malipo",yourAddress:"Anwani ya pochi yako",createLink:"Tengeneza kiungo cha malipo",copyLink:"Nakili kiungo",linkReady:"Kiungo cha malipo kimetengenezwa.",testOnly:"Mtandao wa majaribio wa Fuji pekee. cTZS ya majaribio haina thamani halisi.",
  },
} as const;

type Language = keyof typeof copy;
type Key = keyof typeof copy.en;
type SiteContextValue = { language: Language; theme: "dark" | "light"; themePref: "dark" | "light" | "system"; setThemePref: (v: "dark" | "light" | "system") => void; setLanguage: (v: Language) => void; toggleTheme: () => void; t: (key: Key) => string };
const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>("en");
  const [themePref, setThemePref] = useState<"dark" | "light" | "system">("dark");
  const [systemDark, setSystemDark] = useState(true);
  const theme: "dark" | "light" = themePref === "system" ? (systemDark ? "dark" : "light") : themePref;
  useEffect(() => {
    const q = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystemDark(q.matches);
    update(); q.addEventListener("change", update);
    return () => q.removeEventListener("change", update);
  }, []);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const savedLanguage = localStorage.getItem("crop-language");
    const savedTheme = localStorage.getItem("crop-theme");
    if (savedLanguage === "sw" || savedLanguage === "en") setLanguageState(savedLanguage);
    if (savedTheme === "light" || savedTheme === "dark" || savedTheme === "system") setThemePref(savedTheme);
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    document.documentElement.lang = language;
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("crop-language", language);
    localStorage.setItem("crop-theme", themePref);
  }, [language, theme, themePref, ready]);
  const value = useMemo(() => ({
    language, theme, themePref, setThemePref,
    setLanguage: (v: Language) => setLanguageState(v),
    toggleTheme: () => setThemePref(theme === "dark" ? "light" : "dark"),
    t: (key: Key) => copy[language][key] || copy.en[key],
  }), [language, theme, themePref]);
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}
export function useSite() {
  const value = useContext(SiteContext);
  if (!value) throw new Error("useSite must be used inside SiteProvider");
  return value;
}
