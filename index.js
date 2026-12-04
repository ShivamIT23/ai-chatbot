import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";
import pg from 'pg';
import pgvector from 'pgvector/pg';

dotenv.config();

const pool = new pg.Pool({
    connectionString: process.env.DATABASE_URL,
    onConnect: async (client) => {
        await pgvector.registerTypes(client);
    }
})

async function main() {

    const ai = new GoogleGenAI({});

    const contents = JSON.parse(fs.readFileSync('./pdf-text-1.json'));

    console.log(contents.length)

    // for (content of contents) {
    //     console.log(content);
    // }
    return;

    const response = await ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: content,
        config: { outputDimensionality: 756 }
    });

    const embeddings = response.embeddings[0]?.values;

    await pool.query(
        `INSERT INTO documents (content, source, embedding) VALUES ($1, $2, $3)`,
        [content, 'article.md', pgvector.toSql(embeddings)]
    );

    const response2 = await ai.models.embedContent({
        model: 'gemini-embedding-2',
        contents: 'Love me , love me , me and me',
        config: { outputDimensionality: 756 }
    });

    const queryEmbedding = response2.embeddings[0]?.values;

    const { rows } = await pool.query(
        `SELECT id, content, source,
            1 - (embedding <=> $1) AS similarity
        FROM documents
        ORDER BY embedding <=> $1
        LIMIT $2`,
        [pgvector.toSql(queryEmbedding), 5]
    );

    console.log(rows);
    // console.log(embeddings);
    fs.writeFileSync(
        "a.json",
        JSON.stringify(embeddings, null, 2)
    );
    fs.writeFileSync(
        "b.json",
        JSON.stringify(queryEmbedding, null, 2)
    );
}

await main();
