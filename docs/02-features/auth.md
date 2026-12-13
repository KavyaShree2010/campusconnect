# Authentication

## Method
- Email-based login using @srmist.edu.in

## Rules
- Only valid college emails allowed
- Each email maps to one user
- Role assigned at creation (student or faculty)

## Flow
1. User enters email and password (or magic link)
2. System validates domain
3. User is authenticated
4. Redirect based on role

## Security
- Protect all routes using middleware
- Prevent unauthorized access to role-specific pages