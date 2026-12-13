# Registration

## Purpose
Allows students to enroll in events.

## Rules
- One user can register only once per event
- Registration creates a record with status = "registered"

## Flow
1. Student clicks register
2. System checks for duplicate
3. Registration created

## Constraints
- Unique (userId + eventId)