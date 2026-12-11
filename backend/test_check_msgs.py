import sqlite3

conn = sqlite3.connect("backend/aipath.db")
c = conn.cursor()
c.execute("SELECT id, conversation_id, role, content FROM messages WHERE content LIKE ? OR content LIKE ?", ("%violin%", "%GEMINI_API_KEY%"))
rows = c.fetchall()
print(f"Found {len(rows)} messages:")
for r in rows:
    print(r[0], f"Conv: {r[1]}", f"Role: {r[2]}", repr(r[3][:120]))

# Also check all conversations
c.execute("SELECT id, student_id, title, mode FROM conversations")
convs = c.fetchall()
print(f"\nConversations ({len(convs)}):")
for conv in convs:
    print(conv)
