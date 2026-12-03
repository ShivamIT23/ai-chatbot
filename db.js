import pg from 'pg';
import pgvector from 'pgvector/pg';
import dotenv from "dotenv"

dotenv.config();

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, onConnect: async (client) => {
    await pgvector.registerTypes(client);
  } }); 

await pool.query(`
  CREATE TABLE IF NOT EXISTS documents (
    id BIGSERIAL PRIMARY KEY,
    content TEXT NOT NULL,
    source TEXT,
    embedding VECTOR(756) NOT NULL
  )
`);   

await pool.query(`
  CREATE INDEX ON documents USING hnsw (embedding vector_cosine_ops)
`);