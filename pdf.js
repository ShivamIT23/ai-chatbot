import { extractText, getDocumentProxy } from 'unpdf'
import fs from "fs";

// const buffer = await fetch('https://pub-19107d746ae94f93846706ab503389e8.r2.dev/Shiva-Gupta2.pdf')
// .then(res => res.arrayBuffer())
const buffer = fs.readFileSync("./gk-1.pdf")
  

const pdf = await getDocumentProxy(new Uint8Array(buffer))
const { totalPages, text } = await extractText(pdf, { mergePages: true })

fs.writeFileSync(
        "pdf-text-1.json",
        JSON.stringify(text, null, 2)
    );