const { spawn } = require("child_process");
const fs = require("fs");

async function main() {
  const chrome = spawn("/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", [
    "--headless=new",
    "--remote-debugging-port=9229",
    "--window-size=1440,900",
    "--disable-gpu",
    "--no-sandbox"
  ]);

  let wsUrl = null;
  for (let i = 0; i < 30; i++) {
    await new Promise(r => setTimeout(r, 200));
    try {
      const res = await fetch("http://127.0.0.1:9229/json/version");
      const data = await res.json();
      wsUrl = data.webSocketDebuggerUrl;
      if (wsUrl) break;
    } catch (e) {}
  }

  if (!wsUrl) {
    chrome.kill();
    throw new Error("Could not connect to Chrome debugging port");
  }

  const ws = new WebSocket(wsUrl);
  let id = 1;
  const callbacks = new Map();
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && callbacks.has(msg.id)) {
      callbacks.get(msg.id)(msg.result, msg.error);
      callbacks.delete(msg.id);
    }
  };
  await new Promise((res) => ws.onopen = res);

  const send = (method, params = {}) => {
    return new Promise((resolve, reject) => {
      const reqId = id++;
      callbacks.set(reqId, (result, error) => {
        if (error) reject(error);
        else resolve(result);
      });
      ws.send(JSON.stringify({ id: reqId, method, params }));
    });
  };

  const target = await send("Target.createTarget", { url: "about:blank" });
  const pageWs = new WebSocket(`ws://127.0.0.1:9229/devtools/page/${target.targetId}`);
  await new Promise((res) => pageWs.onopen = res);

  let pageId = 1;
  const pageCallbacks = new Map();
  pageWs.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pageCallbacks.has(msg.id)) {
      pageCallbacks.get(msg.id)(msg.result, msg.error);
      pageCallbacks.delete(msg.id);
    }
  };

  const pageSend = (method, params = {}) => {
    return new Promise((resolve, reject) => {
      const reqId = pageId++;
      pageCallbacks.set(reqId, (result, error) => {
        if (error) reject(error);
        else resolve(result);
      });
      pageWs.send(JSON.stringify({ id: reqId, method, params }));
    });
  };

  await pageSend("Page.enable");
  await pageSend("Runtime.enable");
  await pageSend("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 900,
    deviceScaleFactor: 2,
    mobile: false
  });

  console.log("Navigating to http://localhost:3000...");
  await pageSend("Page.navigate", { url: "http://localhost:3000" });
  await new Promise(r => setTimeout(r, 3000));

  const artifactDir = "/Users/SanjaySakthivel/.gemini/antigravity/brain/e9261e0d-622f-4443-99ce-e3a904f92c08";

  // 1. Capture How We Work section
  console.log("Capturing How We Work section...");
  await pageSend("Runtime.evaluate", {
    expression: `
      if (window.__lenis) {
        window.__lenis.scrollTo("#how-we-work", { immediate: true });
      } else {
        const el = document.getElementById("how-we-work");
        if (el) el.scrollIntoView({ behavior: "instant", block: "start" });
      }
    `
  });
  await new Promise(r => setTimeout(r, 2000));
  let shotHWW = await pageSend("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(`${artifactDir}/verified-decor-hww.png`, Buffer.from(shotHWW.data, "base64"));
  console.log("Saved verified-decor-hww.png");

  // 2. Capture About Us section (3 cards)
  console.log("Capturing About Us section...");
  await pageSend("Runtime.evaluate", {
    expression: `
      if (window.__lenis) {
        window.__lenis.scrollTo("#about", { immediate: true });
      } else {
        const el = document.getElementById("about");
        if (el) el.scrollIntoView({ behavior: "instant", block: "start" });
      }
    `
  });
  await new Promise(r => setTimeout(r, 2000));
  let shotAbout = await pageSend("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(`${artifactDir}/verified-decor-about.png`, Buffer.from(shotAbout.data, "base64"));
  console.log("Saved verified-decor-about.png");

  // 3. Capture Projects Gallery section
  console.log("Capturing Projects section...");
  await pageSend("Runtime.evaluate", {
    expression: `
      if (window.__lenis) {
        window.__lenis.scrollTo("#projects", { immediate: true });
      } else {
        const el = document.getElementById("projects");
        if (el) el.scrollIntoView({ behavior: "instant", block: "start" });
      }
    `
  });
  await new Promise(r => setTimeout(r, 2000));
  let shotProjects = await pageSend("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(`${artifactDir}/verified-decor-projects.png`, Buffer.from(shotProjects.data, "base64"));
  console.log("Saved verified-decor-projects.png");

  // 4. Capture Portfolio WorksWheel Section
  console.log("Capturing Portfolio section...");
  await pageSend("Runtime.evaluate", {
    expression: `
      if (window.__lenis) {
        window.__lenis.scrollTo("#portfolio", { immediate: true });
      } else {
        const el = document.getElementById("portfolio");
        if (el) el.scrollIntoView({ behavior: "instant", block: "start" });
      }
    `
  });
  await new Promise(r => setTimeout(r, 2500));
  let shotPortfolio = await pageSend("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(`${artifactDir}/verified-decor-portfolio.png`, Buffer.from(shotPortfolio.data, "base64"));
  console.log("Saved verified-decor-portfolio.png");

  pageWs.close();
  ws.close();
  chrome.kill();
  console.log("All screenshots captured successfully.");
}

main().catch(err => {
  console.error("Error capturing screenshots:", err);
  process.exit(1);
});

