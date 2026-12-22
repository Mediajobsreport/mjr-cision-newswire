const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
// The repository is ESM; run the browser IIFE in an isolated CommonJS-like test context.
const context = {module:{exports:{}}, URL, URLSearchParams, Set, Map};
vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../buzz-outbound-utm-v1.0.0.js'),'utf8'), context);
const {tag, campaignFor, wrappedDestination, processContent}=context.module.exports;
const routes={advertising:'advertising',college:'student',digital:'digital',engineering:'engineering',entertainment:'entertainment',management:'management',podcast:'podcast',radio:'radio',tv:'television',ai:'ai'};
for (const [route, name] of Object.entries(routes)) test(route+' campaign',()=>{
  const c=campaignFor('www.mediajobsreport.com','/'+route+'_news','?release=1');
  assert.equal(c,name+'_buzz');
  assert.equal(tag('https://example.com/story',c),'https://example.com/story?utm_source=mediajobsreport&utm_medium=referral&utm_campaign='+c);
});
test('only exact Buzz routes; prep, ordinary articles, old trade shows and other hosts excluded',()=>{
  for(const path of ['/wednesday-prep','/mjr-prep','/articles/a','/tradeshow_news','/ai_news/foo','/ai_news-other','/'])assert.equal(campaignFor('www.mediajobsreport.com',path,''),null);
  assert.equal(campaignFor('other.example','/ai_news',''),null);
  assert.equal(campaignFor('mediajobsreport.com','/ai_news/','?printpage=1'),null);
});
test('preserve original query encoding, fragments and idempotence',()=>{
  const raw='https://example.com/content?id=A%20B&lang=en#chapter';
  const result=tag(raw,'ai_buzz');
  assert.equal(result,'https://example.com/content?id=A%20B&lang=en&utm_source=mediajobsreport&utm_medium=referral&utm_campaign=ai_buzz#chapter');
  assert.equal(tag(result,'ai_buzz'),null);
});
const blocked=[
  '/ai_news?release=1','https://mediajobsreport.com/a','https://jobs.mediajobsreport.com/a','https://example.com/a?utm_source=other','https://example.com/a?gclid=abc','https://example.com/a?fbclid=abc','https://example.com/a?sig=abc','https://example.com/a?token=abc','https://example.com/checkout','https://example.com/subscribe','https://example.com/p.pdf','https://example.com/a?ref=partner','https://go.example.com/1','https://bit.ly/a','https://nam11.safelinks.protection.outlook.com/?url=https://example.com','https://example.com/login/reset','https://example.com/redirect','https://prnewswire.com/news-releases/test','https://edge.prnewswire.com/c/link/?o=1&h=1&u=https%3A%2F%2Fexample.com','https://www.cision.com/','https://127.0.0.1/story','https://user:pass@example.com/story','https://example.com:8080/story','javascript:alert(1)','mailto:user@example.com','https://example.com/%6cogin','https://example.com/link%20name?unknown=x','https://example.com\\@evil.com/a'
];
for(const raw of blocked)test('skip '+raw,()=>assert.equal(tag(raw,'ai_buzz'),null));
const wrapper='https://edge.prnewswire.com/c/link/?t=0&l=en&o=4841307-1&h=3981939388&u=https%3A%2F%2Fwww.magnific.com%2Fhollywood-and-ai&a=report';
test('Cision wrapper never changed, eligible companion URL extracted',()=>{
  assert.equal(tag(wrapper,'ai_buzz'),null);
  assert.equal(wrappedDestination(wrapper),'https://www.magnific.com/hollywood-and-ai');
  assert.equal(wrappedDestination(wrapper+'&u=https%3A%2F%2Fevil.com'),null);
  assert.equal(wrappedDestination(wrapper.replace('edge.prnewswire.com','edge.prnewswire.com.example.com')),null);
  assert.equal(wrappedDestination(wrapper.replace('hollywood-and-ai','login')),null);
  assert.equal(wrappedDestination(wrapper.replace('hollywood-and-ai','hollywood-and-ai%3Futm_source%3Dother')),null);
});
function node(tag, attrs={}){return {tag,attrs,children:[],hasAttribute(k){return k in this.attrs},getAttribute(k){return this.attrs[k]??null},setAttribute(k,v){this.attrs[k]=v},closest(){return null},appendChild(n){this.children.push(n)}}}
test('article processing preserves original wrapped links, direct links tracked, duplicates avoided and list no double append',()=>{
  context.document={createElement:node};
  const a=node('a',{href:wrapper}), b=node('a',{href:wrapper}), d=node('a',{href:'https://example.com/story'}), internal=node('a',{href:'/ai_news?release=1'}), excluded=node('a',{href:'https://example.com/ignore','data-mjr-no-utm':''});
  const content=node('div');content.querySelectorAll=()=>[a,b,d,internal,excluded];
  processContent(content,'ai_buzz'); processContent(content,'ai_buzz');
  assert.equal(a.attrs.href,wrapper);assert.equal(b.attrs.href,wrapper);
  assert.match(d.attrs.href,/utm_campaign=ai_buzz$/);
  assert.equal(internal.attrs.href,'/ai_news?release=1');assert.equal(excluded.attrs.href,'https://example.com/ignore');
  assert.equal(content.children.length,1);
  assert.equal(content.children[0].children[1].children.length,1);
  assert.equal(content.children[0].children[1].children[0].children[0].attrs.href,'https://www.magnific.com/hollywood-and-ai?utm_source=mediajobsreport&utm_medium=referral&utm_campaign=ai_buzz');
});
