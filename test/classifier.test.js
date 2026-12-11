import test from "node:test";
import assert from "node:assert/strict";
import { classifyRelease } from "../src/classifier.js";

test("excludes corporate promotions that mention higher education only in background", () => {
  const result = classifyRelease({
    title: "Syska Hennessy Promotes Three Senior Staff Members",
    company: ["Syska Hennessy Group"],
    summary: "The international engineering firm has promoted three senior staff members. Its staff have extensive career experience serving higher education clients."
  });
  assert.ok(!result.categories.includes("college"));
});

test("keeps campus media personnel news and excludes general scholarships", () => {
  const scholarship = classifyRelease({title: "Applications Now Open for The Storage Center's Fall 2026 Space to Succeed Scholarship", summary: "Three awards support college students pursuing their education and careers."});
  const appointment = classifyRelease({title: "University Names New Student Newspaper Adviser", summary: "The student journalism program supports college students pursuing careers in media."});
  assert.ok(!scholarship.categories.includes("college"));
  assert.ok(appointment.categories.includes("college"));
});

test("does not use unrelated late boilerplate to qualify a college release", () => {
  const result = classifyRelease({title: "Engineering Company Launches New Office", summary: "A new commercial engineering office opened. ".repeat(40) + "The company serves higher education clients and offers career development."});
  assert.ok(!result.categories.includes("college"));
});

test("classifies a radio executive appointment as radio and management", () => {
  const result = classifyRelease({ title: "Audacy Names New Vice President for Its Radio Stations", company: ["Audacy"], industry: ["RAD"] });
  assert.ok(result.categories.includes("radio"));
  assert.ok(result.categories.includes("management"));
});

test("does not classify a generic consumer streaming promotion", () => {
  const result = classifyRelease({ title: "Holiday Gift Guide Offers Limited-Time Discount on Streaming Device" });
  assert.deepEqual(result.categories, []);
  assert.equal(result.excluded, true);
});

test("classifies television station programming", () => {
  const result = classifyRelease({ title: "Gray Media Television Station Launches New Local Newscast", industry: ["TVN"] });
  assert.ok(result.categories.includes("television"));
});

test("classifies a television personnel departure using company and industry", () => {
  const result = classifyRelease({ title: "FOX NEWS MEDIA PARTS WAYS WITH MARIA BARTIROMO", company: ["Fox News Network, LLC"], industry: ["TVN", "PUB", "ENT"] });
  assert.ok(result.categories.includes("television"));
});

test("does not classify generic corporate management news", () => {
  const result = classifyRelease({ title: "Memorial Healthcare System Names Shane Strum President & CEO" });
  assert.deepEqual(result.categories, []);
  assert.equal(result.review, false);
});

test("does not classify generic investor events as management or tradeshow", () => {
  const result = classifyRelease({ title: "Cellebrite Announces Upcoming Investor Events in September" });
  assert.deepEqual(result.categories, []);
  assert.equal(result.excluded, true);
});

test("does not classify a securities lawsuit as advertising", () => {
  const result = classifyRelease({ title: "Hims & Hers Shareholders Have Opportunity to Lead Securities Fraud Lawsuit", industry: ["ADV"] });
  assert.deepEqual(result.categories, []);
  assert.equal(result.excluded, true);
});

test("sends a genuinely media-related borderline story to review", () => {
  const result = classifyRelease({ title: "Company Announces Agreement for Its Broadcasting Division", industry: ["PUB"] });
  assert.deepEqual(result.categories, []);
  assert.equal(result.review, true);
});

test("ignores unrelated media brands mentioned only in body boilerplate", () => {
  const result = classifyRelease({ title: "Audacy Names New Leader for Radio Stations", company: ["Audacy"], body: "The company also creates podcasts and provides digital advertising services." });
  assert.ok(result.categories.includes("radio"));
  assert.ok(!result.categories.includes("podcast"));
  assert.ok(!result.categories.includes("advertising"));
});

