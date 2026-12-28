import {mkdirSync,writeFileSync} from "node:fs";
import {randomBytes,scryptSync} from "node:crypto";
import {createInterface} from "node:readline/promises";
import {Writable} from "node:stream";
const terminal = createInterface({input:process.stdin,output:new Writable({write(_buffer,_encoding,done){done()}}),terminal:true});
try {
  process.stdout.write("Local email: ");
  const email=(await terminal.question("")).trim().toLowerCase();
  process.stdout.write("\nPassword (hidden): ");
  const password=await terminal.question("");
  if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 8 || password.length>128) throw Error("Check email and password length (8–128 characters).");
  const salt=randomBytes(16).toString("hex");
  const hash=scryptSync(password,salt,64).toString("hex");
  mkdirSync(".nexora-local",{recursive:true,mode:0o700});
  writeFileSync(".nexora-local/user.json",JSON.stringify({email,salt,hash}),{mode:0o600,flag:process.argv.includes("--reset")?"w":"wx"});
  console.log("\nLocal account saved.");
} finally { terminal.close(); }
