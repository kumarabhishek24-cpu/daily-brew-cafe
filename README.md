# ☕ The Daily Brew – Cafe Website

A modern, responsive cafe website designed to deliver an elegant online experience with menu browsing, shopping cart functionality and online ordering integration.

**Live Website:** https://daily-brew-cafe.onrender.com/

**GitHub Repository:** https://github.com/kumarabhishek24-cpu/daily-brew-cafe

---

## ✨ Overview

The Daily Brew is a fictional cafe website concept built to demonstrate modern frontend development, responsive design and full-stack ordering functionality.

The website combines a warm, contemporary cafe aesthetic with a simple customer journey from browsing the menu to checkout.

## 🚀 Features

- Responsive homepage and mobile navigation.
- 24-item filterable cafe menu.
- Shopping cart with quantity management.
- Automatic order total calculation.
- Checkout page and order processing backend.
- Razorpay payment gateway integration (test-mode setup).
- Eight-image gallery with lightbox.
- Demo reservation and contact forms.
- Scroll animations and back-to-top navigation.

## 🛠️ Technologies Used

- HTML5
- CSS3
- JavaScript
- Node.js
- Express / Node.js backend
- SQLite
- Razorpay API

## 📂 Project Structure

```text
daily-brew-cafe/
├── assets/
├── css/
│   └── style.css
├── js/
│   ├── cart.js
│   ├── checkout.js
│   ├── main.js
│   └── menu.js
├── checkout.html
├── index.html
├── orders.js
├── server.js
├── package.json
├── test.js
├── .env.example
└── README.md
```

## 💻 Run Locally

**Requirements:** Node.js 22.13 or newer.

1. Clone the repository:

```bash
git clone https://github.com/kumarabhishek24-cpu/daily-brew-cafe.git
```

2. Enter the project directory:

```bash
cd daily-brew-cafe
```

3. Install dependencies:

```bash
npm install
```

4. Start the server:

```bash
npm start
```

5. Open:

```text
http://localhost:3000
```

Run the test suite:

```bash
npm test
```

## 💳 Payment Integration

The project includes Razorpay checkout integration.

For testing:
- Use Razorpay Test Mode credentials.
- Configure environment variables locally or through the hosting provider.
- Never expose API secrets in frontend code or commit `.env` to GitHub.
- Configure a webhook using the public HTTPS deployment URL.

Payment acceptance in this portfolio demo is subject to Razorpay account configuration.

## 🌐 Deployment

Hosted on Render with automatic deployment from GitHub.

**Live Demo:** https://daily-brew-cafe.onrender.com/

## ⚙️ Before Production Use

Before adapting this project for a real cafe:

- Replace sample cafe details and branding.
- Add authentic cafe photographs and testimonials.
- Configure actual contact and reservation handling.
- Complete payment gateway verification and live configuration.
- Use persistent database storage and backups.
- Add appropriate privacy, refund and terms policies.
- Test payment processing, order notifications and refunds.

## 👨‍💻 Developer

**Kumar Abhishek**

B.Tech Computer Science Engineering Student | Freelance Web Developer

- GitHub: https://github.com/kumarabhishek24-cpu
- LinkedIn: https://linkedin.com/in/kumarabhishek9798

---

*The Daily Brew is a fictional cafe website concept developed as a web development portfolio project.*