test("classifies an advertising appointment", () => {
  const result = classifyRelease({ title: "Audio Advertising Platform Names New Vice President of Ad Sales", industry: ["ADV"] });
  assert.ok(result.categories.includes("advertising"));
  assert.ok(result.categories.includes("management"));
});

test("classifies broadcast technology launches as engineering", () => {
  const result = classifyRelease({ title: "Company Launches New Broadcast Automation and Playout System", industry: ["BRD"] });
  assert.ok(result.categories.includes("engineering"));
});

test("does not classify generic chip engineering as broadcast engineering", () => {
  const result = classifyRelease({ title: "Silicon Labs Opens New Austin Innovation Center with Support from Texas CHIPS Act", industry: ["TEQ"] });
  assert.deepEqual(result.categories, []);
});

test("classifies NAB Show announcements as tradeshow", () => {
  const result = classifyRelease({ title: "Company to Debut New Camera System at NAB Show", industry: ["BRD"] });
  assert.ok(result.categories.includes("tradeshow"));
});

test("does not treat a generic financial conference as a tradeshow", () => {
  const result = classifyRelease({ title: "Bank CEO to Speak at Global Financial Services Conference" });
  assert.deepEqual(result.categories, []);
});

test("classifies a music-industry legal story as entertainment", () => {
  const result = classifyRelease({ title: "Music Artists File Lawsuit Against AI Music-Generation Platform", industry: ["MUS", "ENT"] });
  assert.ok(result.categories.includes("entertainment"));
});

test("excludes generic marketing software and campaigns without a media connection", () => {
  const product = classifyRelease({ title: "Storiad Introduces the Author Marketing OS", industry: ["ADV", "SMD"] });
  const promotion = classifyRelease({ title: "AARP Launches Staycation Campaign", industry: ["ADV", "ENT"] });
  assert.ok(!product.categories.includes("advertising"));
  assert.deepEqual(promotion.categories, []);
});

test("classifies a reality series as television and entertainment", () => {
  const result = classifyRelease({ title: "Tattoo Review Reality Series Expands to Four Platforms", industry: ["TVN", "ENT"] });
  assert.ok(result.categories.includes("television"));
  assert.ok(result.categories.includes("entertainment"));
});

test("does not classify a hotel's film festival promotion as entertainment", () => {
  const result = classifyRelease({ title: "Four Seasons Hotel Sets the Scene for International Film Festival", company: ["Four Seasons Hotels and Resorts"], industry: ["FLM", "ENT"] });
  assert.deepEqual(result.categories, []);
});

test("does not classify a hospitality leadership forum as entertainment", () => {
  const result = classifyRelease({
    title: "Hospitality Group Announces Leadership Forum Bringing Together Tourism, Sports and Entertainment Leaders",
    industry: ["ENT"]
  });
  assert.deepEqual(result.categories, []);
});

test("does not classify a bank marketing executive as advertising or management", () => {
  const result = classifyRelease({
    title: "Huntington Bank Names Chief Marketing and Digital Products Officer",
    industry: ["ADV", "FIN"]
  });
  assert.deepEqual(result.categories, []);
});

test("does not classify an unrelated conference as a tradeshow", () => {
  const result = classifyRelease({
    title: "Rent-to-Own Industry Leaders Donate Furniture Following National Conference",
    summary: "The annual trade show brought exhibitors together."
  });
  assert.deepEqual(result.categories, []);
});

test("classifies IBC broadcast technology as engineering and tradeshow", () => {
  const result = classifyRelease({
    title: "Actus Digital Unveils the Future of Broadcast Monitoring at IBC2026",
    industry: ["BRD", "MLM"]
  });
  assert.ok(result.categories.includes("engineering"));
  assert.ok(result.categories.includes("tradeshow"));
});

test("classifies explicit podcast launches", () => {
  const result = classifyRelease({
    title: "Martin Guitar Launches a New Artist-Focused Podcast",
    industry: ["RAD", "ENT"]
  });
  assert.ok(result.categories.includes("podcast"));
});

test("classifies television broadcast partnerships", () => {
  const result = classifyRelease({
    title: "World Team Tennis Announces Broadcast Partnership with USA Sports",
    industry: ["TVN", "ENT"]
  });
  assert.ok(result.categories.includes("television"));
});

