# Announcements API

## POST /api/announcements
- Create announcement (faculty only)

Request:
- title
- message
- type
- startDate
- endDate

---

## GET /api/announcements
- Get all active announcements

Logic:
- Only return announcements where:
  currentDate >= startDate AND currentDate <= endDate