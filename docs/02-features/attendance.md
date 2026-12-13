# Attendance System

## Purpose
Attendance determines whether a student is eligible for a certificate.

## Method
- Attendance is manually marked by the faculty coordinator

## Rules
1. Only registered users can be marked as attended
2. Attendance can only be marked after event date/time
3. Attendance status values:
   - registered
   - attended

## Constraints
- A user cannot be marked attended twice
- A user not registered cannot be marked attended

## Flow
1. Coordinator opens event dashboard
2. Views list of registered users
3. Marks attendance manually
4. System updates registration status to "attended"

## Future Scope (Not MVP)
- QR-based attendance
- Auto check-in system