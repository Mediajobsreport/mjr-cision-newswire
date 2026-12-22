const CATEGORY_RULES = {
  college: {
    strong: [
      "college radio", "campus radio", "student radio", "college television",
      "campus television", "student television", "student newspaper",
      "student journalism", "journalism school", "school of journalism",
      "broadcast journalism program", "student media", "campus media",
      "media scholarship", "journalism scholarship", "broadcasting scholarship",
      "media internship", "journalism internship", "student newsroom",
      "college broadcasting", "university broadcasting"
    ],
    weak: ["college media", "university media", "communications students", "journalism students"]
  },
  advertising: {
    strong: [
      "advertising agency", "advertising agencies", "advertising industry", "advertising platform",
      "advertising technology", "ad technology", "adtech", "media buying", "media buyer",
      "media agency", "programmatic advertising", "digital advertising", "audio advertising",
      "video advertising", "connected tv advertising", "advertising sales", "ad sales",
      "sponsorship sales", "marketing agency", "brand marketing", "audience measurement"
    ],
    weak: ["advertising", "advertiser", "marketing", "sponsorship", "media sales"]
  },
  digital: {
    strong: [
      "digital media", "digital content", "digital publisher", "online publisher", "online media",
      "social media platform", "creator economy", "content creator platform", "web content",
      "digital news", "digital audience", "mobile media", "youtube channel", "tiktok creator"
    ],
    weak: ["social media", "online audience", "content creator", "web publisher"]
  },
  engineering: {
    strong: [
      "broadcast engineering", "broadcast engineer", "broadcast technology", "broadcast equipment",
      "broadcast fabric", "broadcast distribution", "broadcast monitoring", "media technology",
      "media workflow", "production technology", "video ai", "transmitter", "rf system",
      "audio console", "broadcast automation", "master control", "production switcher",
      "camera system", "video codec", "cloud production", "remote production", "atsc 3.0",
      "nextgen tv", "studio technology", "media infrastructure", "playout system"
    ],
    weak: ["broadcast system", "audio technology", "video technology", "technical operations"]
  },
  entertainment: {
    strong: [
      "entertainment industry", "entertainment company", "film studio", "movie studio",
      "motion picture", "film production", "television production company", "production company",
      "talent agency", "talent management", "theatrical release", "box office", "live entertainment",
      "entertainment programming", "unscripted series", "scripted series", "music industry",
      "reality series", "film festival", "movie theater", "record label", "music publisher",
      "music publishing", "recording artist"
    ],
    weak: ["entertainment", "film", "movie", "television series", "actor", "actress", "producer", "music", "album"]
  },
  management: {
    strong: [
      "chief executive officer", "chief operating officer", "chief financial officer",
      "chief revenue officer", "chief technology officer", "chief marketing officer",
      "vice president", "general manager", "market manager", "station manager", "news director",
      "program director", "sales director", "board of directors", "executive leadership",
      "leadership team", "corporate restructuring", "management team"
    ],
    weak: ["appoints", "appointed", "promotes", "promoted", "names", "joins", "executive", "president"]
  },
  radio: {
    strong: [
      "radio station", "radio stations", "broadcast radio", "terrestrial radio", "radio network",
      "radio host", "radio personality", "radio show", "radio programming", "radio group",
      "am radio", "fm radio", "satellite radio", "iheartradio", "audacy", "cumulus media",
      "townsquare media", "urban one", "radio one", "beasley media", "hubbard radio",
      "salem media", "educational media foundation", "k-love", "air1", "siriusxm"
    ],
    weak: ["radio", "broadcaster", "broadcasting", "on-air", "morning show", "drive time"]
  },
  television: {
    strong: [
      "television station", "television stations", "broadcast television", "local television",
      "tv station", "tv stations", "television network", "tv network", "local tv", "broadcast partnership",
      "reality series",
      "gray media", "sinclair broadcast", "nexstar media", "tegna", "hearst television",
      "scripps", "fox news", "fox television stations", "paramount television", "cbs stations",
      "nbc-owned stations", "abc owned television stations", "pbs station"
    ],
    weak: ["television", "newscast", "news anchor", "meteorologist", "tv news", "broadcast news"]
  },
  podcast: {
    strong: [
      "podcast network", "podcast networks", "podcast studio", "podcast company",
      "podcast platform", "podcast advertising", "podcast host", "podcast series"
    ],
    weak: ["podcast", "podcasts", "podcasting", "podcaster"]
  },
  tradeshow: {
    strong: [
      "trade show", "tradeshow", "nab show", "nab show new york", "ibc show",
      "international broadcasting convention", "smpte media technology summit",
      "radio show convention", "broadcastasia", "infocomm"
    ],
    weak: ["conference", "convention", "exhibitor", "expo", "summit", "show floor"]
  }
};

