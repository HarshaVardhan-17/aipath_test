import sqlite3

conn = sqlite3.connect("backend/aipath.db")
c = conn.cursor()
c.execute("SELECT id, content FROM messages WHERE content LIKE '%GEMINI_API_KEY%'")
rows = c.fetchall()
for msg_id, content in rows:
    lines = content.split("\n")
    cleaned_lines = [l for l in lines if "GEMINI_API_KEY" not in l and "Connect your Gemini API Key" not in l]
    cleaned = "\n".join(cleaned_lines).strip()
    c.execute("UPDATE messages SET content = ? WHERE id = ?", (cleaned, msg_id))

conn.commit()
c.execute("SELECT COUNT(*) FROM messages WHERE content LIKE '%GEMINI_API_KEY%'")
print(f"Remaining messages with GEMINI_API_KEY: {c.fetchone()[0]}")
conn.close()
