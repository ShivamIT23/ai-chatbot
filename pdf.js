import { extractText, getDocumentProxy } from 'unpdf'

import {
    RecursiveCharacterTextSplitter,
} from "@langchain/textsplitters";

import { getEncoding } from "js-tiktoken";

import fs from "fs";

// const buffer = await fetch('https://pub-19107d746ae94f93846706ab503389e8.r2.dev/Shiva-Gupta2.pdf')
// .then(res => res.arrayBuffer())
// const buffer = fs.readFileSync("./gk-1.pdf")


// const pdf = await getDocumentProxy(new Uint8Array(buffer))
// const { totalPages, text } = await extractText(pdf, { mergePages: true })

// fs.writeFileSync(
//     "pdf-text-1.json",
//     JSON.stringify(text, null, 2)
// );

export async function extractPdf(buffer) {
    const pdf = await getDocumentProxy(
        new Uint8Array(buffer)
    );

    const { totalPages, text } = await extractText(pdf, {
        mergePages: false,
    });

    return {
        totalPages,
        pages: text.map((content, index) => ({
            page: index + 1,
            content,
        })),
    };
}

const tokenizer = getEncoding("cl100k_base");

const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: 512,
    chunkOverlap: 64,
    lengthFunction: (text) => tokenizer.encode(text).length,
    separators: ["\n\n", "\n", ". ", " ", ""],
});

export async function chunkText(text) {
    return splitter.splitText(text);
}

export function chunkFAQ(text) {
    const normalized = text.replace(/\r\n/g, "\n");

    return normalized
        .split(/(?:^|\s+)\d+\.\s+(?=[^\n])/)
        .map((chunk) => chunk.trim())
        .filter((chunk) => /\bAnswer\s*:/i.test(chunk));
}

async function main() {
    const filePath = "./gk-1.pdf"
    const buffer = fs.readFileSync(filePath)

    const { totalPages, pages } = await extractPdf(buffer)

    for (const page of pages) {
        const chunks = await chunkText(page.content)
        console.log(chunks);
        const customChunks = await chunkFAQ(page.content);
        console.log(customChunks);
        fs.writeFileSync(`pdf-text-${page.page}.json`, '{\n');
        let i = 1;
        for (const chunk of customChunks) {
            console.log("chunk", chunk)
            fs.appendFileSync(
                `pdf-text-${page.page}.json`,
                JSON.stringify(`${i}`, null, 2)
            );
            fs.appendFileSync(
                `pdf-text-${page.page}.json`, ' : '
            );
            fs.appendFileSync(
                `pdf-text-${page.page}.json`,
                JSON.stringify(chunk, null, 2)
            );
            if (i > customChunks.length - 1) {
                fs.appendFileSync(
                    `pdf-text-${page.page}.json`, '\n'
                );
            }
            else {
                fs.appendFileSync(
                    `pdf-text-${page.page}.json`, ',\n'
                );
                i++;
            }
            console.log("run again")
        }

        fs.appendFileSync(`pdf-text-${page.page}.json`, '}');
    }

}

main();