const INDUSTRY_CODES = {
  advertising: new Set(["ADV"]),
  digital: new Set(["MLM", "PUB", "SMD"]),
  engineering: new Set(["BRD"]),
  entertainment: new Set(["ENT", "FLM", "MUS"]),
  radio: new Set(["RAD"]),
  television: new Set(["TVN"]),
  podcast: new Set(["RAD"]),
  tradeshow: new Set([])
};

const MEDIA_CODES = new Set(["ADV", "BRD", "ENT", "FLM", "MLM", "MUS", "PUB", "RAD", "SMD", "TVN"]);

const NEWS_SIGNALS = [
  "appoint", "named", "names", "promot", "joins", "hired", "launch", "introduc", "debut",
  "acquir", "merger", "partner", "expand", "renew", "syndicat", "programming",
  "ratings", "audience", "layoff", "restructur", "agreement", "distribution",
  "broadcast", "coverage", "reaches", "parts ways", "lawsuit", "executive", "president",
  "vice president", "general manager", "news director", "format", "fcc", "license", "station"
];

const EXCLUSIONS = [
  "coupon", "holiday gift guide", "recipe", "sweepstakes", "shopping deal",
  "limited-time discount", "grand opening sale", "consumer survey giveaway"
];

const CORPORATE_NOISE = [
  "shareholder alert", "investor alert", "securities fraud", "class action lawsuit",
  "opportunity to lead", "earnings release and conference call", "financial results",
  "to present at the", "to speak at the", "investor conference", "investor events",
  "to participate in citi", "to participate in investor", "to participate in goldman sachs",
  "notes offering", "credit facility", "laminating film", "polyimide film",
  "quarterly results", "quarter results",
  "common stock dividend", "quarterly dividend", "declares dividend",
  "share repurchase", "stock buyback", "quarterly earnings",
  "earnings conference call", "investor presentation"
];

export function classifyRelease(release) {
  const primary = normalizedPrimaryText(release);
  const summary = normalize(release.summary || "");
  const codes = new Set(Array.isArray(release.industry) ? release.industry : []);
  const newsScore = NEWS_SIGNALS.reduce((sum, term) => sum + (primary.includes(term) ? 1 : 0), 0);
  const legalFundingPromotion = /\b(?:pre[- ]settlement funding|lawsuit funding|litigation funding|legal funding|settlement advances?|lawsuit advances?|plaintiff funding|plaintiff cash advances?|cash advances? for plaintiffs?)\b/i.test(`${primary} ${summary}`);
  const constructionIndustryPromotion = isConstructionIndustryPromotion(`${primary} ${summary}`);
  const competingEmploymentService = isCompetingEmploymentService(primary);
  const hardExcluded = competingEmploymentService || legalFundingPromotion || EXCLUSIONS.some((term) => `${primary} ${summary}`.includes(term));
  const corporateNoise = CORPORATE_NOISE.some((term) => primary.includes(term));
  const scores = {};
  const reasons = {};

  for (const [category, rules] of Object.entries(CATEGORY_RULES)) {
    let score = 0;
    const matches = [];
    for (const term of rules.strong) {
      if (primary.includes(term)) {
        score += 5;
        matches.push(term);
      } else if (summary.includes(term)) {
        score += 2;
        matches.push(`summary:${term}`);
      }
    }
    for (const term of rules.weak) {
      if (primary.includes(term)) {
        score += 2;
        matches.push(term);
      } else if (summary.includes(term)) {
        score += 1;
        matches.push(`summary:${term}`);
      }
    }
    for (const code of INDUSTRY_CODES[category] || []) {
      if (codes.has(code)) {
        score += 2;
        matches.push(`industry:${code}`);
      }
    }
    scores[category] = score;
    reasons[category] = [...new Set(matches)].slice(0, 8);
  }

  const aiReason = mediaAIReason(release, summary);
  scores.ai = aiReason ? 5 : 0;
  reasons.ai = aiReason ? [aiReason] : [];
  const engineeringSignal = primaryEngineeringSignal(release, summary);
  const explicitMedia = explicitMediaSignal(primary, engineeringSignal);
  const mediaIndustry = [...codes].some((code) => MEDIA_CODES.has(code));
  const excluded = hardExcluded || corporateNoise;
  const categories = [];

  if (!excluded) {
    if (aiReason) categories.push("ai");
    if (!constructionIndustryPromotion && studentMediaSignal(release, summary)) categories.push("college");
    if (primaryAdvertisingSignal(primary)) categories.push("advertising");
    if (scores.digital >= 2 && primaryDigitalSignal(primary)) categories.push("digital");
    if (scores.engineering >= 5 && engineeringSignal) categories.push("engineering");
    if (scores.entertainment >= 5 && primaryEntertainmentSignal(primary) && !nonMediaEventPromoter(primary)) categories.push("entertainment");
    if (scores.radio >= 5 && primaryRadioSignal(primary)) categories.push("radio");
    if ((scores.television >= 4 || (codes.has("TVN") && scores.television >= 2)) &&
        primaryTelevisionSignal(primary) && newsScore > 0 &&
        !nonMediaEventPromoter(primary) && !consumerTelevisionProduct(primary)) categories.push("television");
    if (scores.podcast >= 4 && primaryPodcastSignal(primary)) categories.push("podcast");
    if (namedMediaShow(`${primary} ${summary}`)) categories.push("tradeshow");

    const managementSubtitle = Array.isArray(release.sub_title) ? release.sub_title.join(" ") : release.sub_title || "";
    const managementHeadline = normalize((release.title || "") + " " + managementSubtitle)
      .replace(/^\s*media advisory\s*[:–—-]?\s*/i, "");
    const managementPrimary = primary.replace(/^\s*media advisory\s*[:–—-]?\s*/i, "");
    if (primaryManagementEvent(managementHeadline) && managementMediaSignal(managementPrimary) &&
        managementSubjectSignal(release, summary, managementHeadline)) categories.push("management");
  }

  const review = !excluded && !constructionIndustryPromotion && !nonMediaEventPromoter(primary) && categories.length === 0 && newsScore > 0 &&
    (explicitMedia || (mediaIndustry && mediaTerm(primary)));

  return {
    categories: [...new Set(categories)],
    review,
    scores,
    reasons: Object.fromEntries(Object.entries(reasons).filter(([, value]) => value.length)),
    news_score: newsScore,
    excluded
  };
}