test("excludes non-editorial media-company financing releases", () => {
  const notes = classifyRelease({ title: "Tencent Music Entertainment Group Announces Notes Offering", industry: ["MUS", "ENT"] });
  const credit = classifyRelease({ title: "Corus Entertainment Provides Update Regarding Credit Facility", industry: ["TVN", "ENT"] });
  assert.equal(notes.excluded, true);
  assert.equal(credit.excluded, true);
});

test("does not classify consumer brand entertainment promotions", () => {
  const result = classifyRelease({
    title: "Decoy Wines Expands Emmy Awards Season Partnership",
    industry: ["ENT", "FLM"]
  });
  assert.deepEqual(result.categories, []);
});

test("classifies TV-branded services when Cision confirms the television industry", () => {
  const result = classifyRelease({
    title: "Company Sets Subscriber and Audience Growth Targets for IDILIO TV",
    industry: ["TVN", "MLM"]
  });
  assert.ok(result.categories.includes("television"));
});

test("classifies digital-media consortium launches", () => {
  const result = classifyRelease({
    title: "Local Media Consortium Launches AI Accelerator",
    industry: ["PUB"]
  });
  assert.ok(result.categories.includes("digital"));
});

test("does not classify media-adjacent product promotions as television", () => {
  const television = classifyRelease({ title: "LG Introduces an Award-Winning AI TV Experience", industry: ["TVN"] });
  const gala = classifyRelease({ title: "Emmy-Winning Journalist to Host Tennis Gala", industry: ["TVN", "ENT"] });
  assert.deepEqual(television.categories, []);
  assert.deepEqual(gala.categories, []);
});

test("does not classify generic conferences as tradeshows even for media companies", () => {
  const podcast = classifyRelease({
    title: "Podcast Celebrates 300 Episodes",
    summary: "The host previously spoke at a summit.",
    industry: ["RAD", "ENT"]
  });
  assert.ok(podcast.categories.includes("podcast"));
  assert.ok(!podcast.categories.includes("tradeshow"));
});

test("uses a named media show found in the summary", () => {
  const result = classifyRelease({
    title: "Comcast Technology Solutions Unveils New Video AI Applications",
    summary: "The company will demonstrate the applications at IBC Show 2026.",
    industry: ["BRD", "TVN"]
  });
  assert.ok(result.categories.includes("tradeshow"));
});


test("advertising feed requires media relevance", () => {
  for (const title of [
    "VUE Health Named Healthcare Advertising Agency of the Year 2026",
    "1932 Cadillac Limousine and 1964 Chevy Impala Take Top-Lot Honors at Morphy's Automobilia, Petroliana & Advertising Auction Held October 4",
    "Healthcare Advertising Agency Wins Workplace Award",
    "Marketing Agency Names New Chief Executive Officer",
    "Retailer Opens New Store",
    "Company Launches SEO Strategy Service"
  ]) assert.ok(!classifyRelease({title, industry: ["ADV"], summary: "We provide digital advertising and media buying services."}).categories.includes("advertising"), title);
  for (const title of [
    "Retailer Launches National Advertising Campaign Across Radio and Television",
    "Brand Expands Podcast Sponsorship Campaign",
    "Media Agency Wins National Retailer's Media Buying Account",
    "Report Forecasts Advertising Spending Growth",
    "Company Launches New Advertising Attribution Platform",
    "Broadcaster Expands Ad Sales Partnership",
    "Brand Launches Super Bowl Campaign"
  ]) assert.ok(classifyRelease({title}).categories.includes("advertising"), title);
});

