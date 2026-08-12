import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";

const projectRoot = process.cwd();
const envPath = path.join(projectRoot, ".env.local");
const inputPath = path.join(
  projectRoot,
  "content",
  "may-cat-co-an-toan.vi.txt",
);
const outputPath = path.join(
  projectRoot,
  "public",
  "audio",
  "may-cat-co-an-toan-vi.mp3",
);

function parseEnv(source) {
  return Object.fromEntries(
    source
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith("#") && line.includes("="))
      .map((line) => {
        const separator = line.indexOf("=");
        const key = line.slice(0, separator).trim();
        const value = line
          .slice(separator + 1)
          .trim()
          .replace(/^(['"])(.*)\1$/, "$2");
        return [key, value];
      }),
  );
}

async function getApiKey() {
  if (process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY;

  try {
    const env = parseEnv(await readFile(envPath, "utf8"));
    return env.OPENAI_API_KEY;
  } catch (error) {
    if (error?.code !== "ENOENT") throw error;
    return undefined;
  }
}

const apiKey = await getApiKey();

if (!apiKey) {
  throw new Error(
    ".env.local 파일에 OPENAI_API_KEY를 입력한 뒤 다시 실행해 주세요.",
  );
}

const input = (await readFile(inputPath, "utf8")).trim();

if (input.length > 4096) {
  throw new Error(`TTS 입력은 4096자 이하여야 합니다. 현재 ${input.length}자입니다.`);
}

const response = await fetch("https://api.openai.com/v1/audio/speech", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    model: "gpt-4o-mini-tts",
    voice: "marin",
    input,
    instructions:
      "Speak in standard Vietnamese with a calm, clear, serious industrial-safety training tone. Use careful pronunciation, natural pauses between paragraphs, and a slightly slow pace.",
    response_format: "mp3",
    speed: 0.84,
  }),
});

if (!response.ok) {
  const details = await response.text();
  throw new Error(`OpenAI TTS 요청 실패 (${response.status}): ${details}`);
}

await mkdir(path.dirname(outputPath), { recursive: true });
await writeFile(outputPath, Buffer.from(await response.arrayBuffer()));

console.log(`음성 파일 생성 완료: ${outputPath}`);