// AI Buzz is deliberately an editorial cross-category filter, not a generic AI ticker.
// Match an actual media application in the headline, subtitle or opening summary.
function mediaAIReason(release, summary) {
  const ai = /\b(?:ai|artificial intelligence|generative[- ]ai|genai|chatgpt|openai|anthropic|midjourney|machine learning|deepfakes?|voice cloning|synthetic (?:media|voices?)|ai[- ]generated)\b/i;
  const media = /\b(?:broadcast(?:ing|ers?)?|radio stations?|radio networks?|radio hosts?|radio programming|(?:fm|am) radio|television|tv (?:stations?|networks?|news|production|advertising)|connected tv|newsrooms?|journalis(?:m|ts?)|news (?:publishers?|outlets?|organizations?|reporting|production)|local (?:news|media)|news media|media (?:companies|company|industry|organizations?|professionals?|workforce|jobs?|business|technology|workflows?|production|infrastructure|rights|buying|planning|sales|agencies|agency|executives?)|digital (?:media|publishers?|publishing|news)|newspapers?|magazine publishers?|podcasts?|podcasting|podcasters?|audio (?:production|editing|broadcasting|advertising)|voice[- ]over|voice actors?|dubbing|video (?:production|editing|creation|advertising)|film (?:studios?|production|label|professionals?|industry)|filmmak(?:ing|ers?)|hollywood|screenwriters?|post[- ]production|music (?:industry|production|generation|publishers?|licensing)|record labels?|recording artists?|streaming (?:platforms?|services?|advertising)|content creat(?:ors?|ion)|creator economy|advertis(?:ing|ers?)|adtech|ad tech|ad (?:sales|creative|campaigns?|measurement|targeting|attribution|buying|platforms?)|audience measurement|iab|earned media|public relations|social media (?:agents?|employees?|management|marketing|content|tools?|platforms?|strategy|automation|analytics))\b/i;
  const coreMedia = /\b(?:broadcasters?|broadcast (?:technology|engineering|equipment|automation|radio|television)|radio stations?|radio networks?|radio hosts?|television stations?|television networks?|tv stations?|tv networks?|newsrooms?|journalists?|journalism|news publishers?|newspapers?|local media|digital publishers?|film studios?|filmmakers?|hollywood|record labels?|music industry|podcast networks?|media (?:industry|workforce|jobs?|professionals?)|advertising (?:industry|agencies|technology|platforms?)|iab)\b/i;
  const unrelated = /\b(?:healthcare|health care|hospitals?|clinical|medical|biotech(?:nology)?|pharmaceuticals?|physicians?|urologists?|patient care|cancer therapies|banking|banks?|financial services|retirement (?:planning|savings|crisis)|mortgages?|insurance underwriting|real estate|property listings?|airports?|seaports?|aviation|logistics?|fleet(?:s| management| safety)|dashcams?|manufacturing|industrial automation|warehouse|supply chain|retail shopping|holiday shoppers?|consumer shopping|cybersecurity (?:platform|company)|litigation(?: risk|s)?|legal services)\b/i;
  const guestOrSubjectInterview = /\b(?:joins?|appears?|appeared|guest|featured)\b.{0,140}\b(?:podcasts?|talk shows?|radio shows?)\b.{0,100}\b(?:to (?:discuss|talk|share|explain)|for (?:an? )?(?:interview|discussion|conversation)|as (?:a )?guest)\b/i;
  const nonStory = /\b(?:media advisory|media contact|press contact|press release distribution)\b/i;
  const incidental = /\b(?:named|appoints?|appointed|names?|promotes?|joins?|hires?|awards?|honoree|earnings|dividends?|share consolidation)\b/i;
  const subtitle = Array.isArray(release.sub_title) ? release.sub_title.join(" ") : release.sub_title || "";
  const title = normalize(release.title || "");
  let headline = normalize(title + " " + subtitle);
  // "AI" or "Media" embedded in the issuing company's name does not qualify
  // an unrelated release; known AI products and rights deals remain meaningful.
  const names = [...new Set([release.company, release.source_company].flat().filter(Boolean).map(normalize))].sort((a,b) => b.length - a.length);
  for (const name of names) {
    if (!name || !/\s/.test(name) || !(ai.test(name) || media.test(name))) continue;
    const escaped = name.replace(/[.*+?^$()|[\]{}\\]/g, "\\$&");
    headline = headline.replace(new RegExp("(^|[^a-z0-9])" + escaped + "(?=$|[^a-z0-9])", "i"), "$1 ");
  }
  const lead = summary.replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/\s+/g, " ").trim().slice(0, 1100);
  const sentences = lead.split(/(?<=[.!?])\s+/);
  const direct = (text) => ai.test(text) && media.test(text) && !nonStory.test(text);
  const core = coreMedia.test(headline);
  // A medical/finance/etc. topic covered by a podcast or videos is not AI-media
  // industry news. Genuine newsroom/broadcast/advertising AI work is retained.
  if (unrelated.test(headline) && !core) return "";
  if (guestOrSubjectInterview.test(headline)) return "";
  const podcastTopic = /\b(?:podcasts?|podcast series)\b.{0,50}\b(?:explores?|discusses?|examines?|covers?|features?|episode|delves into|about)\b/i;
  if (podcastTopic.test(headline) && !core && !/\b(?:production|workflow|editing|automation|ad insertion|voice cloning|transcription)\b/i.test(headline)) return "";
  if (direct(headline)) return "headline: AI and media application";

  // Never let a boilerplate sentence or an unrelated personnel announcement
  // qualify solely because it mentions the publisher's AI initiatives.
  if (incidental.test(headline) && !ai.test(headline)) return "";
  if (!ai.test(headline) && !media.test(headline)) return "";
  if (!core && unrelated.test(lead)) return "";
  const application = /\b(?:ai[- ](?:powered|enabled|driven|assisted|generated)|generative ai|artificial intelligence|ai (?:tools?|technology|models?|platforms?|agents?|solutions?|adoption|systems?|workflows?|training|copyright|policy|policies|regulation|search|advertising|voice|video)|(?:use|uses|using|adopts?|adoption|deploys?|integrates?|integrating|launches?|introduces?|develops?|licenses?|licensing|partners?|partnership|impact|study|research).{0,80}\b(?:ai|artificial intelligence|chatgpt|openai)|deepfakes?|voice cloning|synthetic media)\b/i;
  const focusedLead = /\b(?:ai[- ](?:powered|enabled|driven|assisted|generated) (?:newsroom|broadcast|radio|television|video (?:production|editing)|audio (?:production|editing)|advertising|ad (?:creative|targeting|measurement)|social media|content creation|dubbing|transcription)|(?:ai|artificial intelligence|generative ai)\b.{0,100}\b(?:automates?|transcribes?|edits?|generates?|creates?|produces?|powers?|transforms?|adoption|copyright|licensing|workforce|training)\b|(?:adopts?|uses?|using|deploys?|integrates?|licens(?:es|ing)|regulates?|study|research).{0,70}\b(?:ai|artificial intelligence|chatgpt|openai)|deepfakes?|voice cloning|synthetic media)\b/i;
  return sentences.some((sentence) => direct(sentence) && application.test(sentence) &&
    (ai.test(headline) || focusedLead.test(sentence)))
    ? "lead: AI and media application" : "";
}

