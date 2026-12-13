# Relationships

- User → Event (one-to-many, creator)
- User ↔ Event (many-to-many via Registration)
- Registration → defines participation
- Certificate → tied to user + event

## Key Rule
Certificate exists only if registration.status = "attended"