import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
import vm from "node:vm";
import ts from "typescript";

const source = readFileSync("src/components/v2/MySingHubTemplate.tsx", "utf8");
const component = source.slice(source.indexOf("function UpcomingSingerTools("));
const analytics = readFileSync("src/lib/analytics.ts", "utf8");
const compile = code => ts.transpileModule(code, {compilerOptions: {
  module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX
}}).outputText;

function fixture(hostname, signedIn, blocked = false) {
  const events = [];
  const window = {
    location: {hostname, pathname:"/account", search:"", href:"https://" + hostname + "/account"},
    localStorage: {getItem(){if(blocked) throw Error("blocked"); return null;}},
    gtag(...args){if(args[0] === "event") events.push(args);}
  };
  const exports = {};
  vm.runInNewContext(compile(analytics), {exports,window,URL,URLSearchParams,document:{referrer:"",querySelector:()=>null}});
  let open = false;
  const jsx = (type, props) => ({type, props});
  const render = vm.runInNewContext(compile(component + "\nUpcomingSingerTools;"), {
    require:()=>({jsx,jsxs:jsx}), exports:{}, trackEvent: exports.trackEvent,
    useState:initial=>[open || initial, value=>{open=value;}]
  });
  function check(expected) {
    const [heading, details] = render({signedIn}).props.children;
    const button = heading.props.children.props;
    assert.equal(button["aria-expanded"],expected);
    assert.equal(button["aria-controls"],details.props.id);
    assert.equal(details.props.hidden,!expected);
    return button.onClick;
  }
  check(false)();
  check(true)();
  check(false);
  return events;
}

test("only opening sends a Singer Tools event, segmented without personal identifiers",()=>{
  for(const signedIn of [true,false]){
    const events = fixture("singhub.app",signedIn);
    assert.equal(events.length,1);
    assert.equal(events[0][1],"singer_tools_open");
    assert.deepEqual({...events[0][2]}, {source:"mysinghub",account_state:signedIn?"member":"guest",page_location:"https://singhub.app/account"});
  }
});

test("preview and blocked storage allow toggling without recording events",()=>{
  assert.deepEqual(fixture("preview.vercel.app",true),[]);
  assert.deepEqual(fixture("singhub.app",false,true),[]);
});
