import { test } from "node:test";
import assert from "node:assert/strict";
import { titles,questions,chooseLine } from "../src/greetings.ts";
test("Home has 100 distinct titles and 50 prompts without consecutive repeats",()=>{
 const data=new Map();
 globalThis.sessionStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 for(const [lines,n] of [[titles,100],[questions,50]]){
   assert.equal(new Set(lines).size,n);
   for(let i=0;i<300;i++){
     const last=data.get("previous");
     assert.notEqual(chooseLine(lines,"previous"),last);
   }
 }
});