test("excludes competing employment service promotions from every feed", () => {
  for (const title of [
    "Vensure Launches Fully Managed Background Casting Services, Delivering Reliable Nationwide Support For Film and Television Productions",
    "Company Launches Job Board for Radio and Television",
    "Recruiting Platform Expands Into Podcast and Digital Media Careers",
    "Staffing Agency Announces New Film Production Services",
    "Company Introduces Talent Placement Service for Student Media",
    "New Hiring Marketplace Supports Advertising Agencies"
  ]) {
    const result = classifyRelease({title, industry: ["ENT", "TVN", "RAD", "ADV"]});
    assert.deepEqual(result.categories, [], title);
    assert.equal(result.excluded, true, title);
    assert.equal(result.review, false, title);
  }
});

test("preserves employer hiring, internships and workforce reporting", () => {
  for (const title of [
    "Audacy Radio Stations Announce Hiring for New Local Newsroom",
    "University Launches Student Media Internship Program",
    "Television Stations Expand Workforce Training",
    "Report Finds Radio Industry Employment Growth"
  ]) {
    assert.equal(classifyRelease({title}).excluded, false, title);
  }
  assert.equal(classifyRelease({
    title: "Gray Media Television Station Launches Local Newscast",
    summary: "The company uses staffing services and a recruiting platform.",
    body: "About the company: offers a job board."
  }).excluded, false);
});

test("engineering requires broadcast relevance rather than financial transmitter terminology or metadata", () => {
  for (const release of [
    {title: "Alchemy Pay Secures Mississippi Money Transmitter License, Expanding U.S. Regulatory Coverage to 20 States", industry: ["FNT", "ICO", "BLN", "CPR", "FIN"]},
    {title: "Company Launches New Industrial Transmitter"},
    {title: "Company Launches New Platform", industry: ["BRD"], summary: "Our broadcast technology clients are growing."},
    {title: "Crypto Company Expands Money Transmission Network", industry: ["BRD"], summary: "Uses a transmitter."}
  ]) assert.ok(!classifyRelease(release).categories.includes("engineering"), release.title);
  for (const title of [
    "Company Launches New FM Radio Transmitter",
    "Broadcaster Installs New Broadcast Automation System",
    "Studio Introduces New Audio Console",
    "Company Launches Video Codec for Remote Production",
    "Company Debuts Camera System at NAB Show"
  ]) assert.ok(classifyRelease({title}).categories.includes("engineering"), title);
});

test("management requires a primary leadership event at a media organization", () => {
  for (const title of [
    "FOX NEWS CHANNEL'S JESSE WATTERS TO HOST TOWN HALL WITH VICE PRESIDENT JD VANCE",
    "#1 Bestselling Author Julia Cameron Set to Release Debut Book of Poetry with Andrews McMeel Publishing",
    "Tractor Beverage Company Names Clay Lichterman SVP of Sales",
    "JEFFREY STEELE TO BE HONORED WITH BMI ICON AWARD AT THE BMI COUNTRY AWARDS",
    "FOX NEWS MEDIA EXPANDS PODCAST PORTFOLIO WITH NEW ORIGINAL SHOW",
    "Work With Your Handz Joins CertainPath Partner Network as Recruiting Partner for Home-Service Contractors",
    "Keyfactor Appoints Former CEO to Board of Directors",
    "CampusWorks Names New CEO"
  ]) assert.ok(!classifyRelease({title, industry: ["PUB", "ENT"], summary: "The announcement was made by the Chief Executive Officer and Vice President."}).categories.includes("management"), title);
  for (const title of [
    "Audacy Names New Vice President for Its Radio Stations",
    "Universal Music Group Appoints Senior Vice President",
    "Best Version Media Names Next CEO",
    "Ansira Appoints Chief Media Officer",
    "Creative Currency Acquires Launch Media",
    "Hearst Media Production Group Promotes Executive Vice President",
    "Monks Announces Executive Appointments",
    "Television Station General Manager Resigns"
  ]) assert.ok(classifyRelease({title}).categories.includes("management"), title);
});

test("actor does not match unrelated company names or contractors", () => {
  for (const title of ["Tractor Beverage Company Names Sales Leader", "Keyfactor Appoints CEO", "Contractors Announce Partnership"]) {
    const result = classifyRelease({title});
    assert.equal(result.review, false, title);
    assert.deepEqual(result.categories, [], title);
  }
});

