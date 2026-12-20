import { createServer } from "node:http";
import { createReadStream, statSync } from "node:fs";
import { join, resolve, extname, sep } from "node:path";
const root=resolve("out");
const types={".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8",".json":"application/json",".txt":"text/plain; charset=utf-8",".svg":"image/svg+xml",".ttf":"font/ttf",".woff2":"font/woff2",".ico":"image/x-icon",".png":"image/png"};
const port=Number(process.env.PORT)||3000;
const server=createServer((req,res)=>{
  try{
    const pathname=decodeURIComponent(new URL(req.url??"/","http://localhost").pathname);
    let file=resolve(root,"."+pathname);
    if(file!==root&&!file.startsWith(root+sep)){res.writeHead(403).end("Forbidden");return;}
    if(statSync(file).isDirectory())file=join(file,"index.html");
    const info=statSync(file);
    if(!info.isFile())throw new Error("Not a file");
    res.writeHead(200,{"Content-Type":types[extname(file)]??"application/octet-stream","Content-Length":info.size});
    if(req.method==="HEAD")res.end();else createReadStream(file).pipe(res);
  }catch{
    res.writeHead(404,{"Content-Type":"text/html; charset=utf-8"});
    const path=join(root,"404.html"); try{statSync(path);createReadStream(path).pipe(res);}catch{res.end("Not found. Run npm run build first.");}
  }
});
server.listen(port,()=>console.log(`UntilBase production build: http://localhost:${port}`));
