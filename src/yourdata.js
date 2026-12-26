// Skills Icons
import reactIcon from "./images/react.svg"
import express from "./images/express.svg"
import mongodb from "./images/mongodb.svg"
import n8nIcon from "./images/n8n.svg"
import openclawIcon from "./images/openclaw.svg"
import aiIcon from "./images/ai-automation.svg"
import pgvectorIcon from "./images/pgvector.svg"
import laravelIcon from "./images/laravel.svg"

// Project covers
import itamCover from "./images/itam-cover.svg"
import camventoryCover from "./images/projects/camventory.jpg"
import mvpCover from "./images/projects/mvp.jpg"
import nusalabsCover from "./images/nusalabs-cover.svg"
import idxrayCover from "./images/idxray-cover.svg"
import automationCover from "./images/customer-automation-cover.svg"

// Social Icon
import githubIcon from "./images/github.svg"
import instagramIcon from "./images/instagram.svg"
import twitterIcon from "./images/twitter.png"
import linkindIcon from "./images/linkdin.svg"

// Project screenshots (local, re-encoded JPEG ≤ 1600px wide)
import nusa from "./images/projects/nusa-kamera.jpg"
import mobile from "./images/projects/baf-mobile.jpg"
import stay from "./images/projects/staycation.jpg"
import nusaPos from "./images/projects/nusa-pos.jpg"
import agro from "./images/projects/global-agro-coco.jpg"
import nusabooking from "./images/projects/booking-system-nusa.jpg"

