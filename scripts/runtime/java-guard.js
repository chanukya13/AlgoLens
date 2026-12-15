// Only permit reads of the packaged compiler files, even for java.io calls.
{
  const get = self.fetch.bind(self);
  const assets = ["compiler.wasm","compiler.wasm-deobfuscator.wasm","compile-classlib-teavm.bin","runtime-classlib-teavm.bin"]
    .map(file=>new URL(file,self.location.href).href);
  self.fetch = async url => {
    if (!assets.includes(String(url))) throw new Error("File access outside the Java runtime is disabled.");
    const response = await get(url, {credentials:"omit"});
    if(!response.ok) throw new Error("Could not load the Java compiler. Check your connection and retry.");
    return String(url).endsWith(".wasm") ? new Response(response.body,{headers:{"Content-Type":"application/wasm"}}) : response;
  };
}
