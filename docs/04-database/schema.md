# Database Schema

## User
- id (string, primary key)
- name (string)
- email (string, unique)
- role (enum: student | faculty)
- createdAt (timestamp)

---

## Event
- id (string, primary key)
- title (string)
- description (text)
- date (timestamp)
- venue (string)
- department (string)
- tags (array)
- imageUrl (string)
- createdBy (User.id)
- createdAt (timestamp)

---

## Registration
- id (string, primary key)
- userId (User.id)
- eventId (Event.id)
- status (enum: registered | attended)
- createdAt (timestamp)

Constraints:
- Unique (userId + eventId)

---

## Certificate
- id (string, primary key)
- userId (User.id)
- eventId (Event.id)
- fileUrl (string)
- createdAt (timestamp)

Constraints:
- Only exists if status = attended

## Announcement
- id (string, primary key)
- title (string)
- message (text)
- type (enum: exam | holiday | general)
- startDate (timestamp)
- endDate (timestamp)
- createdBy (User.id)
- createdAt (timestamp)
