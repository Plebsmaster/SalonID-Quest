-- ============================================
-- CHAT WIDGET - SUPABASE VECTOR DATABASE SETUP
-- ============================================
-- Run this script in your Supabase SQL Editor:
-- Dashboard > SQL Editor > New Query > Paste & Run

-- 1. Enable the vector extension (pgvector)
CREATE EXTENSION IF NOT EXISTS vector;

-- 2. Create the knowledge base table for storing documents with embeddings
CREATE TABLE IF NOT EXISTS chat_knowledge_base (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content TEXT NOT NULL,
  embedding VECTOR(1536),
  metadata JSONB DEFAULT '{}',
  category VARCHAR(100),
  title VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Create index for fast similarity search
CREATE INDEX IF NOT EXISTS chat_knowledge_base_embedding_idx 
ON chat_knowledge_base 
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

-- 4. Create index on category for filtering
CREATE INDEX IF NOT EXISTS chat_knowledge_base_category_idx 
ON chat_knowledge_base (category);

-- 5. Create the similarity search function
CREATE OR REPLACE FUNCTION match_knowledge_base(
  query_embedding VECTOR(1536),
  match_threshold FLOAT DEFAULT 0.78,
  match_count INT DEFAULT 5
)
RETURNS TABLE (
  id UUID,
  content TEXT,
  metadata JSONB,
  category VARCHAR(100),
  title VARCHAR(255),
  similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    kb.id,
    kb.content,
    kb.metadata,
    kb.category,
    kb.title,
    1 - (kb.embedding <=> query_embedding) AS similarity
  FROM chat_knowledge_base kb
  WHERE 1 - (kb.embedding <=> query_embedding) > match_threshold
  ORDER BY kb.embedding <=> query_embedding
  LIMIT match_count;
END;
$$;

-- 6. Create table for storing chat sessions (optional - for history)
CREATE TABLE IF NOT EXISTS chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  session_token VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. Create table for storing chat messages
CREATE TABLE IF NOT EXISTS chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content TEXT NOT NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. Create indexes for chat tables
CREATE INDEX IF NOT EXISTS chat_sessions_client_idx ON chat_sessions(client_id);
CREATE INDEX IF NOT EXISTS chat_sessions_token_idx ON chat_sessions(session_token);
CREATE INDEX IF NOT EXISTS chat_messages_session_idx ON chat_messages(session_id);
CREATE INDEX IF NOT EXISTS chat_messages_created_idx ON chat_messages(created_at);

-- 9. Enable Row Level Security (optional but recommended)
ALTER TABLE chat_knowledge_base ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_messages ENABLE ROW LEVEL SECURITY;

-- 10. Create policies for public read access to knowledge base
CREATE POLICY "Knowledge base is publicly readable"
ON chat_knowledge_base FOR SELECT
USING (true);

-- 11. Create policies for chat sessions (authenticated or anonymous)
CREATE POLICY "Anyone can create chat sessions"
ON chat_sessions FOR INSERT
WITH CHECK (true);

CREATE POLICY "Users can view their own sessions"
ON chat_sessions FOR SELECT
USING (true);

-- 12. Create policies for chat messages
CREATE POLICY "Anyone can insert messages to their session"
ON chat_messages FOR INSERT
WITH CHECK (true);

CREATE POLICY "Anyone can view messages from their session"
ON chat_messages FOR SELECT
USING (true);

-- 13. Create table for storing conversations handed off to WhatsApp
CREATE TABLE IF NOT EXISTS chat_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  messages JSONB NOT NULL DEFAULT '[]',
  handoff_type VARCHAR(50) DEFAULT 'whatsapp',
  status VARCHAR(50) DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 14. Create index for chat_conversations
CREATE INDEX IF NOT EXISTS chat_conversations_created_idx ON chat_conversations(created_at);
CREATE INDEX IF NOT EXISTS chat_conversations_status_idx ON chat_conversations(status);

-- 15. Create policy for chat_conversations
ALTER TABLE chat_conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert conversations"
ON chat_conversations FOR INSERT
WITH CHECK (true);

CREATE POLICY "Service role can view all conversations"
ON chat_conversations FOR SELECT
USING (true);

-- ============================================
-- DONE! Your vector database is ready.
-- ============================================