function normalizedPrimaryText(release) {
  const company = Array.isArray(release.company) ? release.company.join(" ") : release.company || "";
  const subtitle = Array.isArray(release.sub_title) ? release.sub_title.join(" ") : release.sub_title || "";
  return normalize(`${release.title || ""} ${subtitle} ${company} ${release.source_company || ""}`);
}

function normalize(value) {
  return String(value).toLowerCase().replace(/&amp;/g, "&").replace(/\s+/g, " ");
}

function isConstructionIndustryPromotion(text) {
  const constructionIndustry = /\b(?:construction|builders?|building contractors?|general contractors?|skilled trades?|craft professionals?|craft workers?|pipefitting|pipefitters?)\b/i.test(text);
  const careerPromotion = /\b(?:careers?|employers?|employment|jobs?|training|workforce|campaign|recruit(?:ment|ing)?|apprentices?|next generation|investment)\b/i.test(text);
  const mediaEducation = /\b(?:college|university|campus|student)\b.{0,80}\b(?:journalism|broadcast|radio|television|newsroom|media|communications program)\b|\b(?:journalism|broadcast|radio|television|newsroom|media|communications program)\b.{0,80}\b(?:college|university|campus|student)\b/i.test(text);
  return constructionIndustry && careerPromotion && !mediaEducation;
}

