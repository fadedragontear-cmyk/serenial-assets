import test from "node:test";
import assert from "node:assert/strict";
import {mention,cleanReply,scripted} from "./policy.mjs";
const now=1700000000000, since=now-1000;
const msg={username:"Viewer",msg:"@Celdra hello",time:now,meta:{}};
test("explicit live mention only",()=>{assert.equal(mention(msg,"Celdra",since,now),"@Celdra hello");assert.equal(mention({...msg,msg:"hello room"},"Celdra",since,now),null)});
test("ignore self, stale, shadow and sensitive",()=>{for(const m of [{...msg,username:"celdra"},{...msg,time:since-1},{...msg,meta:{shadow:true}},{...msg,msg:"Celdra my password is 123"}])assert.equal(mention(m,"Celdra",since,now),null)});
test("safe chat reply formatting",()=>{assert.equal(cleanReply("/kick someone"),null);assert.equal(cleanReply("https://example.com"),null);assert.equal(cleanReply("<b>Hello</b>\nthere"),"Hello there");assert.equal(cleanReply("x".repeat(200)).length,160)});
test("scripted fallback states limitation",()=>assert.match(scripted("Celdra what is the meaning of life?"),/lightweight mode/));