export default {
  //(Please Do Not Remove The comma(,) after every variable)
  //Change The Website Template

  //   Header Details ---------------------
  name: "Fadhil",
  headerTagline: [
    //Line 1 For Header
    "Lets get in touch",
    //Line 2 For Header
    "Im Software Developer",
    //Line 3 For Header
    "and experience",
  ],
  headerTitle: "I build web apps, mobile apps and AI automations",
  //   Header Paragraph
  headerParagraph:
    "Open to freelance projects and full-time roles. Eight things I've built are on this table. Tap one.",

  //Contact Email
  contactEmail: "fadhil.alfatayah@gmail.com",

  // End Header Details -----------------------

  // Work Section ------------------------
  // The first three show at once, the rest behind "Show all projects".
  projects: [
    {
      id: 1,
      title: "Nusa Kamera",
      tags: ["Laravel", "MySQL"],
      para: "A camera rental website where customers browse products, estimate the cost of an order and book.",
      imageSrc: nusa,
      imageWidth: 981,
      imageHeight: 482,
      // url: "",
    },
    {
      id: 2,
      title: "BAF Mobile",
      tags: ["React Native", "REST API"],
      para: "A mobile app where customers apply for credit products, track their installments and estimate credit costs.",
      imageSrc: mobile,
      imageWidth: 820,
      imageHeight: 643,
      // url:
      //   "",
    },
    {
      id: 9,
      title: "MVP",
      tags: ["Laravel", "React", "MCP"],
      para: "An app for teams: Kanban boards, file storage, whiteboards and reports, with an MCP server that lets AI agents update tasks under the same permissions.",
      imageSrc: mvpCover,
      imageWidth: 1333,
      imageHeight: 704,
      // url: "",
    },
    {
      id: 10,
      title: "Nusalabs Store",
      tags: ["Rust", "React"],
      para: "An online store for 3D-printed camera accessories: customers preview a custom name in 3D, order without an account and track the order. In progress.",
      imageSrc: nusalabsCover,
      imageWidth: 1280,
      imageHeight: 800,
      // url: "",
    },
    {
      id: 8,
      title: "Camventory",
      tags: ["React Native", "Express", "MongoDB"],
      para: "An inventory and rental system for camera gear: stock, reservations, check-out and returns, branches and sales reports in one place.",
      imageSrc: camventoryCover,
      imageWidth: 1600,
      imageHeight: 760,
      // url: "",
    },
    {
      id: 11,
      title: "IdxRay",
      tags: ["Laravel", "D3.js"],
      para: "A web app that shows investors who owns Indonesian listed companies, how holdings change each month and which companies are connected. In progress.",
      imageSrc: idxrayCover,
      imageWidth: 1280,
      imageHeight: 800,
      // url: "",
    },
    {
      id: 7,
      title: "ITAM",
      tags: ["Laravel", "MySQL"],
      para: "An IT asset management system that tracks company assets, assignments, maintenance and lifecycle in one place.",
      imageSrc: itamCover,
      imageWidth: 1280,
      imageHeight: 800,
      // url: "",
    },
    {
      id: 12,
      title: "Customer Data Automation",
      tags: ["n8n", "Discord"],
      para: "An automation that processes new customer form responses from Google Sheets, with a Discord bot to check and edit records. In progress.",
      imageSrc: automationCover,
      imageWidth: 1280,
      imageHeight: 800,
      // url: "",
    },
    {
      id: 3,
      title: "Staycation",
      tags: ["Laravel", "MySQL"],
      para: "A hotel booking web app for admins to book rooms, check room status and verify payments.",
      imageSrc: stay,
      imageWidth: 687,
      imageHeight: 460,
      // url: "",
    },
    {
      id: 4,
      title: "Nusa POS",
      tags: ["React", "Express", "MongoDB"],
      para: "A point-of-sale and payment website for rental products.",
      imageSrc: nusaPos,
      imageWidth: 1600,
      imageHeight: 807,
      // url: "",
    },
    {
      id: 6,
      title: "Booking System Nusa",
      tags: ["React", "Express", "MongoDB"],
      para: "A web booking system for Nusa Kamera's rental products.",
      imageSrc: nusabooking,
      imageWidth: 1600,
      imageHeight: 822,
      // url: "",
    },
    {
      id: 5,
      title: "Global Agro Coco",
      tags: ["Laravel", "Landing Page"],
      para: "A landing page that presents PT Global Agro Coco and its products to buyers.",
      imageSrc: agro,
      imageWidth: 1600,
      imageHeight: 816,
      // url: "",
    },
  ],

  // End Work Section -----------------------

  // About Secton --------------
  aboutText:
    "I'm a full-stack developer. I build booking, point-of-sale and inventory systems with Laravel, React and React Native, and automate repetitive work with n8n and AI agents.",

  //   End About Section ---------------------

  // Services: `projects` are the ids shown as examples, `demo` links to the live demo ----
  services: [
    {
      title: "Booking and rental systems",
      text: "Customers book online. You see orders, availability and payments in one place.",
      projects: [1, 6, 3],
    },
    {
      title: "Point of sale and inventory",
      text: "Record sales and payments, and know what is in stock, rented out or due back.",
      projects: [4, 8, 7],
    },
    {
      title: "Mobile apps",
      text: "Apps for your customers or your team, connected to the system you already have.",
      projects: [2, 8],
    },
    {
      title: "Workflow automation",
      text: "Connect chat, forms and schedules to your system with n8n and AI, so nobody copies data by hand.",
      projects: [12],
      demo: true,
    },
  ],

  // Skills Section ---------------

  //   Import Icons from the top and link it here

  skills: [
    {
      id: 1,
      img: reactIcon,
      para: "React Native",
    },
    {
      id: 2,
      img: laravelIcon,
      para: "Laravel",
    },
    {
      id: 3,
      img: express,
      para: "Express Js",
    },
    {
      id: 4,
      img: mongodb,
      para: "Mongo DB",
    },
    {
      id: 5,
      img: pgvectorIcon,
      para: "pgvector",
    },
    {
      id: 6,
      img: aiIcon,
      para: "AI Agents & LLMs",
    },
    {
      id: 7,
      img: openclawIcon,
      para: "OpenClaw",
    },
    {
      id: 8,
      img: n8nIcon,
      para: "n8n Automation",
    },
  ],

  // End Skills Section --------------------------

  //   Contact Section --------------

  contactSubHeading:
    "Open to freelance projects and full-time roles. Tell me what you need.",
  social: [
    // Add Or Remove The Link Accordingly
    { img: githubIcon, name: "GitHub", url: "https://github.com/alfatayah" },
    {
      img: linkindIcon,
      name: "LinkedIn",
      url: "https://www.linkedin.com/in/fadhillah-alfatayah-1b5976130/",
    },
    // {
    //   img: twitterIcon,
    //   url: "",
    // },
    // {
    //   img: instagramIcon,
    //   url: "",
    // },
  ],

  // End Contact Section ---------------
}