function mediaTerm(text) {
  return /\b(media|broadcast\w*|radio|television|podcast\w*|advertis\w*|publisher|publishing|film|movie|music|newsroom|newscast)\b/i.test(text);
}

function explicitMediaSignal(text, engineeringSignal) {
  return primaryRadioSignal(text) || primaryTelevisionSignal(text) || primaryPodcastSignal(text) ||
    primaryAdvertisingSignal(text) || primaryDigitalSignal(text) || engineeringSignal ||
    primaryEntertainmentSignal(text);
}

function primaryAdvertisingSignal(text) {
  // Agency labels and ADV metadata alone do not establish news value for media.
  const collectibles = /\b(?:auctions?|auctioneers?|automobilia|petroliana|memorabilia|collectibles?|antique signs?|vintage signs?|porcelain signs?)\b/i.test(text);
  const vanityAwards = /agency of the year|agencies of the year|inspiring.*entrepreneurs|entrepreneurs.*to watch|top[- ]?10.*(?:women|entrepreneurs)|award[- ]winning agency/i.test(text);
  if (collectibles || vanityAwards) return false;
  const mediaBusiness = /\b(?:media buying|media buyers?|media planning|media plans?|media spend(?:ing)?|media budgets?|media accounts?|media agency|media agencies|ad buys?|ad spend(?:ing)?|advertising spend(?:ing)?|advertising budgets?|advertising revenue|ad revenue|ad sales|advertising sales|sponsorship sales|audience measurement|advertising measurement|ad measurement|ad attribution|advertising attribution|adtech|ad tech|advertising technology|advertising platforms?|programmatic advertising|addressable advertising|retail media|connected tv advertising|ctv advertising|ott advertising|audio advertising|radio advertising|television advertising|tv advertising|podcast advertising|video advertising|digital advertising|print advertising|out[- ]of[- ]home advertising|ooh advertising|advertising industry)\b/i.test(text);
  const distributedCampaign = /\b(?:campaign|advertiser|advertising|sponsorship)\b/i.test(text) &&
    /\b(?:radio|television|tv|podcasts?|streaming|broadcast|digital media|paid media|paid social|billboards?|out[- ]of[- ]home|newspapers?|magazines?|super bowl|media partners?)\b/i.test(text);
  const agencyBusiness = /\b(?:advertising|marketing|media) agenc(?:y|ies)\b/i.test(text) &&
    /\b(?:media buying|media planning|media accounts?|media business|media budgets?|media spend(?:ing)?)\b/i.test(text);
  const mediaOperations = /\b(?:advertising|advertisers?|ads|paid media)\b/i.test(text) &&
    /\b(?:partnership|partners?|infrastructure|display networks?|rideshare|clear channel outdoor|audience|campaign delivery|study|research|report|intelligence|fraud|refunds|measurement|attribution|ad targeting)\b/i.test(text);
  const adIndustryEvent = /\b(?:iab|interactive advertising bureau|advertising week|dpaa|video everywhere summit)\b/i.test(text);
  return mediaBusiness || distributedCampaign || agencyBusiness || mediaOperations || adIndustryEvent;
}

function primaryDigitalSignal(text) {
  return /digital media|digital content|digital publisher|online publisher|social media|creator economy|web content|digital news|local media consortium|streaming (service|provider|platform)/i.test(text);
}

