import test from "node:test";
import assert from "node:assert/strict";
import {selectEndpoint,discoverEndpoint} from "./connection.mjs";
test("accepts verified secure host and preserves path",()=>assert.equal(selectEndpoint({servers:[{secure:true,url:"https://s1.cytu.be:443/socket"}]}).href,"https://s1.cytu.be/socket"));
test("rejects non-CyTube, insecure, spoofed and credentialed endpoints",()=>{for(const url of ["http://cytu.be","https://cytu.be.evil.example","https://evilcytu.be","https://user:pass@cytu.be","https://cytu.be/?token=x"])assert.throws(()=>selectEndpoint({servers:[{secure:true,url}]}));assert.throws(()=>selectEndpoint({servers:[{secure:false,url:"https://cytu.be"}]}))});
test("selects next valid secure server",()=>assert.equal(selectEndpoint({servers:[{secure:true,url:"https://example.com"},{secure:true,url:"https://cytu.be"}]}).origin,"https://cytu.be"));
test("discovery uses public endpoint with redirects disabled",async()=>{const result=await discoverEndpoint("serenial",async(url,opts)=>{assert.equal(url,"https://cytu.be/socketconfig/serenial.json");assert.equal(opts.redirect,"error");return {ok:true,json:async()=>({servers:[{secure:true,url:"https://cytu.be"}]})}});assert.equal(result.origin,"https://cytu.be");await assert.rejects(()=>discoverEndpoint("another-room",()=>{throw Error("Should not call network")}))});
