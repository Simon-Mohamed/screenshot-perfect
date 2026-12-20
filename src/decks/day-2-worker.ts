import { runCode } from "./day-2-run";

self.onmessage = (e: MessageEvent<string>) => {
  self.postMessage(runCode(e.data));
};