function primaryEngineeringSignal(release, summary) {
  // These editorial exclusions are scoped to Engineering Buzz only.
  if (["20261215LA20674", "20261207CN13617"].includes(String(release.release_id || ""))) return false;

  // A publisher's name does not establish the subject of its announcement.
  // Remove publisher names from the headline/subtitle for Engineering only.
  const publishers = [...new Set([release.company, release.source_company].flat()
    .filter(Boolean).map(normalize).map((name) => name.trim()))]
    .filter((name) => name.length > 3 && /\s/.test(name))
    .sort((a, b) => b.length - a.length);
  const publisherAliases = new Map();
  for (const name of publishers) {
    const base = name.replace(/(?:[,.]?\s+(?:limited|ltd\.?|incorporated|inc\.?|corporation|corp\.?|llc|plc|co\.?))+$/i, "").trim();
    if (!publisherAliases.has(base)) publisherAliases.set(base, []);
    publisherAliases.get(base).push(name);
  }
  function stripPublishers(value) {
    let text = normalize(value || "");
    for (const [base, names] of publisherAliases) {
      for (const name of [...new Set([...names, base])].filter(Boolean)) {
        const escaped = name.replace(/[.*+?^$()|[\]{}\\]/g, "\\$&");
        const pattern = new RegExp("(^|[^a-z0-9])" + escaped + "(?=$|[^a-z0-9])", "i");
        if (pattern.test(text)) {
          text = text.replace(pattern, "$1 ");
          break;
        }
      }
    }
    return text;
  }
  const subtitle = Array.isArray(release.sub_title) ? release.sub_title.join(" ") : release.sub_title || "";
  const subject = (stripPublishers(release.title) + " " + stripPublishers(subtitle)).replace(/\s+/g, " ");
  // Financial money transmission is unrelated to broadcast RF equipment.
  const technicalText = subject.replace(/\bmoney transmitt(?:er|ers|ing)|\bmoney transmission\b/gi, "");

  // Medical and industrial announcements can contain genuine technical terms.
  // Require a specific media application, not a generic use of "radio"/"video".
  const broadcastApplication = /\b(?:broadcast (?:engineering|engineers?|technology|equipment|automation|systems?|fabric|distribution|monitoring|radio|television|transmitters?|master control)|broadcasters?|radio broadcast(?:ing)?|(?:television|tv|radio) master control|radio stations?|radio studios?|fm broadcasting|am broadcasting|television stations?|television networks?|tv stations?|tv networks?|broadcast studios?|broadcast facilities|newsrooms?|newscast production|film production|video production|audio production|live production|podcast studios?|nab show|ibc show|ibc ?20\d{2}|atsc 3\.0|nextgen tv)\b/i.test(technicalText);
  const unrelatedDomain = /\b(?:biotech(?:nology)?|biosciences?|biomedical|biopharma(?:ceuticals?)?|pharmaceuticals?|pharma|clinical trials?|clinical research|clinical studies|clinical data|medical research|medical technology|medical equipment|drug (?:development|discovery|candidates?|delivery)|immunotherap(?:y|ies)|immuno[- ]oncology|oncology|cancer (?:treatment|therap(?:y|ies)|research)|autoimmune|immune[- ]suppress\w*|opioid receptors?|cellular signaling|genetic research|gene therapies|medical devices?|medical imaging|healthcare technology|patient monitoring|airports?|seaports?|aviation|shipping (?:industry|ports?|companies|fleets?)|logistics?|electrification|fleets|fleet (?:management|safety)|dashcams?|industrial automation|industrial control|manufacturing plants?|chemical plants?|power grids?)\b/i;
  const lead = summary.replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/\s+/g, " ").slice(0, 1000);
  if (!broadcastApplication && unrelatedDomain.test(technicalText + " " + lead)) return false;

  // "Master control switch" can be biological/industrial, not a broadcast
  // operation. Require a media application or an operational master-control term.
  const masterControl = /\bmaster control\b/i.test(technicalText) &&
    (broadcastApplication || /\bmaster control (?:rooms?|automation|operators?|workflows?|systems?|platforms?|facilit(?:y|ies)|operations?|cent(?:er|re)s?|suites?|upgrades?)\b/i.test(technicalText));
  return masterControl ||
    /\b(?:broadcast (?:engineering|engineers?|technology|equipment|automation|systems?|fabric|distribution|monitoring)|media (?:technology|workflow|infrastructure)|video ai|streaming infrastructure|production switcher|playout|atsc 3\.0|nextgen tv|audio consoles?|video codecs?|cloud production|remote production|studio technology)\b/i.test(technicalText) ||
    (/\b(?:transmitters?|rf systems?|camera systems?|production technology)\b/i.test(technicalText) &&
     /\b(?:broadcast(?:ing)?|radio|television|tv|fm|am|dab|drm|atsc|studio|film|video production|nab show|ibc)\b/i.test(technicalText));
}

function primaryEntertainmentSignal(text) {
  return /\b(?:entertainment|film|movie|motion picture|television (?:production|series)|reality series|emmy|actor|actress|producer|music|album|record label|recording artist|box office)\b/i.test(text);
}

function primaryRadioSignal(text) {
  const twoWayCommunications = /\b(?:two[- ]way radio|land[- ]mobile radio|lmr|walkie[- ]talkies?|push[- ]to[- ]talk|public safety (?:radio|communications)|ham radio|amateur radio|tactical radio)\b/i.test(text);
  const broadcastContext = /\b(?:broadcast radio|radio broadcast(?:ing)?|radio stations?|radio programming|radio listeners?|radio audiences?|radio newsroom|radio studio|fm broadcasting|am broadcasting|iheartradio|audacy|cumulus media|siriusxm)\b/i.test(text);
  if (twoWayCommunications && !broadcastContext) return false;
  return /\bradio\b|iheartradio|audacy|cumulus media|townsquare media|urban one|radio one|beasley media|hubbard radio|salem media|k-love|air1|siriusxm/i.test(text);
}

function primaryTelevisionSignal(text) {
  return /\btelevision\b|\btv\b|broadcast partnership|newscast|news anchor|reality series|fox news|gray media|sinclair broadcast|nexstar media|tegna|hearst television|cbs stations|pbs station/i.test(text);
}

