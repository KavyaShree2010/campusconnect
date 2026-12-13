# Announcements

## Purpose
Display important academic updates such as exams, holidays, and general notices.

## Types
- exam
- holiday
- general

## Fields
- id
- title
- message
- type
- startDate
- endDate
- createdBy

## Rules
- Only faculty coordinators can create announcements
- Announcements are visible only within the active date range
- Expired announcements must not be shown

## Display (Student Dashboard)
- Shown as a banner at the top
- Can be dismissible
- Styled based on type:
  - exam → red
  - holiday → green/blue
  - general → neutral

## Display (Faculty Dashboard)
- Faculty can create and manage announcements