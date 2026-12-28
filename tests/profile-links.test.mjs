import {test} from "node:test";
import assert from "node:assert/strict";
import ts from "typescript";
import {readFileSync} from "node:fs";
const source = readFileSync(new URL("../src/lib/profileLinks.ts", import.meta.url),"utf8");
const compiled = ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2020}});
const {approvedWork,clipUrl} = await import("data:text/javascript;base64," + Buffer.from(compiled.outputText).toString("base64"));

test("only approved, complete, safe cards are visible, capped at three",()=>{
  const card={role:"DJ",description:"See upcoming sets",action:"Shows",href:"https://example.org/events"};
  const raw=JSON.stringify([null,{}, {...card,href:"javascript:void(0)"},card,card,card,card]);
  assert.deepEqual(approvedWork(undefined,raw),[]);
  assert.deepEqual(approvedWork("no",raw),[]);
  assert.deepEqual(approvedWork("yes","{"),[]);
  assert.deepEqual(approvedWork("Yes",raw),[card,card,card]);
});

test("direct performance links drop tracking and reject unrelated URLs",()=>{
  assert.equal(clipUrl("https://www.instagram.com/reel/ABC_1/?igsh=x"),"https://www.instagram.com/reel/ABC_1/");
  assert.equal(clipUrl("https://youtube.com/watch?v=ABCDEFGHIJK&t=1"),"https://youtu.be/ABCDEFGHIJK");
  assert.equal(clipUrl("https://www.tiktok.com/@test/video/123"),"https://www.tiktok.com/@test/video/123");
  for(const raw of ["javascript:void(0)","https://instagram.com.evil.com/p/a","https://instagram.com/user","https://a@youtube.com/shorts/ABCDEFGHIJK"])assert.equal(clipUrl(raw),undefined);
});