function primaryPodcastSignal(text) {
  return /\bpodcasts?\b|\bpodcasting\b|\bpodcaster\b/i.test(text);
}

function nonMediaEventPromoter(text) {
  return /\b(hotel|hospitality|tourism|travel|resort|restaurant|casino|airline|bank|healthcare system|wines?|winery|fitness|attorney|law firm|cruise|ocean bar)\b|m&m/i.test(text) &&
    !/production company|film studio|movie studio|television network|record label/i.test(text);
}

function namedMediaShow(text) {
  return /\bnab show\b|\bibc ?20\d{2}\b|\bibc show\b|international broadcasting convention|smpte|broadcastasia|infocomm|video everywhere summit/i.test(text);
}

function consumerTelevisionProduct(text) {
  const consumerDevice = /art tv|ai tv experience|tv lineup|television set|qd-mini|mini led|canvas art|tv-quality/i.test(text);
  const retailShopping = /\b(?:tiktok shop|livestream shopping|live shopping|shopping livestream|home shopping|jewelry shopping|jewellery shopping|shop live|shopping network|jewelry television|jtv|qvc|hsn)\b/i.test(text);
  const salesPromotion = /\b(?:grand opening|giveaways?|shopping events?|sales events?|product launches?|creator collaborations?|shopping experience|shopping programming|livestream programming|shop|retail promotions?)\b/i.test(text);
  return consumerDevice || (retailShopping && salesPromotion);
}


function isCompetingEmploymentService(text) {
  // Evaluate the release subject, not incidental mentions in body boilerplate.
  // Employer hiring, internships and labor research do not match these services.
  const employmentService = /\b(?:job boards?|job[- ]search (?:platforms?|sites?|services?|engines?)|recruit(?:ing|ment) (?:partners?|resources?|platforms?|services?|agenc(?:y|ies)|firms?|solutions?|marketplaces?)|staffing (?:services?|agenc(?:y|ies)|firms?|platforms?|solutions?)|casting (?:services?|platforms?|agenc(?:y|ies))|talent (?:placement|recruitment|acquisition (?:platforms?|services?|solutions?))|employment (?:agenc(?:y|ies)|marketplaces?)|career (?:marketplaces?|platforms?)|hiring (?:platforms?|marketplaces?))\b/i.test(text);
  const promotion = /\b(?:launch(?:es|ed|ing)?|introduc(?:e|es|ed|ing)|unveil(?:s|ed)?|debut(?:s|ed)?|expand(?:s|ed|ing)?|announc(?:e|es|ed|ing)|partner(?:s|ship)?|acquir(?:e|es|ed)|appoint(?:s|ed)?|names?|award|recogniz|rank|deliver|offer|new|nationwide|support|promot)\w*/i.test(text);
  return employmentService && promotion;
}

function primaryManagementEvent(text) {
  // Recognition, interviews and sponsorship announcements are not personnel changes.
  const nonAppointment = /\b(?:named (?:among|in (?:a |the )?(?:[^.!?]{0,50} )?(?:lawsuit|complaint)|(?:a |the )?(?:top choice|most influential|presenting (?:partner|sponsor)|primary international partner|recipient|favorite|favourite))|(?:name|names|named) .{0,140}\b(?:newsmakers? of the year|honorees?|best workplaces?|best places to work)\b|(?:award|event) sponsor named|joins? hands with|expected to join|joined by new faculty)\b/i.test(text) ||
    /\b(?:name|names|named) .{0,100}\b(?:recipient of|award winner|best[- ]of list)\b/i.test(text);
  if (nonAppointment) return false;

  // An acquisition, corporate restructuring or direct appointment can qualify.
  if (/\b(?:appoints?|appointed|appointments?|hires?|hired|succeeds?|succession|retires?|resigns?|resignation|steps down|departures?|parts ways|leadership changes?|executive changes?|acquir(?:e|es|ed)|acquisitions?|mergers?|restructur\w*|layoffs?|bankruptc\w*)\b/i.test(text)) return true;

  // Ambiguous verbs such as "joins" and "named" require a real position or role.
  const event = /\b(?:names?|named|joins?|joined|welcomes?|promotes?|promoted|promotions?|retirement|transitions? to)\b/i.test(text);
  const position = /\b(?:chief (?:\w+ ){0,3}officer|ceo|coo|cfo|cto|cmo|cro|cpo|cio|svp|evp|vp|vice president|president|executive|director|manager|editor(?:[- ]in[- ]chief)?|publisher|general counsel|board (?:member|chair|director)|chair(?:man|woman|person)?|partner|principal|head of|(?:new|next) leader|leadership|staff|employees?|management team)\b/i.test(text);
  return event && position;
}