test("radio excludes two-way and land-mobile communications while preserving broadcasting", () => {
  for (const title of [
    "Haloid Poll: Majority of Public Safety and Commercial Radio Administrators Would Consider Starlink Integration With LMR Two-Way Radio Networks, but Disruption Unlikely",
    "Company Launches Two-Way Radio Network",
    "Land Mobile Radio Provider Expands Public Safety Coverage",
    "Company Introduces Walkie-Talkie Radio System",
    "Amateur Radio Club Launches New Program",
    "Company Expands Push-to-Talk Radio Services"
  ]) assert.ok(!classifyRelease({title, industry: ["RAD"]}).categories.includes("radio"), title);
  for (const title of [
    "Audacy Radio Stations Launch New Local Programming",
    "Broadcast Radio Network Expands Coverage",
    "Radio Stations Upgrade Two-Way Radio Communications for Newsroom Teams"
  ]) assert.ok(classifyRelease({title, industry: ["RAD"]}).categories.includes("radio"), title);
});

test("TV excludes shopping and retail livestream promotions", () => {
  for (const title of [
    "JTV Deepens Strategic Partnership with TikTok Shop, Unveils Weeklong Grand Opening Event Featuring Expanded Live Programming, Creator Collaborations and Giveaways",
    "QVC Announces Live Shopping Event and Giveaways",
    "Jewelry Television Expands TikTok Shop Livestream Programming"
  ]) assert.ok(!classifyRelease({title, industry: ["TVN"], company: ["Jewelry Television"]}).categories.includes("television"), title);
  for (const title of [
    "Gray Media Television Stations Launch Local Newscasts",
    "Television Network Announces New Distribution Partnership",
    "QVC Television Network Names New President",
    "Company Acquires Television Shopping Network"
  ]) assert.ok(classifyRelease({title, industry: ["TVN"]}).categories.includes("television"), title);
});

test("college excludes unrelated career pipelines and field-specific scholarships", () => {
  for (const release of [
    {title: "Oklahoma Primary Aluminum and Tulsa Innovation Labs Host Workforce Development Workshop", summary: "Higher education leaders align curriculum and build employment pathways for college students."},
    {title: "College Promise and Los Angeles Community College District to Convene National Leaders at 2026 Careers Institute", summary: "Higher education leaders connect college students to high-demand careers and regional workforce programs."},
    {title: "Applications Open for Nursing Scholarships", summary: "College students pursuing nursing careers can apply."},
    {title: "Engineering Scholarship Applications Open", summary: "Financial aid for university students pursuing a degree in engineering."}
  ]) assert.ok(!classifyRelease(release).categories.includes("college"), release.title);
});

test("college retains media scholarships and career opportunities", () => {
  for (const release of [
    {title: "University Launches Journalism Scholarship", summary: "College students pursuing careers in journalism receive financial aid."},
    {title: "College Radio Launches Workforce Training Program", summary: "Students build broadcasting careers."}
  ]) assert.ok(classifyRelease(release).categories.includes("college"), release.title);
});

test("Student Buzz excludes school health care and keeps student reporting about it", () => {
  const release = {
    title: "Alaska Department of Health Announces Program to Expand Rural Youth Mental Health Care and Strengthen School-Based Support",
    sub_title: "New initiative will connect students with Alaska-licensed clinicians through virtual care",
    summary: "School districts will coordinate services and access Medicaid funding to sustain student mental health support."
  };
  assert.ok(!classifyRelease(release).categories.includes("college"));
  assert.ok(classifyRelease({
    title: "Student Journalists Investigate Access to Rural Youth Mental Health Care"
  }).categories.includes("college"));
});

test("Student Buzz excludes faith-based education promotion without a media focus", () => {
  assert.ok(!classifyRelease({
    title: "Beyond the Classroom: Ribāt University Builds Pathways for Muslim Women",
    summary: "The university expands access to higher education rooted in Islamic scholarship."
  }).categories.includes("college"));
  assert.ok(classifyRelease({
    title: "Faith-Based University Launches Student Journalism Program"
  }).categories.includes("college"));
});
