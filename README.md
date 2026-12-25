# CareerTrack — Student Placement & Job Tracker

A responsive static web application for students and fresh graduates to organize job applications, interview stages and placement preparation.

## Features

- Dashboard with application, interview, offer and preparation statistics
- Add and track job applications
- Search applications and filter by status
- Delete applications
- Interview overview based on application status
- Interactive preparation checklist with progress indicator
- Export application data to CSV
- Responsive desktop and mobile layout
- Browser `localStorage` persistence (data stays in the same browser on the same device)

## Technology

- HTML5
- CSS3
- Vanilla JavaScript
- Browser localStorage and Blob API
- Amazon S3 static website hosting
- Git and GitHub

## Run locally

1. Download or clone this repository.
2. Open `index.html` in a modern web browser.
3. No build tools or backend server are required.

## Deploy to Amazon S3

1. Create an S3 bucket with a globally unique name.
2. Upload `index.html`, `styles.css`, and `app.js` to the bucket root.
3. In **Properties → Static website hosting**, enable hosting and set the index document to `index.html`.
4. For a learning-only public S3 website endpoint, configure bucket public access and a bucket policy that grants `s3:GetObject` to the website objects.
5. Open the bucket website endpoint.

**Security:** Public S3 website hosting makes the site objects publicly readable. Do not upload secrets or personal information. For a production deployment, keep the bucket private and use CloudFront with Origin Access Control (OAC) and HTTPS.

## Important project scope

This is a frontend-only static website. Application data is saved in the visitor's browser using localStorage; it is not shared across devices or users. A production multi-user version would require authentication and a backend database/API.

## Suggested resume entry

**CareerTrack — Student Placement & Job Tracker | HTML, CSS, JavaScript, Amazon S3, Git/GitHub**

- Built a responsive placement dashboard to track job applications, interview stages and preparation tasks.
- Implemented application search, status filtering, browser-based persistence and CSV export using JavaScript.
- Deployed the static website using Amazon S3 website hosting and managed source code with Git/GitHub.

Only list AWS deployment and GitHub skills after you have personally completed and verified those steps.

## Screenshots to add

Capture your own screenshots after deployment:
- Dashboard overview
- Applications table with a newly added application
- Preparation checklist
- S3 bucket objects and static website hosting configuration
- Live website endpoint in the browser