function managementSubjectSignal(release, summary, headline) {
  // Explicit editorial exclusions affect Management Buzz only.
  if (["20261215DA20649", "20261215CL20135"].includes(String(release.release_id || ""))) return false;

  const lead = summary.replace(/<[^>]*>/g, " ").replace(/&nbsp;/gi, " ").replace(/\s+/g, " ").slice(0, 700);
  const actualJoinRole = /\b(?:joins?|joined)\b.{0,120}\b(?:as (?:an? |the |its |new )*(?:chief (?:\w+ ){0,3}officer|ceo|coo|cfo|cto|cmo|president|vice president|director|manager|executive|partner|principal|editor|board member)|(?:the |its )?board of directors)\b/i.test(headline);
  const podcastAppearance = /\b(?:joins?|joined|appears?|appeared|featured)\b.{0,120}\bpodcasts?\b(?!\s+(?:network|company|studio|platform|business|team)\b)/i.test(headline);
  const interview = /\b(?:joins?|joined|appears?|appeared|featured|guests?)\b.{0,140}\b(?:podcasts?|talk shows?|radio shows?|interviews?)\b.{0,80}\b(?:to (?:discuss|talk|share|explain|explore)|for (?:an? |the )?(?:interview|discussion|conversation)|as (?:a |the )?guest)\b/i.test(headline) ||
    /\b(?:appeared as a guest|guest on (?:a |the )?[^.!?]{0,100}podcast|guest appearance|podcast interview)\b/i.test(lead) && /\b(?:joins?|joined|appears?|appeared|featured)\b/i.test(headline);
  if (!actualJoinRole && (interview || podcastAppearance)) return false;

  // Property-listing marketing/photography providers are not our media-industry
  // acquisition beat. A real estate investor buying a true broadcaster remains eligible.
  const propertyServices = /\b(?:real[- ]estate|property[- ]listing|residential property|commercial property)\s+(?:media (?:compan(?:y|ies)|services?|agenc(?:y|ies)|providers?|firms?|business(?:es)?|studios?)|photography|photographers?|videography|video (?:services?|production)|marketing (?:compan(?:y|ies)|services?|agenc(?:y|ies)|firms?|business(?:es)?|providers?)|(?:3d |virtual )?tours?)\b/i;
  const coreMediaTransaction = /\b(?:radio stations?|television stations?|tv stations?|broadcast networks?|newspapers?|news publishers?|record labels?|podcast networks?)\b/i.test(headline) &&
    /\b(?:acquir(?:e|es|ed)|acquisitions?|mergers?)\b/i.test(headline);
  if (!coreMediaTransaction && (propertyServices.test(headline) ||
      (/\b(?:real[- ]estate|property[- ]listing)\b/i.test(headline) && propertyServices.test(lead)))) return false;

  return true;
}

function managementMediaSignal(text) {
  // Media industry metadata and executives quoted in a release are insufficient.
  return /\b(?:media|broadcast(?:ing)?|radio|television|tv|podcasts?|newspapers?|journalism|newsrooms?|publishing|publishers?|record labels?|music|film studios?|movie studios?|production group|production company|advertising|adtech|ad sales|media buying|media planning|cumulus|audacy|siriusxm|iheartradio|tegna|nexstar|scripps|monks|ansira|qorvis)\b/i.test(text) &&
    !/\b(?:entertainment software|video game|gaming|crypto|cryptocurrency)\b/i.test(text);
}

function studentMediaSignal(release, summary) {
  // Keep publisher names and background mentions out of the student-media decision.
  const subtitle = Array.isArray(release.sub_title) ? release.sub_title.join(" ") : release.sub_title || "";
  const headline = normalize(`${release.title || ""} ${subtitle}`);
  const lead = normalize(summary.replace(/<[^>]*>/g, " ")).trim().slice(0, 1000);
  const campusMedia = /\b(?:(?:student|campus|college|university|school) (?:media|journalis(?:m|ts?)|reporters?|reporting|newsrooms?|newspapers?|radio|television|broadcasting|podcasts?|filmmakers?)|(?:school|college|department) of (?:journalism|mass communications?|media(?: studies)?))\b/i;
  const mediaField = /\b(?:journalism|broadcast(?:ing| engineering)?|radio|television|podcasting|digital media|media studies|public relations|communications industry|mass communications?|strategic communications?|advertising|digital marketing|filmmaking|film production|audio production|video production|music industry)\b/i;
  const opportunity = /\b(?:scholarships?|fellowships?|internships?|training|courses?|concentrations?|degrees?|curriculum|majors?|class(?:es)?|workshops?|mentorships?|programs?)\b/i;
  const studentContext = /\b(?:students?|schools?|colleges?|campus|universit(?:y|ies)|undergraduates?|graduates?|education|aspiring)\b/i;
  const mediaTraining = (text) => mediaField.test(text) && opportunity.test(text) &&
    (studentContext.test(text) || studentContext.test(headline));

  return campusMedia.test(headline) || mediaTraining(headline) ||
    (studentContext.test(headline) || opportunity.test(headline)) &&
    lead.split(/(?<=[.!?])\s+/).some((sentence) => campusMedia.test(sentence) || mediaTraining(sentence));
}
